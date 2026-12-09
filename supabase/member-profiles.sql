-- Apply after catalog-metadata.sql. Contact details are readable only by their owner.
alter table public.profiles
  add column affiliation text not null default '' check (char_length(affiliation) <= 80),
  add column bio text not null default '' check (char_length(bio) <= 280),
  add column avatar_path text check (avatar_path is null or avatar_path ~ ('^' || id::text || '/[a-z0-9-]{12,80}[.]jpg$')),
  add column profile_revision integer not null default 0,
  add constraint profiles_display_name_length check (char_length(display_name) <= 80) not valid;

grant update (display_name, affiliation, bio, avatar_path) on public.profiles to authenticated;
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create function handoff_private.bump_profile_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.profile_revision := old.profile_revision + 1;
  return new;
end;
$$;
revoke all on function handoff_private.bump_profile_revision() from public, anon, authenticated;
create trigger bump_profile_revision before update on public.profiles
  for each row execute function handoff_private.bump_profile_revision();

create table public.profile_contacts (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  contact_email text not null default '' check (char_length(contact_email) <= 254),
  contact_phone text not null default '' check (char_length(contact_phone) <= 40)
);
alter table public.profile_contacts enable row level security;
revoke all on public.profile_contacts from public, anon, authenticated;
grant select, insert on public.profile_contacts to authenticated;
grant update (contact_email, contact_phone) on public.profile_contacts to authenticated;
create policy contacts_read_own on public.profile_contacts for select to authenticated
  using (profile_id = (select auth.uid()));
create policy contacts_insert_own on public.profile_contacts for insert to authenticated
  with check (profile_id = (select auth.uid()));
create policy contacts_update_own on public.profile_contacts for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('handoff-avatars', 'handoff-avatars', false, 524288, array['image/jpeg']);

create policy handoff_avatar_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'handoff-avatars' and name ~ ('^' || (select auth.uid())::text || '/[a-z0-9-]{12,80}[.]jpg$')
);
create policy handoff_avatar_select on storage.objects for select to authenticated using (
  bucket_id = 'handoff-avatars' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.profiles p where p.role = 'lender' and p.avatar_path = name
      and exists (select 1 from public.profiles member where member.id = (select auth.uid())))
  )
);
create policy handoff_avatar_delete on storage.objects for delete to authenticated using (
  bucket_id = 'handoff-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
  and not exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.avatar_path = name)
);

create function public.save_member_profile(member jsonb, expected_revision integer)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  actor uuid := auth.uid();
  avatar text := nullif(member ->> 'avatar_path', '');
  updated public.profiles;
begin
  if avatar is not null and not exists (
    select 1 from storage.objects where bucket_id = 'handoff-avatars' and name = avatar
  ) then
    raise exception 'Choose a profile photo and try again.';
  end if;

  update public.profiles
  set display_name = btrim(member ->> 'display_name'),
    affiliation = btrim(member ->> 'affiliation'),
    bio = btrim(member ->> 'bio'),
    avatar_path = avatar
  where id = actor and profile_revision = expected_revision
  returning * into updated;
  if not found then
    raise exception 'Your profile changed. Reopen it and try again.';
  end if;

  insert into public.profile_contacts as contact (profile_id, contact_email, contact_phone)
  values (actor, btrim(member ->> 'contact_email'), btrim(member ->> 'contact_phone'))
  on conflict (profile_id) do update
  set contact_email = excluded.contact_email, contact_phone = excluded.contact_phone;

  return to_jsonb(updated);
end;
$$;
revoke all on function public.save_member_profile(jsonb, integer) from public, anon, authenticated;
grant execute on function public.save_member_profile(jsonb, integer) to authenticated;

create or replace view public.equipment_catalog with (security_invoker = true) as
  select e.id, e.lender_id, p.display_name as lender, e.name, e.pickup_location,
    e.available, handoff_private.equipment_reserved(e.id) as reserved, e.created_at,
    e.description, e.condition, e.photo_paths, e.listing_revision, e.department, e.category,
    p.avatar_path as lender_avatar_path, p.affiliation as lender_affiliation, p.bio as lender_bio
  from public.equipment e join public.profiles p on p.id = e.lender_id;

notify pgrst, 'reload schema';
