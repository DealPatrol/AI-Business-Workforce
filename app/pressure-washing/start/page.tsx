import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { PW_SCOUT_START_PATH } from '@/lib/pw-scout/offer';
import { createClient } from '@/lib/supabase/server';
import SetPassword from './set-password';
import StartForm, { type SavedArea } from './start-form';
import styles from '../pw.module.css';

export const metadata: Metadata = {
  title: { absolute: 'Start finding leads | Street Scout + Aerial Leads' },
  description: 'Pick your service area and first route, open the satellite view and run Aerial Leads.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function StartPage() {
  let user: { email?: string; user_metadata?: Record<string, unknown> } | null = null;
  try {
    const supabase = await createClient();
    user = (await supabase.auth.getUser()).data.user;
  } catch {
    user = null;
  }
  if (!user) redirect('/login?next=' + encodeURIComponent(PW_SCOUT_START_PATH));
  const saved = (user.user_metadata?.pw_scout_area as SavedArea | undefined) || null;
  return (
    <SuiteShell>
      <div className={styles.wrap}>
        <section className={styles.hero}>
          <div className={styles.inner}>
            <span className={styles.eyebrow}>Front Porch Growth · Street Scout + Aerial Leads</span>
            <h1>Start finding leads.</h1>
            <p className={styles.lede}>Signed in as {user.email}. Step 1 is your service area and first route. It takes about a minute.</p>
          </div>
        </section>
        <section className={styles.section}>
          <div className={[styles.inner, styles.twoCol].join(' ')}>
            <div className={styles.card}>
              <span className={styles.eyebrowDark}>Step 1 · Service area + first route</span>
              <h2>Where do you wash?</h2>
              <StartForm saved={saved} />
              <SetPassword />
            </div>
            <div>
              <span className={styles.eyebrowDark}>Your workspace</span>
              <ul className={styles.check}>
                <li><span className={styles.num}>2</span><div><b>Street Scout</b><br /><span className={styles.small}>Open your route on the satellite map and mark homes worth a look.</span></div></li>
                <li><span className={styles.num}>3</span><div><b><Link href="/dashboard/aerial-leads">Aerial Leads</Link></b><br /><span className={styles.small}>Scan an area: multi-year compare, stain score, parcel match, estimate and postcard draft.</span></div></li>
                <li><span className={styles.num}>4</span><div><b>Review and approve</b><br /><span className={styles.small}>Verify each property before you quote. Nothing sends until you approve it.</span></div></li>
              </ul>
              <p className={styles.small}>Coverage varies by county. Cullman County, AL is connected today. For any other county, email hello@frontporchgrowth.com with your county and we will tell you what can be connected.</p>
            </div>
          </div>
        </section>
      </div>
    </SuiteShell>
  );
}
