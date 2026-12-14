# Aerial Leads: international imagery pilot

Status: Research only. The app still enables only Cullman County, Alabama. This does not make any other geography eligible for checkout or let an automated score determine that a driveway needs work.

## First international source pair: Netherlands

The PDOK open RGB aerial WMS advertises high-resolution orthophotos for 2025 and 2026. This probe requests the same fixed area around Museumplein, a public square in Amsterdam, in both years at a bounded image size. It checks availability, encoding and size, not change detection accuracy, driveway classification, or nationwide product coverage. PDOK returned JPEG even when PNG was requested; the probe tolerates either only when the header agrees with the file signature. Output is metadata only.

- Offline checks: `node scripts/aerial-leads/probe-pdok.mjs`
- Optional live sample: `node scripts/aerial-leads/probe-pdok.mjs --live`
- Official [PDOK RGB source](https://www.pdok.nl/ogc-webservices/-/article/pdok-luchtfoto-rgb-open-) and [2026 imagery release](https://www.pdok.nl/-/hoge-resolutie-luchtfoto-2026-nu-beschikbaar-bij-pdok).

## Release gates per region

1. Check two comparable capture dates and actual source resolution per area, re-use and attribution, rate limits, and public availability. Do not treat pixel size from the output request as the native source resolution.
2. Verify parcel/building data and usage rights separately. Use non-personal and properly licensed source layers where possible; do not assume that access to ownership data grants permission to use names or addresses for prospecting.
3. Test labeled paved surfaces and negatives (shadows, changes in season, cars, new construction, and roof/lawn). NL open RGB is not a drop-in replacement for Cullman's NIR-enabled color screening; evaluate the separate IR layers or keep results manual-review-only until validated.
4. Gate any paid sale and data collection to proven locations. Keep mail disabled until terms, privacy, permissions, fulfillment, and costs have been checked for that location. Never sell a flagged property as a booked job.

Prioritize one more U.S. county using authorized NAIP plus local property geometry, then the Netherlands. New Zealand is promising for imagery and geometry, but its [personal-data license](https://www.linz.govt.nz/products-services/data/licensing-and-using-data/linz-licence-personal-data) restricts unsolicited direct marketing from bulk property ownership data; do not use that source for lists. UK/Australia remain source and licensing research only.
