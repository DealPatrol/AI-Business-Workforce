-- Durable abuse guard for /try-your-voice. Apply after 20261228180000_ava_custom_voice.sql.
-- The app does not apply migrations itself. Safe to re-run.

alter table public.ava_voice_preview_leads
  add column if not exists status text not null default 'reserved',
  add column if not exists temp_voice_id text,
  add column if not exists voice_deleted_at timestamptz;

comment on column public.ava_voice_preview_leads.status is
  'reserved while a preview is in flight, done after the greeting, failed if the clone did not finish.';
comment on column public.ava_voice_preview_leads.temp_voice_id is
  'Temporary ElevenLabs voice id. Kept until DELETE succeeds so a later request can clean up a leftover slot.';
comment on column public.ava_voice_preview_leads.voice_deleted_at is
  'When the temporary ElevenLabs voice was deleted.';

create index if not exists ava_voice_preview_leads_ip_idx
  on public.ava_voice_preview_leads (consent_ip, created_at desc);

create index if not exists ava_voice_preview_leads_open_voice_idx
  on public.ava_voice_preview_leads (created_at)
  where temp_voice_id is not null and voice_deleted_at is null;

create table if not exists public.ava_voice_preview_gate (
  id integer primary key,
  updated_at timestamptz not null default now()
);

insert into public.ava_voice_preview_gate (id)
values (1)
on conflict (id) do nothing;

alter table public.ava_voice_preview_gate enable row level security;

-- One locked reservation so concurrent function isolates cannot all pass the same in-memory counter.
create or replace function public.reserve_ava_voice_preview(
  p_name text,
  p_business_name text,
  p_email text,
  p_consent_text text,
  p_consent_ip text,
  p_email_limit integer,
  p_ip_limit integer,
  p_hour_limit integer,
  p_inflight_limit integer
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
  email_count integer;
  ip_count integer;
  hour_count integer;
  inflight_count integer;
begin
  perform 1 from public.ava_voice_preview_gate where id = 1 for update;

  select count(*) into email_count
  from public.ava_voice_preview_leads
  where lower(email) = lower(p_email)
    and created_at > now() - interval '1 hour';

  select count(*) into ip_count
  from public.ava_voice_preview_leads
  where consent_ip is not null
    and consent_ip = p_consent_ip
    and created_at > now() - interval '10 minutes';

  select count(*) into hour_count
  from public.ava_voice_preview_leads
  where created_at > now() - interval '1 hour';

  select count(*) into inflight_count
  from public.ava_voice_preview_leads
  where status = 'reserved'
    and voice_deleted_at is null
    and created_at > now() - interval '3 minutes';

  if email_count >= p_email_limit or ip_count >= p_ip_limit or hour_count >= p_hour_limit or inflight_count >= p_inflight_limit then
    return null;
  end if;

  insert into public.ava_voice_preview_leads (
    name, business_name, email, consent_at, consent_text, consent_ip, status
  ) values (
    p_name, p_business_name, lower(p_email), now(), p_consent_text, nullif(p_consent_ip, ''), 'reserved'
  )
  returning id into new_id;

  update public.ava_voice_preview_gate set updated_at = now() where id = 1;
  return new_id;
end;
$$;

revoke all on function public.reserve_ava_voice_preview(text, text, text, text, text, integer, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.reserve_ava_voice_preview(text, text, text, text, text, integer, integer, integer, integer) to service_role;
