# Personal QR landing page for aerial postcards

Each aerial driveway postcard carries a QR code. It opens a private page for that one home: the aerial driveway crop, the cleaned preview, the quote, and a Book button.

Status: built, **not live**. Nothing here mails anything, buys or changes a phone number, or touches a live Lob/Stripe key.

## Files

| Path | What it does |
| --- | --- |
| `lib/aerial-leads/landing.ts` | Token, code, unlock cookie, quote helper (pure, tested). |
| `lib/aerial-leads/landing-server.ts` | Loads a lead by token with the service role and returns only what the page may show. |
| `lib/aerial-leads/call-routing.ts` | Missed-call routing config (placeholder, read-only). |
| `app/c/[token]/page.tsx` | The page (code gate, then the home's page). `noindex`. |
| `app/c/[token]/img/[kind]/route.ts` | Gated image endpoint (`current` aerial crop, `cleaned` preview). |
| `app/api/c/[token]/unlock/route.ts` | Checks the printed code, sets the unlock cookie. |
| `app/api/c/[token]/book/route.ts` | Book button: stores a booking request (needs the unlock cookie). |
| `app/api/aerial-leads/[id]/page-link/route.ts` | Operator-only: the URL and code for one lead. |
| `lib/aerial-leads/postcard.ts`, `render.ts` | Card back prints the QR and "Your code". |
| `supabase/migrations/20261209120000_aerial_lead_pages_and_crew_signups.sql` | `page_token` on `aerial_leads`, `aerial_lead_bookings`, `crew_service_signups`. |

## How the gate works

A visitor needs two things: the **page token** in the URL and the **short code** printed on the card.

1. **Token.** 16 random bytes, base64url, 22 characters (128 bits), stored in `aerial_leads.page_token` (unique, format-checked). It is not the lead's database id and holds no name or address, so pages cannot be enumerated.
2. **Code.** 6 characters from a 31-symbol alphabet (no 0/O/1/I/L), printed as `ABC-123`. It is **derived, not stored**: `HMAC-SHA256(AERIAL_PAGE_SECRET, "code|" + token)`. Re-rendering a card prints the same code; a database leak does not reveal codes; rotating the secret invalidates every code.
3. **Unlock.** The QR holds only `https://<site>/c/<token>`. The visitor types the code; `POST /api/c/<token>/unlock` verifies it (constant-time), rate-limits attempts (8 per 15 minutes per token and client, per server instance), and sets an `httpOnly`, `SameSite=Lax`, `Secure` cookie for that token (30 days). Without the cookie the page, the images and the Book API all refuse.
4. **No oracle.** An unknown token and a known token with no code show the same screen. A malformed token is a 404.
5. **Off by default.** With `AERIAL_PAGE_SECRET` unset (or under 32 characters) every `/c/` URL is a 404 and the card generator keeps the crew's own QR link and prints no code.
6. **Not indexed.** `<meta robots noindex,nofollow,nocache>`, `X-Robots-Tag: noindex, nofollow, noarchive, noimageindex`, `Cache-Control: private, no-store`, `Referrer-Policy: no-referrer`, `Disallow: /c/` in robots.txt, and the sitemaps are explicit lists that never include `/c/` (a test enforces it).

The page shows the street (not the owner name, mailing address or parcel id).

## Quote

`max($150, sqft x $0.30, rounded to the nearest $5)`. The page shows the price stored on the lead when the card was made (so it always matches the card, including a crew's custom rate or minimum). `landingQuote()` is the same function with the defaults.

## Card generator

`renderPostcardForRow()` issues the token (once) when `AERIAL_PAGE_SECRET` is set and a database handle is available (the dashboard proof and the Lob test routes both pass one). The back of the card prints the QR (`/c/<token>`), "Scan to book" and "Your code ABC-123". Existing leads get their token the first time their card or `page-link` is rendered.

## Missed calls -> Executive Receptionist (placeholder)

`AERIAL_CARD_RECEPTIONIST_NUMBER` (E.164, unset by default) is the number printed on cards and used by the page's Call link. Unset, cards print the crew's own phone as before.

Steps that still need Cole's decision and approval, none of which this code does:

1. Choose the number cards will carry (an existing line or a new one; buying one is a purchase).
2. Forward or port it to Executive Receptionist per `docs/AVA_PHONE_SETUP_RUNBOOK.md`.
3. Set `AERIAL_CARD_RECEPTIONIST_NUMBER` in Vercel and re-render the cards.

## Booking

Book stores a row in `aerial_lead_bookings` (name, phone, preferred window, note, quoted price) and stamps `aerial_leads.booking_requested_at`. It sends no email or text. Hooking up a crew notification is a follow-up.

## Local testing

```
AERIAL_PAGE_SECRET=<32+ chars> AERIAL_PAGE_DEV_FIXTURE=1 pnpm dev
# open /c/DEVFIXTURE0000000000AB, derive the code with the HMAC above (or the page-link route on a real lead)
```

The fixture is ignored when `NODE_ENV=production`.

## Apply before using

Run `supabase/migrations/20261209120000_aerial_lead_pages_and_crew_signups.sql` in Supabase, then set `AERIAL_PAGE_SECRET`.
