# Company white-label (agency branding)

Modeled on HighLevel **Agency → Settings → Company → Whitelabel**. Signed-in owners open **Desk → White-label** (`/dashboard/company`) and configure:

1. **Basic details** — company name, contact, address, agency vs business.
2. **Whitelabel** — logo / icon / favicon URLs, primary + accent colors, portal slug, login domain, branded link domain, privacy/terms URLs, optional custom CSS, light/dark theme, hide “Powered by”.
3. **Products** — toggle any product on this site (desk, Lead Finder, postcards, receptionist, reviews, etc.). Enabled products appear on the branded portal.

## Apply the migration

Run `supabase/migrations/20261212010000_white_label_companies.sql` in the Supabase SQL editor before saving settings.

## How clients see the brand

| Surface | Behavior |
| --- | --- |
| `/brand/[slug]` | Client portal listing enabled products |
| `/brand/[slug]/p/[product]` | Product card → enter link sets `wl_brand` cookie and opens the product |
| `/login?wl=[slug]` | Login chrome uses the agency logo/colors |
| `/book/[slug]` | Agency logo/colors when bookings is enabled (by owner or `?wl=`) |
| `/schedule/[calendarId]` | Unbranded until calendars bind to an `auth.users` owner |
| `/q/[token]` | Agency colors (and logo when set) on postcard QR pages when postcards is enabled |
| Custom login domain | Only after status is `active`: CNAME → Vercel Domains → root rewrites to `/brand/[slug]` |

Domains must be **subdomains** (for example `app.youragency.com`), not the agency apex, and not under `frontporchgrowth.com` / `executivereceptionist.com` / `vercel.app`. Saving a domain stores it as **`pending`**; middleware ignores it until an operator activates it **with the service role** (SQL editor / service-role client) after DNS + Vercel attach. A DB trigger blocks owners from writing `active` via the user-scoped client:

```sql
-- Run as service role / SQL editor (not as the company owner JWT)
update public.white_label_companies
set login_domain_status = 'active'
where login_domain = 'app.youragency.com';
```

DNS: CNAME to your Vercel project host (often `cname.vercel-dns.com`). SSL is issued after the domain is attached in Vercel.

## Security notes

- Logo and policy fields accept **https** URLs only.
- Custom CSS is sanitized after CSS-escape decoding (no `@import`, no `javascript:` / `expression()`, no style/script tags). Custom JavaScript is not supported.
- There is **no** anon SELECT policy on `white_label_companies`. Public portals load branding through the server (service role) with a public column allowlist. Owners manage their own row via RLS, but **cannot** set domain status to `active` (trigger locks status unless the hostname changes; app only writes `pending`/`none` when the host changes).
- Product branding requires a real page owner id and uses that owner’s company. A leftover `wl_brand` cookie from another agency cannot restyle or strip someone else’s booking/QR page.
