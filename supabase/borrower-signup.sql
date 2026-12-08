-- Run after schema.sql, before offering self-service signup in Expo.
begin;

create or replace function handoff_private.create_borrower_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  borrower_name text := left(btrim(new.raw_user_meta_data ->> 'handoff_borrower_name'), 80);
begin
  if new.email is not null and borrower_name <> '' then
    insert into public.profiles (id, role, display_name)
    values (new.id, 'borrower', borrower_name)
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

revoke all on function handoff_private.create_borrower_profile() from public, anon, authenticated;

drop trigger if exists handoff_create_borrower_profile on auth.users;
create trigger handoff_create_borrower_profile
after insert on auth.users
for each row execute function handoff_private.create_borrower_profile();

-- Recover app registrations made before this migration ran.
insert into public.profiles (id, role, display_name)
select id, 'borrower', left(btrim(raw_user_meta_data ->> 'handoff_borrower_name'), 80)
from auth.users
where email is not null and btrim(raw_user_meta_data ->> 'handoff_borrower_name') <> ''
on conflict (id) do nothing;

commit;
