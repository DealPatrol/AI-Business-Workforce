import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Phone, ShieldCheck } from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/admin';
import { telHref } from '@/lib/aerial-leads/call-routing';
import { isPageToken, pageSecret, unlockCookieName, verifyUnlockCookie } from '@/lib/aerial-leads/landing';
import { DEV_FIXTURE_TOKEN, devFixtureEnabled, loadLandingView } from '@/lib/aerial-leads/landing-server';
import { formatPrice } from '@/lib/aerial-leads/pricing';
import { notFound } from 'next/navigation';
import BookForm from './book-form';
import styles from './landing.module.css';

export const dynamic = 'force-dynamic';

// Private per-home page: never indexed, never in the sitemap, no referrer sent onward.
export const metadata: Metadata = {
  title: 'Your driveway preview',
  description: 'A private page for the postcard we mailed you.',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
  referrer: 'no-referrer',
};

type PageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ e?: string }>;
};

/** Same screen for an unknown token and for a known token without the code, so tokens cannot be probed. */
function CodeGate({ token, error }: { token: string; error?: string }) {
  return (
    <main className={styles.page}>
      <section className={styles.gate}>
        <ShieldCheck size={34} aria-hidden />
        <h1>Enter the code from your postcard</h1>
        <p>This page is private to the home the card was mailed to. The code is printed under the QR code on the back.</p>
        <form method="post" action={`/api/c/${token}/unlock`} className={styles.gateForm}>
          <label htmlFor="code">Your code</label>
          <input
            id="code"
            name="code"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            placeholder="ABC-123"
            required
          />
          <button type="submit">Show my driveway</button>
        </form>
        {error === 'code' && <p role="alert" className={styles.error}>That code didn&rsquo;t match. Check the card and try again.</p>}
        {error === 'wait' && <p role="alert" className={styles.error}>Too many tries. Please wait a few minutes, or call the number on your card.</p>}
      </section>
    </main>
  );
}

export default async function LandingPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { e } = await searchParams;
  if (!isPageToken(token)) notFound();
  // Feature off (no server secret): behave as if no pages exist.
  if (!pageSecret()) notFound();

  const jar = await cookies();
  const unlocked = verifyUnlockCookie(token, jar.get(unlockCookieName(token))?.value);
  if (!unlocked) return <CodeGate token={token} error={e} />;

  const view = await loadLandingView(token);
  if (!view) return <CodeGate token={token} />;

  if (!(devFixtureEnabled() && token === DEV_FIXTURE_TOKEN)) {
    // First successful visit: record it for the crew. Best effort, never blocks the page.
    try {
      await createAdminClient()
        .from('aerial_leads')
        .update({ page_unlocked_at: new Date().toISOString() })
        .eq('id', view.leadId)
        .is('page_unlocked_at', null);
    } catch {
      /* ignore */
    }
  }

  const sqft = Math.round(view.drivewaySqft).toLocaleString('en-US');
  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <strong>{view.businessName}</strong>
        <a className={styles.call} href={telHref(view.phone)}>
          <Phone size={16} aria-hidden /> {view.phone}
        </a>
      </header>

      <section className={styles.hero}>
        <p className={styles.eyebrow}>Your driveway{view.street ? `, ${view.street}` : ''}</p>
        <h1>Here&rsquo;s your driveway today, and cleaned.</h1>

        <div className={styles.pair}>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/c/${token}/img/current`} alt="Aerial photo of your driveway today" width={900} height={612} />
            <figcaption>Today &middot; {view.imageryLabel}</figcaption>
          </figure>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/c/${token}/img/cleaned`} alt="Preview of your driveway after pressure washing" width={900} height={612} />
            <figcaption>Cleaned &middot; {view.previewBadge}</figcaption>
          </figure>
        </div>
        <p className={styles.note}>The preview is a picture of what a clean driveway can look like, not a promise of an exact result.</p>
      </section>

      <section className={styles.quote}>
        <div>
          <p className={styles.eyebrow}>Driveway wash</p>
          <p className={styles.price}>{formatPrice(view.quoteDollars)}</p>
          <p className={styles.fine}>
            About {sqft} sq ft at ${view.ratePerSqft.toFixed(2)}/sq ft. We confirm the final price before we start.
          </p>
        </div>
        <BookForm token={token} businessName={view.businessName} alreadyRequested={view.bookingRequested} />
      </section>

      <footer className={styles.footer}>
        <span>Private page for the card mailed to this home. Aerial imagery: public sources.</span>
        <span>Your details go only to {view.businessName}, to schedule this job.</span>
      </footer>
    </main>
  );
}
