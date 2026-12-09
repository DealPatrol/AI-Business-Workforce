# Front Porch Growth

The public homepage is the Front Porch Growth suite at `/`: YardMailer postcards, Executive Receptionist, Lead Finder, and an invoicing waitlist. The previous YardMailer homepage is `/postcards`. Old anchors `/#how` and `/#package` 308-redirect to those sections on `/postcards`. `/#demo10`, `/demo10`, and `/api/demo10-payment` 308-redirect to `/postcards`. Apply `supabase/migrations/008_invoicing_waitlist.sql` before the invoicing form can save.

# YardMailer

AI-powered business automation platform focused on measurable outcomes for service businesses.

## Product direction

- AI Business Audit recommends an automation workforce based on business type, problems, goals, service area, and budget.
- Agent Control Center covers lead generation, reception, follow-up, marketing, scheduling, approvals, CRM, activity, and cost controls.
- Home-service Neighborhood Canvasser: property discovery, property analysis, realistic Clean & Simple / Upgraded / Premium transformation concepts, supplier-aware material takeoffs, contractor-controlled pricing, personalized postcards and landing pages, lead capture, follow-up, and booking.
- Contractor pricing controls include gross-margin target, labor, crew, equipment, delivery/travel, waste, minimum job price, tax handling, and supplier discounts.
- Supplier integrations are modular connectors. Store-specific inventory/pricing is only represented as live when an authorized data source is connected.
- Sell-first model: founding customers purchase a custom paid pilot; capabilities are configured for their business rather than falsely represented as already-live integrations.

## Initial stack

- Next.js / React frontend for Vercel
- Supabase for authentication, database, CRM, and persistent application data
- OpenAI for AI workflows and visual/design intelligence
- Modular integrations for communications, payments, direct mail, suppliers, and future agent tools

## Sales week (HVAC & plumbing)

One offer: Executive Receptionist answers missed and after-hours calls, handles common questions, captures job details, and sends the owner a qualified lead summary.

- Executive Receptionist plans from **$77/month** · 300 voice minutes on Starter · cancel anytime after trial
- YardMailer postcards: **$127 setup once, then $3.54 per 4×6 or $4.95 per 6×9**
- Personalized demos: `/demo/acexperts`, `/demo/family-comfort-hvac`, `/demo/after-hours-hvacr`, `/demo/underwood-hvac`, `/demo/posey-family-plumbing`
- Offer page: `/ava` · sales video: `/video` (`/ava-hvac-pilot.mp4`) · tracker: `/sales`
- Prospect list and outreach copy: `sales/prospect-list.md`, `sales/outreach-templates.md`
- Supabase events: `sales_prospect_events` + `sales_prospect_status` via `/api/sales/events`. Apply migrations `003` and `004`.

## Build principle

Show demo/sample data clearly until the corresponding integration is connected. Emphasize leads, appointments, pipeline, revenue opportunities, automation spend, and ROI rather than technical AI metrics.

## Postcard QR campaign setup

The production-ready slice of the postcard workflow uses Supabase for recipient URLs, page-open events, and estimate requests.

1. Apply every file in `supabase/migrations` to the target Supabase project in filename order.
2. Set the environment variables shown in `.env.example`. `SUPABASE_SECRET_KEY` is server-only and is required by the public QR route so no campaign tables need anonymous access.
3. In Supabase Authentication, create the contractor user who will own and view the campaign.
4. Edit the contractor email, business details, sample addresses, and production domain in `supabase/seed_postcard_demo.sql`, then run it in the Supabase SQL Editor.
5. Copy the returned URL for each address into Canva's QR Code app. Each recipient has a distinct `/q/[token]` URL.
6. Sign in at `/login`, then open `/dashboard/campaigns` to see page opens and estimate requests.

For a real campaign, use the same SQL shape as the seed: create one `campaigns` row with the contractor Auth user's ID, then add one `campaign_recipients` row per mailed address. Leave `public_token` out of inserts so Postgres generates a high-entropy unique token.

The app records page-open activity for valid recipient pages and deduplicates repeated opens from the same request source within 30 minutes. This is useful response activity, but it can include link-preview bots as well as homeowner QR scans.

## Aerial postcard leads

