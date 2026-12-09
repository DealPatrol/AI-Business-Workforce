# Monthly scan-and-postcard service for pressure-washing crews

Status: **proposal, not launched.** The signup page `/crews` is `noindex`, uses a placeholder checkout, and creates no Stripe objects unless a Stripe **test** key is set. Price points need Cole's OK.

## The offer

Front Porch Growth scans a crew's town from public aerial photos, finds driveways that look like they need a wash, makes a personalized card for each (that home's aerial photo, a cleaned preview, a price, a QR and a code), mails the batch after the crew approves it, and sends the crew the booking requests homeowners make on their personal page. Month to month.

No guaranteed calls, bookings or jobs. The cleaned image is a preview, not a promised result. The crew confirms the final price before work starts.

## Pricing

`price = $197 service fee + cards x $3.54` (4x6, printing + postage + mailing included).

| Plan | Cards / month | Price / month |
| --- | ---: | ---: |
| Starter | 100 | $551 |
| Crew | 250 | $1,082 |
| Town | 500 | $1,967 |

100 cards is the existing YardMailer minimum. No setup fee.

## Cost math and margin

Inputs, all from this repo unless marked:

- **Per-card price $3.54**: `POSTCARD_SIZES['4x6']` in `lib/postcards/pricing.ts`.
- **Per-card cost $1.18**: that file states per-card prices are 3x the Thanks.io supplier cost, so cost = $3.54 / 3 = **$1.18** (4x6). The 6x9 equivalent is $4.95 / 3 = $1.65. This is the implied cost, not an invoice. Lob is test-mode only here, so there is no Lob cost on file; Lob's public pricing page (checked Dec 9, 2026) lists starting print-and-postage rates of about $0.62 to $1.22 a piece depending on plan and format (its table labels did not render in my fetch, so treat that as a rough cross-check). If real cost is under $1.18, margins below are conservative.
- **Card processing** (assumption): 2.9% + $0.30 of the monthly charge (Stripe's standard US card rate).
- **Not counted**: FPG labor (batch approval, support) and the optional AI preview image. Scans run on free public imagery and the free digital preview.

| Plan | Price | Mail cost (cards x $1.18) | Processing | Contribution | Margin |
| --- | ---: | ---: | ---: | ---: | ---: |
| Starter | $551.00 | $118.00 | $16.28 | $416.72 | 75.6% |
| Crew | $1,082.00 | $295.00 | $31.68 | $755.32 | 69.8% |
| Town | $1,967.00 | $590.00 | $57.34 | $1,319.66 | 67.1% |

Worked line (Crew): 250 x $3.54 = $885.00 cards + $197 service = $1,082.00. Mail cost 250 x $1.18 = $295.00. Processing 0.029 x 1,082 + 0.30 = $31.68. Contribution 1,082.00 - 295.00 - 31.68 = $755.32, which is 69.8% of price.

For the crew, plain arithmetic at the $150 minimum job: Starter needs 4 booked jobs to cover a month, Crew 8, Town 14. That is a break-even line, not a forecast.

The numbers live in `lib/crew-service/pricing.ts` and are covered by `lib/crew-service/crew-service.test.ts`; change a constant and the page, the signup form and the tests follow.

## Checkout

`/crews` posts to `/api/crews/signup`, which saves the request in `crew_service_signups`. If `CREW_SERVICE_STRIPE_TEST_KEY` is set (it must start with `sk_test_`; the live `STRIPE_SECRET_KEY` is never read) it also opens a **test-mode** subscription Checkout using inline price data. With no test key it records the request only and charges nothing. Nothing creates a live Stripe product.

## Before launch (Cole's calls)

- Price points and the $197 service fee.
- Whether real mail is approved at all (today: Lob test mode only, live keys refused in code).
- Going live on Stripe (new live product/price, webhook, terms).
- The number cards carry and the Executive Receptionist forwarding.
- Crew notifications for booking requests (none sent today).
