-- Apply after marketplace-listings.sql. Existing records may omit both fields.
begin;

alter table public.equipment
  add column if not exists department text not null default '' check (char_length(department) <= 80),
  add column if not exists category text
    check (category in ('camera', 'audio', 'lighting', 'computing', 'accessories', 'other'));

grant insert (department, category), update (department, category)
on public.equipment to authenticated;

create or replace view public.equipment_catalog with (security_invoker = true) as
  select e.id, e.lender_id, p.display_name as lender, e.name, e.pickup_location,
    e.available, handoff_private.equipment_reserved(e.id) as reserved, e.created_at,
    e.description, e.condition, e.photo_paths, e.listing_revision, e.department, e.category
  from public.equipment e join public.profiles p on p.id = e.lender_id;

commit;
