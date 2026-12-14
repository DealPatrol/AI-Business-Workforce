import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import { FPG_PAGE_SEO } from '@/lib/fpg/seo';
import styles from '../pw.module.css';

const seo = FPG_PAGE_SEO['/pressure-washing/white-label'];

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: '/pressure-washing/white-label' },
  openGraph: { title: seo.title, description: seo.description, url: '/pressure-washing/white-label', siteName: 'Front Porch Growth', type: 'website', images: ['/pressure-washing/poster.jpg'] },
};

const inquiry = 'mailto:' + FPG_PUBLIC_EMAIL + '?subject=' + encodeURIComponent('White-label inquiry: Street Scout + Aerial Leads') + '&body=' + encodeURIComponent('Your name:\nBrand or business name:\nWebsite or X handle:\nWho you plan to sell to (trade, region):\nHow many client accounts you expect in the first 90 days:\n');

const PIPELINE = [
  ['Imagery', 'Public aerial flights of the same street from different years, pulled and aligned before comparison.'],
  ['Near-infrared masking', 'Vegetation and shade are separated from concrete using the near-infrared band.'],
  ['Stain scoring', 'Per-driveway stained share and darkening between flights, with thresholds your clients can tune.'],
  ['Parcel match', 'Each flag is matched to the county parcel layer for the owner mailing address.'],
  ['Estimate + draft', 'Square-foot wash estimate at the client’s rate and a before-and-after postcard draft.'],
  ['Approval gate', 'Nothing sends on its own. Every card waits for a human approval.'],
];

export default function WhiteLabelPage() {
  return (
    <SuiteShell>
      <div className={styles.wrap}>
        <section className={styles.hero}>
          <div className={styles.inner}>
            <span className={styles.eyebrow}>White-label · For solo founders and small agencies</span>
            <h1>Sell an aerial lead engine under your own brand.</h1>
            <p className={styles.lede}>Street Scout + Aerial Leads is a geospatial data pipeline, not a template: multi-year aerial imagery, near-infrared masking, per-driveway stain scoring, county parcel matching and postcard drafting. You bring the pressure-washing clients and the brand. We run the engine.</p>
            <div className={styles.ctaRow}>
              <a className={styles.primary} href={inquiry}>Apply for white-label access →</a>
              <Link className={styles.ghost} href="/pressure-washing">See the product</Link>
            </div>
            <p className={styles.fine}>Applications are reviewed by hand. No payment is taken on this page.</p>
          </div>
        </section>
        <section className={styles.section}>
          <div className={styles.inner}>
            <span className={styles.eyebrowDark}>What is under the hood</span>
            <h2>The parts you would have to build.</h2>
            <p className={styles.sub}>Each step needs its own data source, geometry and checks. That is what you resell.</p>
            <ol className={styles.steps}>{PIPELINE.map(([t, d], i) => <li key={t}><b>{String(i + 1).padStart(2, '0')}</b><h3>{t}</h3><p>{d}</p></li>)}</ol>
          </div>
        </section>
        <section className={[styles.section, styles.dark].join(' ')}>
          <div className={[styles.inner, styles.twoCol].join(' ')}>
            <div>
              <span className={styles.eyebrow}>How it works</span>
              <h2>Your brand in front. Our pipeline behind it.</h2>
              <ul className={styles.list}>
                <li>You sell to pressure-washing owners under your name and set your own retail price.</li>
                <li>We set up a branded client workspace for you through the Front Porch Growth white-label portal (logo and colors). We confirm what carries your brand during setup.</li>
                <li>Coverage varies by county. We check each client&apos;s county before it goes live.</li>
              </ul>
            </div>
            <div className={styles.card} style={{ color: '#0d1b14' }}>
              <span className={styles.eyebrowDark}>Pricing</span>
              <h2>Per client account</h2>
              <p>The same plan pricing applies per client account today: $89/month through January 2027, then $209/month. Reseller pricing for volume is set on the intro call.</p>
              <a className={styles.primary} href={inquiry}>Apply for white-label access →</a>
            </div>
          </div>
        </section>
      </div>
    </SuiteShell>
  );
}
