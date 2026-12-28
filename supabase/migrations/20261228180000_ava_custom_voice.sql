-- Customer voice cloning for Executive Receptionist.
-- Apply in the Supabase SQL editor BEFORE deploying the code that reads these columns.
-- The app does not apply migrations itself. Safe to re-run.

alter table public.ava_onboardings
  add column if not exists custom_voice_id text,
  add column if not exists custom_voice_name text,
  add column if not exists custom_voice_consent_at timestamptz,
  add column if not exists custom_voice_consent_text text,
  add column if not exists custom_voice_consent_ip text;

comment on column public.ava_onboardings.custom_voice_id is
  'ElevenLabs Instant Voice Clone id for this customer. Null means the receptionist uses Jen.';
comment on column public.ava_onboardings.custom_voice_name is
  'Display name of the customer voice clone.';
comment on column public.ava_onboardings.custom_voice_consent_at is
  'When the owner confirmed they were cloning their own voice (or had written permission).';
comment on column public.ava_onboardings.custom_voice_consent_text is
  'Exact consent wording shown next to the checkbox when the owner agreed.';
comment on column public.ava_onboardings.custom_voice_consent_ip is
  'Optional: client IP address at the time of voice-clone consent. Server-only.';

-- Signed-in owners may read the clone id and name. Consent IP stays server-only.
grant select (custom_voice_id, custom_voice_name, custom_voice_consent_at)
  on public.ava_onboardings to authenticated;

-- Prospect self-serve previews. Audio is never stored. The temporary ElevenLabs voice is deleted
-- after the greeting is generated. Service-role only; no public RLS policies.
create table if not exists public.ava_voice_preview_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_name text not null,
  email text not null,
  consent_at timestamptz not null,
  consent_text text not null,
  consent_ip text,
  created_at timestamptz not null default now()
);

alter table public.ava_voice_preview_leads enable row level security;

create index if not exists ava_voice_preview_leads_created_idx
  on public.ava_voice_preview_leads (created_at desc);

create index if not exists ava_voice_preview_leads_email_idx
  on public.ava_voice_preview_leads (lower(email), created_at desc);

comment on table public.ava_voice_preview_leads is
  'Prospects who tried /try-your-voice. Contact and consent only; no audio and no ElevenLabs voice id.';

-- Rollback (manual, only if needed):
--   drop table if exists public.ava_voice_preview_leads;
--   alter table public.ava_onboardings
--     drop column if exists custom_voice_id,
--     drop column if exists custom_voice_name,
--     drop column if exists custom_voice_consent_at,
--     drop column if exists custom_voice_consent_text,
--     drop column if exists custom_voice_consent_ip;
