# Production setup

The application code is designed to degrade safely when integrations are not configured. Demo UI remains usable, while live features activate only after their server credentials exist.

## Supabase

1. Create/select the Supabase project.
2. Apply every SQL file in `supabase/migrations` in filename order, using the Supabase SQL editor or your normal migration workflow.
3. Add these Vercel environment variables for Production, Preview, and Development as appropriate:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY` (server only; never prefix this with NEXT_PUBLIC_)
4. Review Row Level Security policies before onboarding real customers.

## OpenAI

Add `OPENAI_API_KEY` to Vercel as a server-only environment variable. `OPENAI_AUDIT_MODEL` can override the default audit model. The API route `/api/audit` uses the Responses API and returns a safe deterministic fallback recommendation when no API key is configured.

## Customer-request email

Add `RESEND_API_KEY` as a server-only Vercel environment variable. Resend is for transactional mail only: founding requests, Executive Receptionist checkout, and lead alerts. Lead Finder prospect mail does not use it. `COLD_EMAIL_ENABLED` defaults off, and the SMTP/Instantly transport is a stub, so prospect sends do not leave the app.

The public founding form and Executive Receptionist paid-pilot onboarding form send requests directly to `colecollins763@gmail.com`. If email delivery is unavailable, each form explicitly opens the visitor's email client with their answers preserved instead of displaying a false success state.

Set `NEXT_PUBLIC_SITE_URL` to `https://frontporchgrowth.com` (no trailing slash). Metadata, canonicals, the sitemap, robots, and Open Graph use that value, and fall back to the same URL when it is unset.

## Checkout

Add `STRIPE_SECRET_KEY` as a server-only Vercel environment variable. POST `/api/checkout` creates Stripe Checkout Sessions. GET `/api/checkout` redirects to `/pricing` and does not create a session. Known crawler user agents are rejected on POST:

- Postcards (`/api/checkout?offer=postcard&size=4x6|6x9&quantity=100`): one-time payment mode. Checkout always includes the $127 setup line item unless the buyer is signed in with a verified Supabase email and `postcard_orders` has a paid row for that email with `setup_charged` true, written by the Stripe webhook. Checkout does not look up or attach a Stripe customer from an email the buyer types. 4×6 is $3.54. 6×9 is $4.95. Product names from code are `YardMailer setup`, `YardMailer 4×6 postcard`, and `YardMailer 6×9 postcard`. Metadata is `product=yardmailer`, plus `size`, `quantity`, and `setup_charged`. `offer=founding` still opens this checkout and does not start the old $129/month subscription. Quantity must be a whole number from 100 to 10,000. If size or quantity is missing, the visitor returns to `/postcards#packages`. If `STRIPE_SECRET_KEY` is missing, the route does not charge anything and sends the visitor to `/founding?checkout=error`. Successful sessions return to `/founding?checkout=success&session_id={CHECKOUT_SESSION_ID}`. Apply `supabase/migrations/009_postcard_orders.sql` so the webhook can store those paid orders. Without that row, later checkouts keep charging the setup fee.
- Executive Receptionist (`/api/checkout?plan=starter|growth|pro`): $77 / $168 / $324 per month with a 7-day Checkout trial and $0 setup. Included minutes are 300 / 800 / 1,800. Product names from code are `Executive Receptionist – Starter`, `Executive Receptionist – Growth`, and `Executive Receptionist – Pro`. Successful sessions return to `/onboarding/ava?session_id={CHECKOUT_SESSION_ID}`. Without the secret key these buttons return to `/ava?checkout=unavailable#pricing`.

Optional price IDs override inline `price_data`. If you use a price ID, set the Dashboard product name to the same string above — code only sets the name when it sends `price_data`. Postcard price IDs must be one-time prices, not recurring. Recreate Dashboard prices when amounts change. The old founding price IDs are not read.

- `STRIPE_POSTCARD_SETUP_PRICE_ID` — one-time $127.00
- `STRIPE_POSTCARD_4X6_PRICE_ID` — one-time $3.54
- `STRIPE_POSTCARD_6X9_PRICE_ID` — one-time $4.95
- `STRIPE_AVA_STARTER_PRICE_ID`
- `STRIPE_AVA_GROWTH_PRICE_ID`
- `STRIPE_AVA_PRO_PRICE_ID`

