-- Run after schema.sql. Replace the four UUIDs with the corresponding demo Auth user IDs.
-- Use fictional demo accounts for the Class 13 walkthrough.
begin;

do $$
declare
  borrower uuid := '00000000-0000-0000-0000-000000000001';
  photo_lender uuid := '00000000-0000-0000-0000-000000000002';
  media_lender uuid := '00000000-0000-0000-0000-000000000003';
  photo_staff uuid := '00000000-0000-0000-0000-000000000004';
  camera uuid;
  recorder uuid;
  tripod uuid;
  recorder_loan uuid;
  camera_loan uuid;
  tripod_loan uuid;
begin
  if (select count(*) from auth.users where id in (borrower, photo_lender, media_lender, photo_staff)) <> 4 then
    raise exception 'Use four distinct IDs from the Handoff demo Auth accounts.';
  end if;

  insert into public.profiles (id, role, display_name) values
    (borrower, 'borrower', 'Demo borrower'),
    (photo_lender, 'lender', 'Photography Lab'),
    (media_lender, 'lender', 'Media Lab'),
    (photo_staff, 'staff', 'Photography Lab desk staff');

  insert into public.staff_access (lender_id, staff_id) values (photo_lender, photo_staff);

  insert into public.equipment (lender_id, name, pickup_location, available)
    values (photo_lender, 'Mirrorless camera', 'Photography Lab desk', true) returning id into camera;
  insert into public.equipment (lender_id, name, pickup_location, available)
    values (media_lender, 'Audio recorder', 'Media Lab front desk', true) returning id into recorder;
  insert into public.equipment (lender_id, name, pickup_location, available)
    values (photo_lender, 'Camera tripod', 'Photography Lab desk', false) returning id into tripod;

  insert into public.loans (equipment_id, borrower_id, status, expected_return, pickup_location, created_at, decided_at)
    values (recorder, borrower, 'approved', 'Same day', 'Media Lab front desk',
      '2026-12-01 14:00+00', '2026-12-01 14:15+00') returning id into recorder_loan;
  insert into public.loans (equipment_id, borrower_id, status, pickup_location, created_at, decided_at,
    collected_at, return_reported_at, returned_at)
    values (camera, borrower, 'returned', 'Photography Lab desk', '2026-12-01 14:00+00',
      '2026-12-01 14:30+00', '2026-12-01 15:00+00', '2026-12-01 16:30+00', '2026-12-01 16:45+00')
    returning id into camera_loan;
  insert into public.loans (equipment_id, borrower_id, status, created_at, decided_at)
    values (tripod, borrower, 'declined', '2026-12-01 14:00+00', '2026-12-01 15:15+00') returning id into tripod_loan;

  insert into public.loan_notes (loan_id, author_id, kind, body, created_at) values
    (recorder_loan, media_lender, 'decision', 'Pick up during open lab hours.', '2026-12-01 14:15+00'),
    (camera_loan, borrower, 'return', 'Left with the desk attendant.', '2026-12-01 16:30+00'),
    (tripod_loan, photo_lender, 'decision', 'This tripod is being repaired.', '2026-12-01 15:15+00');
end;
$$;

commit;
