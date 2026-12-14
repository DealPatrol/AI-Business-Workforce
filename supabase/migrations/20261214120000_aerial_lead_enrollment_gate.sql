create table public.aerial_lead_enrollments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  country text not null check (country = 'US'),
  street text not null check (char_length(street) between 1 and 120),
  city text not null check (char_length(city) between 1 and 80),
  state text not null check (state in ('AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY')),
  zip text not null check (zip ~ '^[0-9]{5}(-[0-9]{4})?$'),
  status text not null default 'pending' check (status in ('pending','provisioned','revoked')),
  payment_reference text unique,
  payment_verified_at timestamptz,
  address_verified_at timestamptz,
  verified_point jsonb,
  coverage_approved_at timestamptz,
  approved_area_id text,
  approved_bbox jsonb,
  rights_ref text,
  created_at timestamptz not null default now(),
  check (status <> 'provisioned' or (
    payment_reference is not null and payment_verified_at is not null and
    address_verified_at >= payment_verified_at and coverage_approved_at >= address_verified_at and
    verified_point is not null and approved_area_id is not null and approved_bbox is not null and rights_ref is not null and
    address_verified_at is not null and coverage_approved_at is not null
  ))
);
alter table public.aerial_lead_enrollments enable row level security;
revoke all on public.aerial_lead_enrollments from public, anon, authenticated, service_role;
grant select, insert on public.aerial_lead_enrollments to service_role;
-- A future trusted provisioning path may update verified evidence only; never
-- change the owner or address of an existing enrollment. Corrections re-enroll.
grant update (status, payment_reference, payment_verified_at, address_verified_at,
  verified_point, coverage_approved_at, approved_area_id, approved_bbox, rights_ref)
  on public.aerial_lead_enrollments to service_role;