`POST /api/webhooks/stripe` verifies Stripe signatures with `STRIPE_WEBHOOK_SECRET`. For `checkout.session.completed` where `metadata.product=ava`, it upserts `ava_customers` (plan, included minutes, trialing/active status) and emails the buyer an onboarding link plus the owner at `AVA_LEAD_NOTIFICATION_EMAIL`. `customer.subscription.updated` and `customer.subscription.deleted` sync that status. Retries are idempotent. Apply `supabase/migrations/006_ava_go_live.sql` first. Postcard sessions use `metadata.product=yardmailer`. Older founding sessions used `metadata.product=yardproof`. Both are skipped for Executive Receptionist and, when paid, are stored in `postcard_orders` instead. The manual sequence is `docs/AVA_GO_LIVE_CHECKLIST.md`. The Checkout business name "Billing" is the Stripe account public business name (Dashboard → Settings → Business details / Branding), not a value in this repo.

The compatibility route `/onboarding` also sends customers to the Executive Receptionist setup form.

## Executive Receptionist agent provisioning

Apply `supabase/migrations/003_ava_onboarding_provisioning.sql` before enabling provisioning. Executive Receptionist onboarding then saves a private, service-role-only record and includes the record ID and provisioning status in Cole's Resend notification.

Add these server-only variables:

- `ELEVENLABS_API_KEY`
- `ELEVENLABS_AGENT_ID` — the tested Executive Receptionist template agent used by the browser demo and as the duplication source
- `ELEVENLABS_AGENT_ID_SOUTHERN_MAN`, `ELEVENLABS_AGENT_ID_SOUTHERN_WOMAN`, and `ELEVENLABS_AGENT_ID_AMERICAN_WOMAN` — optional separate browser-demo agents; each falls back to `ELEVENLABS_AGENT_ID` when unset
- `AVA_PROVISIONING_SECRET` — a long random bearer secret for `POST /api/ava/provision`
- `AVA_AUTO_PROVISION_AGENT=true` — optional; leave false until automatic creation has been tested
- `AVA_STRIPE_PAYMENT_LINK_ID` — required only when an Executive Receptionist-specific Payment Link should qualify for automatic creation

With automatic creation disabled, Cole can use the authenticated internal endpoint described in [`docs/AVA_PHONE_SETUP_RUNBOOK.md`](docs/AVA_PHONE_SETUP_RUNBOOK.md). The endpoint duplicates the template through ElevenLabs' supported agent-duplicate API, updates the customer's prompt and greeting, and saves the returned agent ID. Missing credentials result in a pending status. Submit-time automatic creation accepts a paid or trialing Executive Receptionist Checkout Session identified through `/api/checkout` plan metadata or the configured Executive Receptionist-specific Payment Link ID. Phone status stays `pending_manual`.

`POST /api/webhooks/elevenlabs` verifies `ElevenLabs-Signature` with `ELEVENLABS_WEBHOOK_SECRET`, maps `agent_id` to the onboarding row, and writes `ava_call_leads`. Lead email uses `AVA_FROM_EMAIL` (default `onboarding@resend.dev`) and the business staff email, falling back to `AVA_LEAD_NOTIFICATION_EMAIL`. SMS uses the staff phone, falling back to `AVA_LEAD_SMS_TO`.

See [`docs/AVA_VOICE_OPTIONS.md`](docs/AVA_VOICE_OPTIONS.md) for the dashboard duplication checklist and voice-option boundaries. Customer provisioning deliberately continues to duplicate `ELEVENLABS_AGENT_ID`; a preferred voice submitted during onboarding is a setup note and does not change the duplicate source.

Phone-number purchase, allocation, import/assignment, forwarding, calendar writes, customer-facing SMS, and launch approval are still manual. Optional **internal** Twilio SMS lead alerts (`TWILIO_*` + `AVA_LEAD_SMS_TO`) activate only when configured — missing env no-ops SMS; email (Resend) remains primary. `agent_ready_phone_pending` means the customer agent is configured; it does not mean a phone number or live calling is ready.

## Current production boundary

Implemented in code:
- interactive sales/product experience
- dashboard and property workflow
- Supabase SSR client utilities
- contractor sign-in and session refresh
- database schema for businesses, audit leads, contractor settings, projects and agent runs
- postcard campaigns with unique recipient QR pages, page-open tracking, estimate capture, and an owner inbox
- RLS owner policies for authenticated application data
- server-side AI Business Audit endpoint with fallback mode
- private Executive Receptionist onboarding persistence and status tracking
- feature-flagged ElevenLabs customer-agent duplication and prompt configuration

Still requires credentials/integration work before claiming live:
- persisting public audit leads into Supabase
- generated property imagery end-to-end in production (MVP routes exist; needs Maps/OpenAI keys, Storage bucket, migration apply, and human review before mail)
- live supplier inventory/pricing
- Stripe checkout/subscriptions in production until `STRIPE_SECRET_KEY` is set (sessions are implemented; webhook route exists but needs `STRIPE_WEBHOOK_SECRET` + Dashboard endpoint)
- Executive Receptionist phone-number purchase/assignment, line forwarding, and customer-facing SMS (internal Twilio lead-alert SMS is available when Twilio env is set)
- Executive Receptionist calendar writes and automated launch approval
- postcard printing and fulfillment

