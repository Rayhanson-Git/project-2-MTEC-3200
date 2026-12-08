-- Apply once to the Handoff Supabase project. Create demo Auth users separately.
begin;

create schema handoff_private;
revoke all on schema handoff_private from public;
grant usage on schema handoff_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id),
  role text not null check (role in ('borrower', 'lender', 'staff')),
  display_name text not null check (length(btrim(display_name)) > 0),
  created_at timestamptz not null default now()
);

create table public.staff_access (
  id uuid primary key default gen_random_uuid(),
  lender_id uuid not null references public.profiles(id),
  staff_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (lender_id, staff_id),
  check (lender_id <> staff_id)
);

create table public.equipment (
  id uuid primary key default gen_random_uuid(),
  lender_id uuid not null references public.profiles(id),
  name text not null check (length(btrim(name)) > 0),
  pickup_location text not null check (length(btrim(pickup_location)) > 0),
  available boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.loans (
  id uuid primary key default gen_random_uuid(),
  equipment_id uuid not null references public.equipment(id),
  borrower_id uuid not null references public.profiles(id),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined', 'onLoan', 'returnReported', 'returned')),
  expected_return text,
  pickup_location text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  collected_at timestamptz,
  return_reported_at timestamptz,
  returned_at timestamptz,
  check ((status <> 'pending') = (decided_at is not null)),
  check ((status in ('approved', 'onLoan', 'returnReported', 'returned')) = (pickup_location is not null)),
  check ((status in ('onLoan', 'returnReported', 'returned')) = (collected_at is not null)),
  check ((status in ('returnReported', 'returned')) = (return_reported_at is not null)),
  check ((status = 'returned') = (returned_at is not null)),
  check (decided_at >= created_at and collected_at >= decided_at
    and return_reported_at >= collected_at and returned_at >= return_reported_at)
);

create unique index loans_one_reservation_per_item on public.loans (equipment_id)
  where status in ('approved', 'onLoan', 'returnReported');
create unique index loans_one_pending_per_borrower on public.loans (equipment_id, borrower_id)
  where status = 'pending';

create table public.loan_notes (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id),
  author_id uuid not null references public.profiles(id),
  kind text not null check (kind in ('request', 'decision', 'usage', 'return')),
  body text not null check (length(btrim(body)) > 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.staff_access enable row level security;
alter table public.equipment enable row level security;
alter table public.loans enable row level security;
alter table public.loan_notes enable row level security;

revoke all on public.profiles, public.staff_access, public.equipment, public.loans, public.loan_notes
  from public, anon, authenticated;
grant select on public.profiles, public.staff_access, public.equipment, public.loans, public.loan_notes
  to authenticated;
grant insert (lender_id, name, pickup_location, available),
  update (name, pickup_location, available) on public.equipment to authenticated;

create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or role = 'lender');

create policy staff_access_read on public.staff_access for select to authenticated
  using ((select auth.uid()) in (lender_id, staff_id));

create policy equipment_read on public.equipment for select to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid())));

create policy equipment_insert on public.equipment for insert to authenticated
  with check (lender_id = (select auth.uid()) and exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'lender'
  ));

create policy equipment_update on public.equipment for update to authenticated
  using (lender_id = (select auth.uid()))
  with check (lender_id = (select auth.uid()) and exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'lender'
  ));

create policy loans_read on public.loans for select to authenticated
  using (borrower_id = (select auth.uid()) or exists (
    select 1 from public.equipment e where e.id = loans.equipment_id and (
      e.lender_id = (select auth.uid()) or (
        loans.status in ('approved', 'onLoan', 'returnReported', 'returned') and exists (
          select 1 from public.staff_access a where a.lender_id = e.lender_id
            and a.staff_id = (select auth.uid()) and exists (
              select 1 from public.profiles where id = (select auth.uid()) and role = 'staff'
            )
        )
      )
    )
  ));

create policy notes_read on public.loan_notes for select to authenticated
  using (exists (select 1 from public.loans l where l.id = loan_notes.loan_id));

-- The catalog exposes the reservation state while loan details follow loan policies.
create function handoff_private.equipment_reserved(item_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid()) and exists (
    select 1 from public.loans where equipment_id = item_id
      and status in ('approved', 'onLoan', 'returnReported')
  );
$$;

revoke all on function handoff_private.equipment_reserved(uuid) from public, anon, authenticated;
grant execute on function handoff_private.equipment_reserved(uuid) to authenticated;

