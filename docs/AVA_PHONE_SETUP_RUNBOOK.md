# Executive Receptionist phone setup runbook

Owner: Cole
Launch rule: Executive Receptionist is not live until a customer test call passes.

## Customer path (live today)

1. The customer pays through Executive Receptionist Checkout (`POST /api/checkout`) or an **Executive Receptionist-specific** Stripe Payment Link.
2. Stripe returns the customer to `/onboarding/ava`.
3. The customer submits business name, hours, services, call-handling rules, staff name and phone/email, calendar preference, and urgent-call rules. That first submit sets where leads go.
4. Cole receives the setup answers by Resend. If Resend is unavailable, the page opens a pre-filled email to `colecollins763@gmail.com`.

Anyone who later opens `/onboarding/ava?session_id=...` can still update hours, services, and call rules. They cannot change the lead phone or email. After the first successful submit, those destinations stay locked. The buyer requests “Email me a change link” on that page. The server re-checks the Checkout Session with Stripe and sends a signed link only to the email currently on that session, and only when the subscription is `active` or `trialing`. The link expires 30 minutes after it is created. Submitting the form from that link checks Stripe again and applies the new phone/email only if the token still matches that inbox. The signature uses `AVA_DESTINATION_EDIT_SECRET` when set, otherwise `STRIPE_SECRET_KEY`. No new vendor. Requests are limited to one email a minute per checkout. If Stripe or email is down, the old destinations stay in place.

Never use the shared founding Payment Link for this handoff. Visual Canvasser also uses it, so changing its completion URL to Executive Receptionist onboarding sends the wrong buyers into Executive Receptionist setup. An Executive Receptionist Payment Link should have its own completion URL and include `{CHECKOUT_SESSION_ID}` when possible.

## Cole's current phone launch checklist

1. In ElevenLabs ConvAI, create an agent for the customer or duplicate the Executive Receptionist template agent. The browser demo uses `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID`.
2. Put the onboarding answers into the agent prompt/knowledge: greeting, services, hours, qualification and booking rules, escalation and urgent rules, and staff handoff.
3. Attach a phone number in ElevenLabs. If Twilio is the source, buy/select the number in Twilio and import it into ElevenLabs. Leave the Twilio Voice webhook on ElevenLabs (native integration). That path lets one receptionist number take more than one call at a time; this app does not serialize calls per customer.
4. On that same Twilio number, set Voice Fallback URL (“Primary handler fails”) to `https://<your-domain>/api/twilio/receptionist/overflow` (HTTP POST). If ElevenLabs errors or Twilio cannot get TwiML from the primary handler, the caller hears a short message, can leave a voicemail, and the owner gets one email and, when SMS consent is on file, one lead text. The recording link is emailed when Twilio finishes the voicemail, including if the caller hangs up. This fallback does not fire for a successful ElevenLabs queue hold.
5. Give the customer the Executive Receptionist number, or have the customer/carrier forward the existing business line to it. For “line 2 while line 1 is busy,” the customer must turn on conditional forwarding (busy / no answer / unreachable) or PBX overflow. Codes and office-system steps are on Desk and `/onboarding/ava`.
6. Confirm lead summaries reach the intended email/inbox. `AVA_LEAD_NOTIFICATION_EMAIL` controls the existing Executive Receptionist lead email destination. Optional Twilio SMS alerts (`TWILIO_*` + `AVA_LEAD_SMS_TO`) are additive when configured — they are not live until those env vars are set and tested.
7. **Calendar and in-call booking (required before go-live).** New signups do not get booking automatically: provisioning
   attaches no booking tools and booking stays off. In the Desk (`/desk` → Booking calendar), set the bookable hours,
   window length, jobs per window, notice, horizon and blackout dates, check **Let Ava book jobs on calls**, and save. The
   Desk must say "Ava can now book open windows on calls." (that save attaches `check_availability` and `book_appointment`
   to the customer's agent). Google Calendar is optional and only once the Desk shows **Connect Google Calendar**
   (see `docs/GOOGLE_CALENDAR_SETUP.md`). Then make **one real test booking** on the customer's line and confirm it shows
   in the Desk calendar (and on Google, if connected) before go-live; cancel it afterwards. If the customer doesn't want
   booking, leave it off and never tell them Ava books visits.
8. Make a live test call with the customer. Test normal, booking, out-of-hours, urgent, and staff-handoff cases. If they use a multi-line or forwarded number, also place a second call while the first is still up and confirm both can be answered, or that the busy line rolls to Ava.
9. Launch only after the test passes. Do not describe phone, SMS, calendar writes, or transfers as live until each is configured and tested.

## Provisioning slice in this repo

After onboarding, the app stores a private `ava_onboardings` record in Supabase and includes its ID and status in Cole's email. Phone status remains `pending_manual`.

There are two agent-create modes:

- Default/manual trigger: call `POST /api/ava/provision` with `{"onboardingId":"..."}` and `Authorization: Bearer $AVA_PROVISIONING_SECRET`.
- Opt-in automatic trigger: set `AVA_AUTO_PROVISION_AGENT=true`. A form submission with a paid or trialing Executive Receptionist Checkout Session then duplicates `ELEVENLABS_AGENT_ID`, patches the new agent with the customer's greeting and operating rules, and records the returned agent ID. Phone status stays `pending_manual`. Cole's email includes a link to this runbook. `/api/checkout` sessions are recognized by their Executive Receptionist plan metadata. For an Executive Receptionist-specific Payment Link, also set `AVA_STRIPE_PAYMENT_LINK_ID` and configure its completion URL to pass `{CHECKOUT_SESSION_ID}`.

Example manual trigger:

```bash
curl -X POST "$APP_URL/api/ava/provision" \
  -H "Authorization: Bearer $AVA_PROVISIONING_SECRET" \
  -H "Content-Type: application/json" \
  --data '{"onboardingId":"UUID_FROM_COLES_EMAIL"}'
```

A successful response/status of `agent_ready_phone_pending` means only that the customer agent exists and is configured. It does **not** mean a number is attached or calls/SMS are live. Agent retries reuse a recorded agent ID rather than cloning another agent.

Target path: verified Executive Receptionist payment → onboarding → saved record → customer agent creation → number allocation/import and assignment → lead-delivery check → customer test call → explicit launch approval. ElevenLabs supports importing a Twilio/SIP number and assigning an agent, but number purchase/allocation and safe inventory selection are intentionally still manual in this slice.

## Environment variables

Required for stored onboarding and notifications:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SECRET_KEY` (server only)
- `RESEND_API_KEY`

Required to create/configure an agent:

- `ELEVENLABS_API_KEY`
- `ELEVENLABS_AGENT_ID` (the Executive Receptionist template; it also remains the browser-demo agent)
- `AVA_PROVISIONING_SECRET` (long random server-only value for the internal trigger)
- `AVA_AUTO_PROVISION_AGENT=true` only after the template and workflow have been tested
- `STRIPE_SECRET_KEY` (used to verify payment before submit-time creation)
- `AVA_STRIPE_PAYMENT_LINK_ID` when an Executive Receptionist-specific Payment Link should qualify for automatic creation

Related production settings:

- `AVA_LEAD_NOTIFICATION_EMAIL`
- Optional lead-alert SMS (Twilio; no-op until all set): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `AVA_LEAD_SMS_TO`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Do not commit any value. Missing credentials leave a truthful pending status; they never produce a fake number.

## What to tell the customer

> Payment and your setup form reserve your Executive Receptionist build. We configure Executive Receptionist around your hours, services, booking and urgent-call rules, connect or forward your business number, and test a live call with you. Your phone service does not launch until that test passes.
