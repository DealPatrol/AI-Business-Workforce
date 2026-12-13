# Ava as Cole's personal receptionist

Ava can answer Cole Collins's own phone instead of a business line. It is a separate ElevenLabs agent, not a customer.

- Agent: "Ava — Cole Collins Personal Receptionist" (`agent_6901m9q3xq9kedasadahxjd3sp2s`).
- It takes a message only: it never quotes prices, books or promises a callback time, gives out Cole's number, or mentions texting.
- Flow: greet and ask the name, "I will let Cole know you called, what message would you like me to pass on to him?", a friendly chat, then "Thanks for calling, Cole will be in touch shortly." The callback number comes from caller ID; a different number the caller offers is saved as `other_number_offered`.
- Post-call data collection: caller_name, need, message_for_cole, call_details, company, relationship, service_requested, property_address, urgency (+ urgency_reason), best_time_to_call, other_number_offered, caller_email, call_type, escalation_reason.

## Turning on the email summary

1. In Vercel (production), set `AVA_PERSONAL_AGENT_ID=agent_6901m9q3xq9kedasadahxjd3sp2s`. Unset means off, and nothing else changes.
2. `/api/webhooks/elevenlabs` then sends that agent's post-call event to `handlePersonalCall` (`lib/ava/personal-line.ts`) instead of the paying-customer gate. It saves one `ava_call_leads` row (no onboarding, no billing) and emails `AVA_LEAD_NOTIFICATION_EMAIL` once. No SMS, no Desk lead, no text-back.
3. Attach a phone number to the agent in ElevenLabs (a new Twilio number imported into ElevenLabs is the usual path; number purchase is manual).
4. Make a test call and confirm the email arrives before forwarding Cole's real phone.

The hourly reconcile job only looks at provisioned customer agents, so it does not re-send personal-line calls.

## Text-back (off, not wired to any consent question yet)

`lib/ava/personal-textback.ts`, flag `PERSONAL_LINE_TEXTBACK_ENABLED` (default off). After a personal-line call it sends ONE text to the caller:

> Hi, this is Ava, Cole Collins's assistant. Thanks for calling. Cole got your message and will be in touch shortly. Reply here if you want to add anything. Reply STOP to opt out.

Rules, all enforced in code: sender must be the verified toll-free number in `AVA_BOOKING_SMS_FROM` (a local number is refused, since unregistered local texting is filtered by carriers); the caller must have said yes to a verbal consent question (`sms_consent` data-collection field, which the personal agent does NOT have yet); real message taken (no instant hang-ups, spam or wrong numbers); US number from caller ID only; one text per caller per 24h. Replies to the toll-free number reach `/api/twilio/sms` and are forwarded to the owner (confirm that webhook on the toll-free number in the Twilio Console).

To turn on: (1) Cole approves; (2) add the consent question and `sms_consent` field to the personal agent; (3) confirm the toll-free number's messaging webhook; (4) set `PERSONAL_LINE_TEXTBACK_ENABLED=1`; (5) Cole test-calls and confirms his phone gets the text and the owner number gets the reply.
