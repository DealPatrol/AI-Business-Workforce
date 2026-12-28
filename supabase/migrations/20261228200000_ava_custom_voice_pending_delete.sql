-- Keep a clone id that still needs ElevenLabs deletion after the receptionist is already back on Jen.
-- Apply after 20261228180000_ava_custom_voice.sql. Safe to re-run.

alter table public.ava_onboardings
  add column if not exists custom_voice_pending_delete text;

comment on column public.ava_onboardings.custom_voice_pending_delete is
  'ElevenLabs clone id waiting to be deleted after restore already switched the agent to Jen. Server-only.';
