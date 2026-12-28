-- Durable reservation for signed-in Desk voice clones. Apply after 20261228200000.
-- The app does not apply migrations itself. Safe to re-run.

create table if not exists public.ava_desk_voice_clones (
  id uuid primary key default gen_random_uuid(),
  onboarding_id uuid not null references public.ava_onboardings (id) on delete cascade,
  status text not null default 'reserved',
  temp_voice_id text,
  voice_deleted_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.ava_desk_voice_clones is
  'Service-role reservations for Desk Instant Voice Clones. Used to cap concurrent clones and sweep leftovers.';

create index if not exists ava_desk_voice_clones_onboarding_idx
  on public.ava_desk_voice_clones (onboarding_id, created_at desc);

create index if not exists ava_desk_voice_clones_open_idx
  on public.ava_desk_voice_clones (created_at)
  where voice_deleted_at is null;

alter table public.ava_desk_voice_clones enable row level security;

create table if not exists public.ava_desk_voice_clone_gate (
  id integer primary key,
  updated_at timestamptz not null default now()
);

insert into public.ava_desk_voice_clone_gate (id)
values (1)
on conflict (id) do nothing;

alter table public.ava_desk_voice_clone_gate enable row level security;

create or replace function public.reserve_ava_desk_voice_clone(
  p_onboarding_id uuid,
  p_owner_limit integer,
  p_inflight_limit integer
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
  owner_count integer;
  owner_inflight integer;
  inflight_count integer;
begin
  perform 1 from public.ava_desk_voice_clone_gate where id = 1 for update;

  select count(*) into owner_count
  from public.ava_desk_voice_clones
  where onboarding_id = p_onboarding_id
    and created_at > now() - interval '1 hour';

  select count(*) into owner_inflight
  from public.ava_desk_voice_clones
  where onboarding_id = p_onboarding_id
    and status = 'reserved'
    and voice_deleted_at is null
    and created_at > now() - interval '3 minutes';

  select count(*) into inflight_count
  from public.ava_desk_voice_clones
  where status = 'reserved'
    and voice_deleted_at is null
    and created_at > now() - interval '3 minutes';

  if owner_count >= p_owner_limit or owner_inflight >= 1 or inflight_count >= p_inflight_limit then
    return null;
  end if;

  insert into public.ava_desk_voice_clones (onboarding_id, status)
  values (p_onboarding_id, 'reserved')
  returning id into new_id;

  update public.ava_desk_voice_clone_gate set updated_at = now() where id = 1;
  return new_id;
end;
$$;

revoke all on function public.reserve_ava_desk_voice_clone(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.reserve_ava_desk_voice_clone(uuid, integer, integer) to service_role;
