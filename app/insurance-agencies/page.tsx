import type { Metadata } from 'next';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import styles from './insurance.module.css';

// DRAFT offer page. Prices are pending Cole's OK, so the page stays out of search
// and out of the nav/sitemap, and there is no checkout or Stripe link on it.
export const metadata: Metadata = {
  title: 'Quote Desk for Insurance Agencies | Front Porch Growth',
  description:
    'An AI front desk for independent insurance agencies that answers every quote call, calls web leads back fast, and books quote appointments. You pay mostly for booked appointments.',
  robots: { index: false, follow: false },
};

const MAILTO = `mailto:${FPG_PUBLIC_EMAIL}?subject=${encodeURIComponent('Quote Desk pilot for my agency')}`;

const COMPARE = [
  {
    name: 'Tovu',
    price: '$1,500 one-time setup, then $500/mo',
    guarantee: 'Month to month, cancel anytime. No results guarantee published.',
  },
  {
    name: 'Human Add AI',
    price: '$497 / $997 / $1,997+ per month, no setup fee',
    guarantee: '30-day money-back guarantee. Flat fee whether it books anyone or not.',
  },
  {
    name: 'Sonant',
    price: 'Not public (quoted after a demo)',
    guarantee: 'Not public.',
  },
  {
    name: 'Quote Desk (this offer)',
    price: '$497 21-day pilot, then $750/mo + $35 per booked quote appointment, capped at $3,000/mo. No setup fee.',
    guarantee: '10 booked quote appointments in the pilot or the $497 comes back. Base fee waived any month under 8.',
  },
];

export default function InsuranceAgenciesPage() {
  return (
    <SuiteShell>
      <div className={styles.wrap}>
        <section className={styles.hero}>
          <span className={styles.eyebrow}>QUOTE DESK · FOR INDEPENDENT INSURANCE AGENCIES</span>
          <h1>Pay for booked quote appointments, not for a phone robot.</h1>
          <p className={styles.lede}>
            Quote Desk answers the calls your team can’t get to (lunch, overflow, after hours, Spanish-speaking callers), calls your
            web quote requests back within a minute, gathers the basics, and books the shopper on a licensed producer’s calendar.
            Most of what you pay is tied to appointments it actually books.
          </p>
          <span className={styles.pending}>Draft. Prices are pending final approval and are not available to buy yet.</span>
        </section>

        <section className={styles.section}>
          <h2>How the pricing works</h2>
          <div className={styles.grid}>
            <div className={`${styles.card} ${styles.featured}`}>
              <h3>21-day pilot</h3>
              <div className={styles.price}>
                $497 <small>once · no setup fee</small>
              </div>
              <ul>
                <li>Answers overflow, lunch-hour and after-hours calls, in English or Spanish</li>
                <li>Calls back web quote requests within 60 seconds (people who asked to be contacted)</li>
                <li>Books quote appointments on your producers’ calendars</li>
                <li>Daily summary of every call and every booked appointment</li>
              </ul>
            </div>
            <div className={styles.card}>
              <h3>After the pilot</h3>
              <div className={styles.price}>
                $750 <small>/mo base</small>
              </div>
              <p>
                Plus <strong>$35 per booked quote appointment</strong>. Your monthly bill never goes over <strong>$3,000</strong>, no
                matter how many it books. Month to month.
              </p>
              <p>Example: 30 booked appointments = $750 + $1,050 = $1,800 that month.</p>
            </div>
            <div className={styles.card}>
              <h3>Multi-office agencies</h3>
              <div className={styles.price}>
                Custom <small>retainer</small>
              </div>
              <p>
                Per-office routing, renewal outreach at 90/60/30 days from your own book, and an owner dashboard across locations.
                Scoped after the pilot.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.guarantee}>
            <h2>The guarantee</h2>
            <ul>
              <li>
                <strong>Pilot:</strong> if Quote Desk books fewer than 10 quote appointments in 21 days, you get the full $497 back.
              </li>
              <li>
                <strong>Every month after:</strong> if it books fewer than 8, that month’s $750 base fee is waived. You only pay the
                per-appointment fee for what it did book.
              </li>
              <li>
                <strong>No-shows:</strong> flag a no-show within 7 days and it is not billed.
              </li>
            </ul>
          </div>
        </section>

        <section className={styles.section}>
          <h2>What counts as a booked quote appointment</h2>
          <p className={styles.lede}>
            A new shopper (not an existing client’s service call) who gives their name, phone, line of business, ZIP and current
            carrier or renewal date, and accepts a time on a licensed producer’s calendar. Duplicates and existing-client calls are
            never billed.
          </p>
        </section>

        <section className={styles.section}>
          <h2>How it compares</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Provider</th>
                <th>Published price</th>
                <th>Guarantee</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((row) => (
                <tr key={row.name}>
                  <td>
                    <strong>{row.name}</strong>
                  </td>
                  <td>{row.price}</td>
                  <td>{row.guarantee}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.fine}>Competitor figures are from each provider’s public website as of December 2, 2026.</p>
        </section>

        <section className={styles.section}>
          <h2>What it will not do</h2>
          <p className={styles.lede}>
            Quote Desk is not a licensed agent. It never quotes a premium, binds, changes or cancels coverage, or says what a policy
            covers. Claims, cancellations and anything urgent go straight to your team. Calls are recorded only with a disclosure, and
            outbound calls go only to people who asked to be contacted. The fee is per appointment, never per policy sold.
          </p>
          <a className={styles.cta} href={MAILTO}>
            Ask about a pilot
          </a>
        </section>
      </div>
    </SuiteShell>
  );
}
