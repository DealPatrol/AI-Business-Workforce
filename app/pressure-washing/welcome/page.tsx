import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { FPG_PUBLIC_EMAIL, FPG_PUBLIC_PHONE, FPG_PUBLIC_PHONE_HREF } from '@/lib/fpg/site';
import { launchTerms, lookupPwScoutSession, PW_SCOUT_START_PATH, type LaunchPhase } from '@/lib/pw-scout/offer';
import { STRIPE_API_VERSION } from '@/lib/stripe-checkout';
import SignupForm from './signup-form';
import styles from '../pw.module.css';

export const metadata: Metadata = {
  title: { absolute: 'Welcome to Street Scout + Aerial Leads | Front Porch Growth' },
  description: 'Your Street Scout + Aerial Leads subscription is active. Create your Front Porch Growth account and start finding leads.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export const dynamic = 'force-dynamic';

const MESSAGES: Record<string, string> = {
  'not-paid': 'This checkout is not finished yet, so no account was created.',
  error: 'We hit a snag confirming your purchase.',
  'not-configured': 'We hit a snag confirming your purchase.',
  invalid: 'This link is missing or expired.',
};

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const lookup = await lookupPwScoutSession(session_id, { apiVersion: STRIPE_API_VERSION });
  const reason = lookup.ok ? '' : lookup.reason;
  const phase = (lookup.ok ? lookup.session.subscriptionMetadata.launch_phase : '') as LaunchPhase | '';
  const terms = launchTerms(phase === 'jan' || phase === 'standard' ? phase : 'dec-jan');
  const login = '/login?next=' + encodeURIComponent(PW_SCOUT_START_PATH);
  return (
    <SuiteShell>
      <div className={styles.wrap}>
        <section className={styles.hero}>
          <div className={styles.inner}>
            {lookup.ok ? (
              <>
                <span className={styles.eyebrow}>Payment confirmed</span>
                <h1>Congrats, you&apos;re in.</h1>
                <p className={styles.lede}>Street Scout + Aerial Leads is active for <b>{lookup.session.email}</b>. Your plan: {terms.headline}, {terms.then}. Stripe emails your receipt.</p>
              </>
            ) : (
              <>
                <span className={styles.eyebrow}>Almost there</span>
                <h1>We could not confirm this checkout.</h1>
                <p className={styles.lede}>
                  {MESSAGES[reason] || MESSAGES.invalid} If you already paid, sign in with the email you used for checkout, or contact us and we will connect your account.
                </p>
              </>
            )}
          </div>
        </section>
        <section className={styles.section}>
          <div className={[styles.inner, styles.twoCol].join(' ')}>
            <div className={styles.card}>
              {lookup.ok ? (
                <>
                  <span className={styles.eyebrowDark}>Step 1 of 2 · Create your account</span>
                  <h2>Set up your sign-in</h2>
                  <SignupForm sessionId={lookup.session.sessionId} email={lookup.session.email} />
                </>
              ) : (
                <>
                  <span className={styles.eyebrowDark}>Next step</span>
                  <h2>Sign in or start checkout</h2>
                  <div className={styles.ctaRow}>
                    <Link className={styles.primary} href={login}>Sign in</Link>
                    <Link className={styles.ghost} href="/pressure-washing#pricing">See the plan</Link>
                  </div>
                </>
              )}
            </div>
            <div>
              <span className={styles.eyebrowDark}>What happens next</span>
              <ul className={styles.check}>
                <li><span className={styles.num}>1</span><div><b>Create your account</b><br /><span className={styles.small}>Choose a password, then confirm your email from the link we send.</span></div></li>
                <li><span className={styles.num}>2</span><div><b>Start finding leads</b><br /><span className={styles.small}>Pick your service area and first route in Street Scout.</span></div></li>
                <li><span className={styles.num}>3</span><div><b>Run Aerial Leads</b><br /><span className={styles.small}>Score driveways, check parcels and drafts. You approve everything.</span></div></li>
              </ul>
              <p className={styles.small}>Questions? <a href={'mailto:' + FPG_PUBLIC_EMAIL}>{FPG_PUBLIC_EMAIL}</a> · <a href={FPG_PUBLIC_PHONE_HREF}>{FPG_PUBLIC_PHONE}</a></p>
            </div>
          </div>
        </section>
      </div>
    </SuiteShell>
  );
}
