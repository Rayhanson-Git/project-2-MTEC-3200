-- Apply after schema.sql and account-signup.sql.
begin;

alter table public.equipment
  add column if not exists description text not null default '' check (char_length(description) <= 1200),
  add column if not exists condition text not null default 'unspecified'
    check (condition in ('unspecified', 'like_new', 'good', 'fair')),
  add column if not exists photo_paths text[] not null default '{}',
  add column if not exists listing_revision integer not null default 0;

create or replace function handoff_private.check_listing_photos()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.listing_revision := old.listing_revision + 1;
    if new.photo_paths is not distinct from old.photo_paths then
      return new;
    end if;
  end if;

  if cardinality(new.photo_paths) > 4
    or exists (
      select 1 from unnest(new.photo_paths) as photo(path)
      where photo.path is null
        or photo.path !~ ('^' || new.lender_id::text || '/[a-z0-9-]{12,80}[.]jpg$')
        or not exists (
          select 1 from storage.objects
          where bucket_id = 'handoff-listing-photos' and name = photo.path
        )
    )
    or (select count(distinct path) from unnest(new.photo_paths) as photo(path)) <> cardinality(new.photo_paths)
    then
      raise exception 'A listing can have up to four photos uploaded by its lender.' using errcode = '23514';
  end if;

  return new;
end;
$$;

revoke all on function handoff_private.check_listing_photos() from public, anon, authenticated;

create or replace trigger handoff_check_listing_photos
before insert or update on public.equipment
for each row execute function handoff_private.check_listing_photos();

grant insert (description, condition, photo_paths), update (description, condition, photo_paths)
on public.equipment to authenticated;

create or replace view public.equipment_catalog with (security_invoker = true) as
  select e.id, e.lender_id, p.display_name as lender, e.name, e.pickup_location,
    e.available, handoff_private.equipment_reserved(e.id) as reserved, e.created_at,
    e.description, e.condition, e.photo_paths, e.listing_revision
  from public.equipment e join public.profiles p on p.id = e.lender_id;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('handoff-listing-photos', 'handoff-listing-photos', false, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'handoff listing photo insert') then
    create policy "handoff listing photo insert" on storage.objects for insert to authenticated
    with check (
      bucket_id = 'handoff-listing-photos'
      and name ~ ('^' || (select auth.uid())::text || '/[a-z0-9-]{12,80}[.]jpg$')
      and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'lender')
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'handoff listing photo select') then
    create policy "handoff listing photo select" on storage.objects for select to authenticated
    using (
      bucket_id = 'handoff-listing-photos'
      and (
        (storage.foldername(name))[1] = (select auth.uid())::text
        or exists (select 1 from public.equipment e where e.photo_paths @> array[storage.objects.name])
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'handoff listing photo delete') then
    create policy "handoff listing photo delete" on storage.objects for delete to authenticated
    using (
      bucket_id = 'handoff-listing-photos'
      and (storage.foldername(name))[1] = (select auth.uid())::text
      and not exists (select 1 from public.equipment e where e.photo_paths @> array[storage.objects.name])
    );
  end if;
end;
$$;

create index if not exists handoff_equipment_photo_paths_idx on public.equipment using gin (photo_paths);

commit;
