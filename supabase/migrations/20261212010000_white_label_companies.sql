-- Company white-label settings (GoHighLevel-style): branding, domains, and
-- which products an owner can rebrand for their clients.
-- Apply in the Supabase SQL editor. The app does not apply migrations itself.

create table if not exists public.white_label_companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,

  -- Basic details (Company → Basic Details)
  company_name text not null default '',
  company_email text not null default '',
  company_phone text not null default '',
  website_url text not null default '',
  business_category text not null default '',
  usage_type text not null default 'agency'
    check (usage_type in ('agency', 'business')),
  address_line1 text not null default '',
  address_city text not null default '',
  address_state text not null default '',
  address_postal text not null default '',
  address_country text not null default 'US',
  timezone text not null default 'America/Chicago',

  -- Whitelabel tab
  slug text not null,
  logo_url text not null default '',
  icon_url text not null default '',
  favicon_url text not null default '',
  primary_color text not null default '#1E2620',
  accent_color text not null default '#E84630',
  login_domain text,
  link_domain text,
  privacy_policy_url text not null default '',
  terms_url text not null default '',
  custom_css text not null default '',
  theme text not null default 'light' check (theme in ('light', 'dark')),
  hide_powered_by boolean not null default true,

  -- Products this company white-labels (keys from white-label catalog)
  enabled_products text[] not null default '{}',

  -- Domain verification status for login_domain (manual DNS + Vercel attach)
  login_domain_status text not null default 'none'
    check (login_domain_status in ('none', 'pending', 'active', 'failed')),
  link_domain_status text not null default 'none'
    check (link_domain_status in ('none', 'pending', 'active', 'failed')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint white_label_companies_slug_format
    check (slug ~ '^[a-z0-9]([a-z0-9-]{0,46}[a-z0-9])?$'),
  constraint white_label_companies_primary_color_hex
    check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  constraint white_label_companies_accent_color_hex
    check (accent_color ~ '^#[0-9A-Fa-f]{6}$')
);

create unique index if not exists white_label_companies_slug_idx
  on public.white_label_companies (lower(slug));

create unique index if not exists white_label_companies_login_domain_idx
  on public.white_label_companies (lower(login_domain))
  where login_domain is not null and login_domain <> '';

create unique index if not exists white_label_companies_link_domain_idx
  on public.white_label_companies (lower(link_domain))
  where link_domain is not null and link_domain <> '';

alter table public.white_label_companies enable row level security;

drop policy if exists "owners manage white label companies" on public.white_label_companies;
create policy "owners manage white label companies"
  on public.white_label_companies
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- No anon/public SELECT policy: owner_id, address, and private fields must not leak.
-- Public portals load branding through the server (service role) selecting PUBLIC_BRAND_COLUMNS only.

-- Domain activation is operator-only. Owner RLS would otherwise allow setting
-- login_domain_status / link_domain_status to 'active' via the user-scoped client.
create or replace function public.white_label_guard_domain_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  login_has_host boolean;
  link_has_host boolean;
begin
  -- Only authenticated user JWTs are blocked. service_role and SQL-editor
  -- sessions typically have auth.uid() null and may activate domains.
  if auth.uid() is null then
    return NEW;
  end if;

  login_has_host := NEW.login_domain is not null and btrim(NEW.login_domain) <> '';
  link_has_host := NEW.link_domain is not null and btrim(NEW.link_domain) <> '';

  if TG_OP = 'INSERT' then
    if NEW.login_domain_status = 'active' or NEW.login_domain_status is null then
      NEW.login_domain_status := case when login_has_host then 'pending' else 'none' end;
    end if;
    if NEW.link_domain_status = 'active' or NEW.link_domain_status is null then
      NEW.link_domain_status := case when link_has_host then 'pending' else 'none' end;
    end if;
    return NEW;
  end if;

  -- UPDATE: hostname change always demotes; never promote to active as authenticated.
  if NEW.login_domain is distinct from OLD.login_domain then
    NEW.login_domain_status := case when login_has_host then 'pending' else 'none' end;
  elsif NEW.login_domain_status = 'active' and OLD.login_domain_status is distinct from 'active' then
    NEW.login_domain_status := OLD.login_domain_status;
  end if;

  if NEW.link_domain is distinct from OLD.link_domain then
    NEW.link_domain_status := case when link_has_host then 'pending' else 'none' end;
  elsif NEW.link_domain_status = 'active' and OLD.link_domain_status is distinct from 'active' then
    NEW.link_domain_status := OLD.link_domain_status;
  end if;

  return NEW;
end;
$$;

drop trigger if exists white_label_guard_domain_status on public.white_label_companies;
create trigger white_label_guard_domain_status
  before insert or update on public.white_label_companies
  for each row
  execute function public.white_label_guard_domain_status();

revoke all on function public.white_label_guard_domain_status() from public;
grant execute on function public.white_label_guard_domain_status() to authenticated, service_role;

comment on table public.white_label_companies is
  'Agency/company white-label branding so owners can rebrand products under their own logo, colors, and domains.';

comment on function public.white_label_guard_domain_status() is
  'Owners (auth.uid() set) cannot set domain status to active; operator SQL / service_role (null uid) activate after DNS/Vercel verification.';
