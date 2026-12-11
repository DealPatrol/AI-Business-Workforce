# Demo line after-call texts

Demo line (256) 952-4935 = Twilio number imported into ElevenLabs, assigned to the Porchlight demo agent
`agent_7401m6jkzsstf0evm2www8r46kj6`. Twilio's voice webhook belongs to ElevenLabs, so the Twilio missed-call
routes (`/api/twilio/voice`, `/api/twilio/sms`) are NOT in this call path. After the call, ElevenLabs sends the
workspace post-call webhook (`POST /api/webhooks/elevenlabs`). Before this change the demo agent was always
ignored there (no email, no text).

## What this adds (off by default)
`lib/ava/demo-aftercall-sms.ts`, called from the post-call webhook for the demo agent only:
- Caller text (one, transactional, one SMS segment, "Reply STOP to opt out."), only if the agent's
  `sms_consent` data-collection field is an explicit yes AND we have the caller-given number or caller ID.
- Owner summary text (<= 2 segments, STOP line) to `AVA_DEMO_OWNER_SMS_TO` or `AVA_LEAD_SMS_TO`, only when
  `AVA_OPERATOR_SMS_CONSENT` is exactly `true`.
- Sender is `AVA_BOOKING_SMS_FROM` and must be a toll-free number (verified (855) 360-3990). Local numbers,
  including the demo line, are refused, because local 10DLC sending needs a registered campaign.
- Fails closed: no consent, no caller text. One per caller per 24h, owner cap 20/hour, retry-safe (best effort, per instance).

## To turn on (each step needs Cole's OK)
1. Add data-collection field `sms_consent` (boolean) + the verbal consent question to the demo agent.
2. Set production env `AVA_DEMO_AFTERCALL_SMS_ENABLED=1` (and optionally `AVA_DEMO_OWNER_SMS_TO`).
3. Merge this PR and redeploy production.