`/dashboard/aerial-leads` (signed-in, noindex) finds homes whose driveway got noticeably dirtier between the last two public aerial flights, then drafts a before-and-after postcard for a client's pressure-washing offer. Pilot area: Cullman County, AL. Apply `supabase/migrations/20261125120000_aerial_leads.sql` and `20261126120000_aerial_leads_preview_cache.sql` first.

- Imagery (free, public domain): current = USDA FPAC NAIP (`apps.geo.fpac.usda.gov/.../naip/conus_naip/ImageServer`, Alabama 2025, 30 cm); prior = NAIP 2023 (`imagery.geoplatform.gov/iipp/rest/services/NAIP/NAIP2023_CONUS/ImageServer`, 60 cm).
- Owners and mailing addresses (free): Cullman County tax parcels (`al25portal.kcsgis.com/.../Mapping/Cullman_Parcels/FeatureServer/0`); building footprints from `Cullman_Viewer/MapServer/109`.
- Scoring (`lib/aerial-leads/scoring.ts`, no paid model): registers the two flights, finds the paved slab in each homeowner parcel (outside building footprints, never lawn, never shadow; NIR rejects tree shade), and scores % stained (0-100) and % darker than the prior flight. Default rule: 30% stained AND 15% darker (the reel's 40%-darker rule flagged 0 of 698 Cullman homes once shade was filtered); both are adjustable per scan.
- Price: max($150, driveway sq ft x rate (default $0.30) rounded to the nearest $5). The $150 floor and the rate are adjustable per scan.
- Card: 4x6 with bleed. Front = real aerial crop + "Your driveway could look like new". Back = cleaned preview with a badge ("Digital preview" for the free simulation, "AI preview" only when `AERIAL_LEADS_AI_PREVIEW=1` and `OPENAI_API_KEY` are set; the AI image is made once per card and cached on the lead row, and any model error falls back to the digital preview), price, phone, QR. The right side of the back stays clear for Lob's address block.
- Mail: every card needs **Approve** first, then **Send Lob test** creates a Lob TEST postcard (free, never printed). Live Lob keys are refused in code.
- Operator CLI for a pilot run (writes private `leads.json` with owner names, plus card PNGs): `node --experimental-strip-types --experimental-loader ./scripts/ava-security-test-loader.mjs scripts/aerial-leads/cullman-pilot.ts --bbox='[-86.8485,34.1672,-86.8415,34.1728]' --out=/tmp/aerial-pilot`. `--fixture` also writes a masked, web-sized sample to `<out>/fixture/`. Keep pilot output out of the repo (it has real house numbers and parcel IDs; `.gitignore` blocks the old sample paths).

### Personal QR page per card, and the crew service (built, not live)

Every card can carry a QR to `/c/<token>`, a private noindex page for that home (aerial crop, cleaned preview, quote, Book), unlocked by a short code printed on the card. See `docs/POSTCARD_QR_LANDING.md`. The monthly crew scan-and-postcard offer, its cost math and the `/crews` signup are in `docs/CREW_SCAN_SERVICE_OFFER.md`. Apply `supabase/migrations/20261209120000_aerial_lead_pages_and_crew_signups.sql` and set `AERIAL_PAGE_SECRET` first.

## Lead Finder

Lead Finder is Cole's operator tool for finding local buyers, drafting cold email, and sending it from his own domain. It lives at `/dashboard/prospector` (sign in with the same Supabase user as the campaign inbox). `/leads` is the public lead-list sales page (1,000 leads for $20), with `/leads/thanks` and `/leads/more` as post-checkout offer pages.

Apply `supabase/migrations/007_prospector.sql` in the Supabase SQL editor before using it. Lists, leads, drafts, the send log, and the do-not-contact list are stored there with row-level security.

### What it does

1. Paste a website, optional notes, and a city or state (radius is optional, capped at 30 miles). The app reads the page and asks the existing OpenAI model for 3–6 buyer types, each with a reason, fit score, and Google Maps queries. Edit or uncheck them before searching.
2. Search uses Google Places API (New) Text Search. Each run is capped at 6 queries and 2 pages of 10, and the screen shows that request count before anything is called. Confirm the quota checkbox to run it. Results are deduped by place id inside the saved list.
3. "Find emails" fetches the business homepage and likely contact or about pages, pulls public addresses (including mailto and Cloudflare-protected addresses), and drops obvious junk. Businesses with no email are marked call-only. Phone numbers stay on the row. Batches stay small (5 sites, 2 at a time).
4. The table filters by email, rating, review count, category, and status. Statuses are new, drafted, approved, sent, replied, booked, not interested, and do-not-contact. Export CSV from the list header. Saved lists persist in Supabase.
5. Open a lead to generate a short first email and two follow-ups. Drafting stays blocked until a sender name is saved in settings, and the emails use that name plus the booking link when one is saved. Every draft is editable. Sending that draft stays disabled until you click Approve. Editing after approval clears it.
6. "Send approved" attempts one approved draft at a time, then waits for the spacing setting (default 90 seconds). The daily cap defaults to 25 successful sends and resets at 00:00 UTC. Stop leaves the rest unsent. Cold email stays off unless `COLD_EMAIL_ENABLED` is true, and the SMTP/Instantly transport is a stub, so a send does not leave the building.

### Sending and compliance

Settings are at `/dashboard/prospector/settings`: sender name, sender email, physical mailing address, booking link (Calendly or Cal.com), daily cap, spacing, and default location.

Nothing sends unless all of these are true:

- The draft was explicitly approved, and it has not been edited since.
- `COLD_EMAIL_ENABLED` is true. It defaults off. Resend is not used for this mail.
- The selected transport (`COLD_EMAIL_TRANSPORT`, default `stub`, or `smtp` / `instantly`) is actually connected. The shipped adapters do not send.
- Sender name and a physical mailing address of at least 10 characters are saved. The address is not hardcoded.
- The message includes an accurate From and subject, a commercial-message line, that mailing address, an unsubscribe link, and the headers `List-Unsubscribe` plus `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. `/prospector/unsubscribe` stays public.
- The address is not already on the suppression list. Unsubscribe and do-not-contact both write to that list, and every send checks it.
- The daily cap and the gap since the last successful send both allow it.
- Every attempt is stored in `prospector_sends` (sent, failed, or suppressed).

If cold email is off or the Maps key is missing, list building, drafting, copy, and CSV export still work. The page says what to set instead of crashing.

Gmail / Google Workspace OAuth is not included. Prospect mail is the SMTP/Instantly stub, not Resend. Resend remains the transactional sender for Executive Receptionist and founding requests.

### Environment

Lead Finder reuses server variables that are already in `.env.example`:

| Variable | Role |
| --- | --- |
| `GOOGLE_MAPS_API_KEY` | Places API (New) Text Search and Geocoding. Also used by postcard imagery. Enable Places API (New) on this key. Server only. |
| `OPENAI_API_KEY` | Buyer types and email drafts. |
| `OPENAI_AUDIT_MODEL` | Optional model override. Defaults to `gpt-5-mini`. |
| `COLD_EMAIL_ENABLED` | Must be `true` before any prospect send is attempted. Default off. |
| `COLD_EMAIL_TRANSPORT` | `stub` (default), `smtp`, or `instantly`. None of these send yet. |
| `NEXT_PUBLIC_SITE_URL` | Public origin for unsubscribe links. Falls back to `https://frontporchgrowth.com`. |
| `SUPABASE_SECRET_KEY` | Signs unsubscribe links when `PROSPECTOR_UNSUBSCRIBE_SECRET` is unset, and writes the public unsubscribe. |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sign-in and saved lists. |

New optional variable:

- `PROSPECTOR_UNSUBSCRIBE_SECRET` — dedicated HMAC secret for unsubscribe links. Falls back to `SUPABASE_SECRET_KEY`, then `SUPABASE_SERVICE_ROLE_KEY`.

Do not create a `NEXT_PUBLIC_GOOGLE_MAPS_*` key. The browser never sees the Maps key.

## Executive Receptionist operations

Cole's current post-purchase and phone-launch checklist, plus the first automated agent-provisioning path, is in [`docs/AVA_PHONE_SETUP_RUNBOOK.md`](docs/AVA_PHONE_SETUP_RUNBOOK.md). The manual steps to take a paying customer live are in [`docs/AVA_GO_LIVE_CHECKLIST.md`](docs/AVA_GO_LIVE_CHECKLIST.md). Production credentials and rollout boundaries are documented in [`PRODUCTION_SETUP.md`](PRODUCTION_SETUP.md).