Never commit secrets to GitHub. Configure them in Vercel/Supabase secret management.

## Company white-label

Apply `supabase/migrations/20261212010000_white_label_companies.sql` so signed-in owners can save agency branding at `/dashboard/company`. Custom login domains need a CNAME plus the same host added under Vercel → Project → Domains. See `docs/WHITE_LABEL.md`.

## YardMailer postcard imagery (MVP code present — not live without keys)

Migrations:

- `supabase/migrations/20260924120000_postcard_recipient_imagery.sql` — per-recipient Current/After/review + campaign geo parity
- `supabase/migrations/20260924130000_streetview_printable_current.sql` — allows `current_image_source=street_view`

**Product rules (Cole 2026-09-24 — supersede prior internal-only locks):**

1. **Google Street View Static** = printable **Current** (before) on the postcard and `/q/[token]`.
2. **After-render** uses that Street View Current as AI input → **After** (modest AL lawn refresh).
3. **Crew/owner photos** (`POST /api/imagery/crew-photo`) remain **optional alternate** Current sources, not required.
4. **Human review** (`POST /api/imagery/review`) remains required before mail-ready.
5. `POST /api/imagery/streetview-preview` downloads Static pixels into Storage (`IMAGERY_STORAGE_BUCKET`, default `yardproof-imagery`) because Maps Static URLs are ephemeral, then sets `current_image_source=street_view`.
6. Satellite preview is operator fallback only when Street View metadata is unavailable — not printable Current by default.

**Still required before claiming imagery is live:**

1. Apply both additive migrations in Supabase (especially `…130000…` so `street_view` passes the check constraint).
2. Create private Storage bucket `yardproof-imagery` (or the configured name).
3. Add server-only Vercel env: `GOOGLE_MAPS_API_KEY` (Geocoding + Street View Static + Maps Static, restricted), optional `GOOGLE_MAPS_URL_SIGNING_SECRET`, confirm `OPENAI_API_KEY` Images access / `OPENAI_IMAGE_MODEL`, optional `IMAGERY_PROVIDER`, `AFTER_PROMPT_VERSION`, `IMAGERY_STORAGE_BUCKET`, `IMAGERY_DAILY_CAP`.
4. Do **not** invent or paste secrets into git. Cole configures Vercel/GCP.

**Imagery security notes:**

- `GOOGLE_MAPS_API_KEY` is server-only. Never create a `NEXT_PUBLIC_GOOGLE_MAPS_*` var. API responses never include `maps.googleapis.com` URLs (they embed the key); Street View and satellite preview bytes are downloaded server-side and served via short-lived Storage signed URLs.
- Server-side image fetches go through `lib/imagery/safe-fetch.ts`: https only, host must be the `NEXT_PUBLIC_SUPABASE_URL` host under `/storage/v1/object/`, or `maps.googleapis.com` under `/maps/api/streetview|staticmap`. No redirects, 20 MB cap.
- After-render uses `gpt-image-1` image **edit** with the Current as input. gpt-image models always return base64 and reject `response_format` (400), so it is only sent for legacy `dall-e-*` overrides.

**Hanceville demo QR 404 (`/q/f4db2ae44db4886b70d6b6060751cc70b95b`) — diagnosed 2026-09-24:**

- The recipient row **exists** in prod Supabase (`ielfvaguaebdlyfdkgtt`, Hanceville, campaign `status=active`).
- Prod `campaign_recipients` only has the legacy columns; migrations `20260924120000_postcard_recipient_imagery.sql` and `20260924130000_streetview_printable_current.sql` are **not applied** (latest applied: `fix_extension_schemas_and_fk_index`).
- `/q/[token]` selected `current_image_url, current_image_source, after_image_url, review_status`, PostgREST returned `42703 undefined_column`, and the page treated any error as `notFound()` → 404.
- Code fix: `/q/[token]` now falls back to the legacy column set on `42703`, so the page renders (legacy concept image only) even before migrations.
- To enable Current|After on that page: apply both migrations above (in order), create the private Storage bucket `yardproof-imagery` (none exists in prod yet), then run streetview-preview → after-render → review for that recipient.

Postcard **printing and fulfillment** (Lob / vendor mail) remain out of scope until explicitly authorized.

## Missed-Call Text-Back (Twilio)

See `docs/MISSED_CALL_TEXT_BACK.md`. Point the number's Voice webhook at `/api/twilio/voice` and Messaging webhook at `/api/twilio/sms` (HTTP POST). Env: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `MISSED_CALL_FORWARD_NUMBER`, optional `MISSED_CALL_TEXT_TEMPLATE` and `AVA_LEAD_SMS_TO`.
