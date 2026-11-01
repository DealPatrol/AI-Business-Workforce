import Link from 'next/link';
import type { ReactNode } from 'react';
import { TrackedCheckoutLink } from '@/components/analytics/TrackedCheckoutLink';
import { CONTACT_EMAIL, TRADES } from '@/lib/site-content';
import { fontClassName } from './fonts';
import './site.css';

export function SiteHeader() {
  return (
    <header className="fpg-header">
      <div className="f-wrap bar">
        <Link className="f-logo" href="/" aria-label="Front Porch Growth home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-header.png" alt="Front Porch Growth" width={733} height={96} />
        </Link>
        <nav aria-label="Primary">
          <Link href="/receptionist">Receptionist</Link>
          <Link href="/postcards">Postcards</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/more-tools">More tools</Link>
        </nav>
        <div className="cta">
          <TrackedCheckoutLink className="btn" href="/api/checkout?plan=starter" plan="starter">
            <span className="long">Start my free 7 days</span>
            <span className="short">Free 7 days</span>
          </TrackedCheckoutLink>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="fpg-footer">
      <div className="f-wrap">
        <div className="cols">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand-header.png" alt="Front Porch Growth" width={733} height={96} />
            <p>Simple tools that help plumbers, HVAC pros, roofers, lawn care and cleaning companies get more jobs.</p>
          </div>
          <div>
            <h4>Products</h4>
            <ul>
              <li><Link href="/receptionist">Executive Receptionist</Link></li>
              <li><Link href="/postcards">YardMailer postcards</Link></li>
              <li><Link href="/missed-call">Missed-call text-back</Link></li>
              <li><Link href="/more-tools">More tools</Link></li>
            </ul>
          </div>
          <div>
            <h4>Your trade</h4>
            <ul>
              {TRADES.map((trade) => (
                <li key={trade.slug}><Link href={`/trades/${trade.slug}`}>{trade.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Talk to Cole</h4>
            <ul>
              <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
              <li><Link href="/pricing">Pricing</Link></li>
              <li><Link href="/terms">Terms</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <p className="legal">© {new Date().getFullYear()} Front Porch Growth. Made for the people who keep homes running.</p>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className={`fpg ${fontClassName}`}>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
