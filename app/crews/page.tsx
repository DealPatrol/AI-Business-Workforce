import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { CARD_PRICE_CENTS, CREW_TIERS, SERVICE_FEE_CENTS, MIN_QUOTE_DOLLARS, dollars, tierEconomics } from '@/lib/crew-service/pricing';
import { checkoutMode } from '@/lib/crew-service/checkout';
import SignupForm from './signup-form';
import styles from './crews.module.css';

export const dynamic = 'force-dynamic';

// Not indexed until Cole approves the price points and launches the offer.
export const metadata: Metadata = {
  title: 'Driveway scan and postcard service for pressure-washing crews',
  description: 'We scan your town from public aerial photos, mail personalized driveway postcards, and send booking requests to you. Monthly, by the card.',
  robots: { index: false, follow: false },
};

const STEPS = [
  ['We scan your town', 'We compare public aerial photos from different years to find driveways that look like they need a wash. The imagery is free and public.'],
  ['We make each card', 'Every card shows that home’s own aerial photo, a cleaned preview, a price, and a QR code with a personal code printed on it.'],
  ['You approve, we mail', 'You see the batch first. Nothing is mailed until you approve it.'],
  ['Booking requests come to you', 'Homeowners scan, see their driveway and price, and tap Book. The request goes to you with their name and phone.'],
] as const;

export default function CrewsPage() {
  const mode = checkoutMode();
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Front Porch Growth &middot; for pressure-washing crews</p>
        <h1>We scan your town and mail the driveways that need a wash.</h1>
        <p className={styles.lede}>
          A monthly service. You pick how many cards go out. Each card shows the homeowner their own driveway, cleaned, with a price and a way to book.
        </p>
        <a className={styles.cta} href="#signup">Reserve my town</a>
      </section>

      <section className={styles.section}>
        <h2>How it works</h2>
        <ol className={styles.steps}>
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <span>{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section} id="pricing">
        <h2>Pricing</h2>
        <p className={styles.sub}>
          Each plan is the {dollars(SERVICE_FEE_CENTS)} service fee plus {dollars(CARD_PRICE_CENTS)} for each 4&times;6 card, with printing, postage and mailing included. Month to month.
        </p>
        <div className={styles.tiers}>
          {CREW_TIERS.map((tier) => {
            const econ = tierEconomics(tier);
            return (
              <article key={tier.key} className={styles.tier}>
                <h3>{tier.name}</h3>
                <p className={styles.price}>
                  {dollars(econ.priceCents)}<small>/month</small>
                </p>
                <p className={styles.cards}>{tier.cardsPerMonth} cards a month</p>
                <p className={styles.blurb}>{tier.blurb}</p>
                <ul>
                  <li><Check size={16} aria-hidden /> Scan and driveway scoring</li>
                  <li><Check size={16} aria-hidden /> Personal QR page for every card</li>
                  <li><Check size={16} aria-hidden /> Booking requests sent to you</li>
                  <li><Check size={16} aria-hidden /> Printing, postage, mailing</li>
                </ul>
                <p className={styles.math}>
                  For scale: at your {dollars(MIN_QUOTE_DOLLARS * 100)} minimum job, {econ.breakEvenJobsAtMinQuote} booked jobs cover one month.
                </p>
              </article>
            );
          })}
        </div>
        <p className={styles.fine}>
          The quote on each card is the larger of {dollars(MIN_QUOTE_DOLLARS * 100)} or the driveway&rsquo;s square footage &times; $0.30, rounded to the nearest $5. You can change the rate and minimum for your crew.
        </p>
      </section>

      <section className={styles.section}>
        <h2>What we don&rsquo;t promise</h2>
        <ul className={styles.plain}>
          <li>No guaranteed number of calls, bookings or jobs. Mail response varies by town, season and offer.</li>
          <li>The cleaned image is a preview of a clean driveway, not an exact result, and the card says so.</li>
          <li>The final price is confirmed by your crew before work starts.</li>
        </ul>
      </section>

      <section className={styles.section} id="signup">
        <h2>Reserve your town</h2>
        <p className={styles.sub}>
          {mode === 'stripe_test'
            ? 'Checkout is in TEST mode: no real card is charged.'
            : 'Send your details and pick a plan. We will confirm the town and batch with you first. Nothing is charged and nothing is mailed from this form.'}
        </p>
        <SignupForm testMode={mode === 'stripe_test'} />
      </section>

      <footer className={styles.footer}>
        <Link href="/">Front Porch Growth</Link> &middot; <Link href="/terms">Terms</Link> &middot; <Link href="/privacy">Privacy</Link>
      </footer>
    </main>
  );
}
