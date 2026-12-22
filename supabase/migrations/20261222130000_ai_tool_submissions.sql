-- Public "Submit a tool" inbox for /ai-tools-for-local-businesses.
-- Rows stay pending_review. The public page never reads this table.
-- Apply this file in the Supabase SQL editor. The app does not apply migrations itself.

create table if not exists public.ai_tool_submissions (
  id uuid primary key default gen_random_uuid(),
  tool_name text not null,
  tool_url text not null,
  category text not null,
  description text not null default '',
  contact_name text not null,
  email text not null,
  notes text not null default '',
  status text not null default 'pending_review',
  created_at timestamptz not null default now(),
  constraint ai_tool_submissions_name_length check (char_length(tool_name) between 1 and 120),
  constraint ai_tool_submissions_url_length check (char_length(tool_url) between 8 and 300),
  constraint ai_tool_submissions_category_length check (char_length(category) between 1 and 40),
  constraint ai_tool_submissions_description_length check (char_length(description) <= 500),
  constraint ai_tool_submissions_contact_length check (char_length(contact_name) between 1 and 120),
  constraint ai_tool_submissions_email_shape check (
    char_length(email) between 3 and 254
    and email = lower(email)
    and position('@' in email) > 1
  ),
  constraint ai_tool_submissions_notes_length check (char_length(notes) <= 500),
  constraint ai_tool_submissions_status_pending check (status = 'pending_review')
);

create index if not exists ai_tool_submissions_created_idx
  on public.ai_tool_submissions (created_at desc);

alter table public.ai_tool_submissions enable row level security;

revoke all on table public.ai_tool_submissions from public, anon, authenticated;
grant select, insert, update, delete on table public.ai_tool_submissions to service_role;

comment on table public.ai_tool_submissions is
  'Directory tool submissions held for review. Service role only. Never auto-published.';
