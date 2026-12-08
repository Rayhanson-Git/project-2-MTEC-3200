-- Apply after schema.sql. Safe to apply again to an existing Handoff project.
begin;

create or replace function handoff_private.create_signup_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'handoff_signup_role';
  signup_name text := left(btrim(new.raw_user_meta_data ->> 'handoff_signup_name'), 80);
  legacy_name text := left(btrim(new.raw_user_meta_data ->> 'handoff_borrower_name'), 80);
begin
  if new.email is null then
    return new;
  end if;

  if requested_role = 'lender' and nullif(signup_name, '') is not null then
    insert into public.profiles (id, role, display_name)
    values (new.id, 'lender', signup_name)
    on conflict (id) do nothing;
  elsif requested_role = 'borrower' or nullif(legacy_name, '') is not null then
    insert into public.profiles (id, role, display_name)
    values (new.id, 'borrower', coalesce(nullif(legacy_name, ''), 'Borrower'))
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function handoff_private.create_signup_profile() from public, anon, authenticated;

create or replace trigger handoff_create_borrower_profile
after insert on auth.users
for each row execute function handoff_private.create_signup_profile();

-- Recover borrower accounts created before a signup trigger was installed.
insert into public.profiles (id, role, display_name)
select id, 'borrower', left(btrim(raw_user_meta_data ->> 'handoff_borrower_name'), 80)
from auth.users
where email is not null and btrim(raw_user_meta_data ->> 'handoff_borrower_name') <> ''
on conflict (id) do nothing;

commit;
