-- Personal QR landing pages for aerial postcards + the crew scan-and-postcard service signups.
-- No owner names or addresses are seeded here. Apply after 20261126120000_aerial_leads_preview_cache.sql.

-- 1) One unguessable page token per lead. The page code is derived from the token with a server secret
--    (AERIAL_PAGE_SECRET), so it is never stored. The URL never contains the lead id.
alter table public.aerial_leads add column if not exists page_token text;
alter table public.aerial_leads add column if not exists page_issued_at timestamptz;
alter table public.aerial_leads add column if not exists page_unlocked_at timestamptz;
alter table public.aerial_leads add column if not exists booking_requested_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'aerial_leads_page_token_format') then
    alter table public.aerial_leads
      add constraint aerial_leads_page_token_format check (page_token is null or page_token ~ '^[A-Za-z0-9_-]{22}$');
  end if;
end $$;

create unique index if not exists aerial_leads_page_token_key on public.aerial_leads (page_token) where page_token is not null;

-- 2) Booking requests from the Book button. Written by the server (service role) only after the page code was verified.
create table if not exists public.aerial_lead_bookings (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.aerial_leads(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  contact_name text not null check (char_length(contact_name) between 1 and 80),
  contact_phone text not null check (char_length(contact_phone) between 7 and 30),
  preferred_window text check (preferred_window is null or char_length(preferred_window) <= 120),
  notes text check (notes is null or char_length(notes) <= 500),
  quoted_price_dollars integer not null,
  created_at timestamptz not null default now()
);

create index if not exists aerial_lead_bookings_owner_created_idx on public.aerial_lead_bookings (owner_id, created_at desc);
create index if not exists aerial_lead_bookings_lead_idx on public.aerial_lead_bookings (lead_id);

alter table public.aerial_lead_bookings enable row level security;
drop policy if exists "owners read aerial lead bookings" on public.aerial_lead_bookings;
create policy "owners read aerial lead bookings"
  on public.aerial_lead_bookings for select
  using (auth.uid() = owner_id);

grant select on public.aerial_lead_bookings to authenticated;
grant select, insert, update, delete on public.aerial_lead_bookings to service_role;

-- 3) Interest / signups for the monthly crew service (/crews). No payment details live here.
create table if not exists public.crew_service_signups (
  id uuid primary key default gen_random_uuid(),
  business_name text not null check (char_length(business_name) between 1 and 80),
  contact_name text not null check (char_length(contact_name) between 1 and 80),
  email text not null check (char_length(email) between 5 and 120),
  phone text not null check (char_length(phone) between 7 and 30),
  town text not null check (char_length(town) between 1 and 80),
  tier text not null check (tier in ('starter', 'crew', 'town')),
  notes text check (notes is null or char_length(notes) <= 500),
  checkout_mode text not null default 'request' check (checkout_mode in ('request', 'stripe_test')),
  checkout_session_id text,
  status text not null default 'new' check (status in ('new', 'contacted', 'active', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists crew_service_signups_created_idx on public.crew_service_signups (created_at desc);

-- Server-only table: RLS on with no policies for anon/authenticated; the API route uses the service role.
alter table public.crew_service_signups enable row level security;
grant select, insert, update, delete on public.crew_service_signups to service_role;