create view public.equipment_catalog with (security_invoker = true) as
  select e.id, e.lender_id, p.display_name as lender, e.name, e.pickup_location,
    e.available, handoff_private.equipment_reserved(e.id) as reserved, e.created_at
  from public.equipment e join public.profiles p on p.id = e.lender_id;

revoke all on public.equipment_catalog from public, anon, authenticated;
grant select on public.equipment_catalog to authenticated;

-- Keep the authorization and multi-row write in one transaction.
create function handoff_private.loan_action(
  action text, record_id uuid, note text, return_arrangement text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  actor_role text;
  item public.equipment%rowtype;
  loan public.loans%rowtype;
  target_item uuid;
  staff_allowed boolean;
  note_kind text;
  note_body text := nullif(btrim(note), '');
begin
  select p.role into actor_role from public.profiles p where p.id = actor;
  if actor_role is null then
    raise exception 'An assigned Handoff account is required.';
  end if;

  if action = 'request' then
    target_item := record_id;
  else
    select l.equipment_id into target_item from public.loans l where l.id = record_id;
  end if;

  -- Serialize writes for one item before checking its current availability.
  select e.* into item from public.equipment e where e.id = target_item for update;
  if not found then
    raise exception 'Record unavailable.';
  end if;

  if action = 'request' then
    if actor_role <> 'borrower' then
      raise exception 'This action is unavailable for your account.';
    end if;
    if not item.available or handoff_private.equipment_reserved(item.id) then
      raise exception 'This item is currently unavailable for requests.';
    end if;
    if exists (select 1 from public.loans where equipment_id = item.id
      and borrower_id = actor and status = 'pending') then
      raise exception 'You already have a request waiting for approval.';
    end if;
    insert into public.loans (equipment_id, borrower_id, expected_return)
      values (item.id, actor, nullif(btrim(return_arrangement), '')) returning * into loan;
    note_kind := 'request';
  else
    select l.* into loan from public.loans l where l.id = record_id;
    staff_allowed := actor_role = 'staff' and exists (
      select 1 from public.staff_access a where a.lender_id = item.lender_id and a.staff_id = actor
    );
    if action in ('approved', 'declined') and actor_role = 'lender'
      and actor = item.lender_id and loan.status = 'pending' then
      if action = 'approved' and (not item.available or handoff_private.equipment_reserved(item.id)) then
        raise exception 'This item is currently unavailable for approval.';
      end if;
      update public.loans set status = action, decided_at = clock_timestamp(),
        pickup_location = case when action = 'approved' then item.pickup_location end where id = loan.id;
      note_kind := 'decision';
    elsif action = 'collect' and loan.status = 'approved'
      and ((actor_role = 'lender' and actor = item.lender_id) or staff_allowed) then
      update public.loans set status = 'onLoan', collected_at = clock_timestamp() where id = loan.id;
    elsif action = 'stillUsing' and loan.status = 'onLoan' and actor_role = 'borrower'
      and actor = loan.borrower_id then
      note_kind := 'usage';
      note_body := coalesce(note_body, 'The borrower is still using the equipment.');
    elsif action = 'reportReturn' and loan.status = 'onLoan' and actor_role = 'borrower'
      and actor = loan.borrower_id then
      update public.loans set status = 'returnReported', return_reported_at = clock_timestamp() where id = loan.id;
      note_kind := 'return';
    elsif action = 'confirmReturn' and loan.status = 'returnReported'
      and ((actor_role = 'lender' and actor = item.lender_id) or staff_allowed) then
      update public.loans set status = 'returned', returned_at = clock_timestamp() where id = loan.id;
    else
      raise exception 'This action is unavailable for this loan.';
    end if;
  end if;

  if note_kind is not null and note_body is not null then
    insert into public.loan_notes (loan_id, author_id, kind, body) values (loan.id, actor, note_kind, note_body);
  end if;
  return loan.id;
end;
$$;

revoke all on function handoff_private.loan_action(text, uuid, text, text) from public, anon, authenticated;
grant execute on function handoff_private.loan_action(text, uuid, text, text) to authenticated;

create function public.handoff_loan_action(
  action text, record_id uuid, note text default null, return_arrangement text default null
) returns uuid
language sql security invoker set search_path = ''
as $$
  select handoff_private.loan_action(action, record_id, note, return_arrangement);
$$;

revoke all on function public.handoff_loan_action(text, uuid, text, text) from public, anon, authenticated;
grant execute on function public.handoff_loan_action(text, uuid, text, text) to authenticated;

commit;
