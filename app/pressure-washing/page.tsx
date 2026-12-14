import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { FPG_PUBLIC_EMAIL, FPG_PUBLIC_PHONE, FPG_PUBLIC_PHONE_HREF } from '@/lib/fpg/site';
import { launchPhase, launchTerms, PW_SCOUT_BUY_PATH, PW_SCOUT_WHITE_LABEL_PATH } from '@/lib/pw-scout/offer';
import { FPG_PAGE_SEO } from '@/lib/fpg/seo';
import styles from './pw.module.css';

const seo = FPG_PAGE_SEO['/pressure-washing'];

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: '/pressure-washing' },
  openGraph: { title: seo.title, description: seo.description, url: '/pressure-washing', siteName: 'Front Porch Growth', type: 'website', images: ['/pressure-washing/poster.jpg'] },
};

export const dynamic = 'force-dynamic';

const coverageMail = 'mailto:' + FPG_PUBLIC_EMAIL + '?subject=' + encodeURIComponent('Coverage check: Street Scout + Aerial Leads') + '&body=' + encodeURIComponent('Business name:\nCity and state:\nCounty or counties you work:\n');

const ENGINE = [
  ['01', 'Street Scout', 'Put your route on the satellite map and mark the homes worth a look, street by street.'],
  ['02', 'Multi-year aerial compare', 'The Aerial Leads engine pulls public aerial flights of the same street from different years and lines them up before comparing.'],
  ['03', 'Near-infrared masking', 'The near-infrared band separates grass, trees and shade from concrete, so only hard surfaces get scored.'],
  ['04', 'Stain scoring', 'Each driveway gets a score for how much of it looks stained, and how much darker it got between flights.'],
  ['05', 'Parcel match + estimate', 'Flags are matched to the county parcel record for the owner mailing address, and the wash is estimated by square foot at your rate.'],
  ['06', 'Postcard draft', 'A before-and-after postcard is drafted for the property. It waits for you. Nothing sends until you approve it.'],
];

const FAQS = [
  ['Which areas are covered?', 'Coverage depends on public aerial imagery and county parcel data. Cullman County, AL is connected today. Other counties are checked one at a time during onboarding, so ask us before you buy if you want certainty.'],
  ['Are the percentages real measurements?', 'In the app, the stain score is calculated from aerial imagery of the actual property. In our ads and on this page, the driveways and numbers are illustrations, not real properties. Either way, you look at the property yourself before you quote.'],
  ['Does it mail or contact anyone for me?', 'No. It drafts postcards and estimates. You review every property and approve every card. Printing and mailing are separate YardMailer orders.'],
  ['Does it guarantee jobs?', 'No. It helps you decide which homes to look at first. What you send and what you quote is up to you.'],
  ['How does the $89 launch rate work?', 'Sign up in December 2026 and your first two monthly bills are $89. Sign up in January 2027 and your first bill is $89. Every bill after that, from February 2027, is $209/month. Cancel anytime.'],
];

export default async function PressureWashingPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const { checkout } = await searchParams;
  const phase = launchPhase();
  const terms = launchTerms(phase);
  return (
    <SuiteShell>
      <div className={styles.wrap}>
        <section className={styles.hero}>
          <div className={[styles.inner, styles.heroGrid].join(' ')}>
            <div>
              {checkout === 'cancelled' && <p className={styles.banner} role="status">Checkout was cancelled. Nothing was charged.</p>}
              {checkout === 'unavailable' && <p className={styles.banner} role="status">Checkout is not available right now. Email or call us and we will set you up.</p>}
              <span className={styles.eyebrow}>Street Scout + Aerial Leads · Pressure washing</span>
              <h1>Find the driveways that need you.</h1>
              <p className={styles.lede}>A lead engine built on years of public aerial imagery: it lines up flights from different years, masks grass and shade with near-infrared, scores how much of each driveway looks stained, matches the county parcel record and drafts the postcard. You verify and approve.</p>
              <div className={styles.ctaRow}>
                <a className={styles.primary} href={PW_SCOUT_BUY_PATH + '?src=landing'}>{terms.cta} →</a>
                <a className={styles.ghost} href="#coverage">Check coverage first</a>
              </div>
              <p className={styles.fine}>{terms.headline}, {terms.then}. Cancel anytime. Coverage varies by county.</p>
            </div>
            <div>
              <video className={styles.video} src="/pressure-washing/ad.mp4" poster="/pressure-washing/poster.jpg" controls muted playsInline preload="none" aria-label="Street Scout + Aerial Leads overview video, AI illustration" />
              <p className={styles.fine} style={{ textAlign: 'center' }}><span className={styles.pill}>AI ILLUSTRATION / NO REAL PROPERTY</span></p>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.inner}>
            <span className={styles.eyebrowDark}>The engine</span>
            <h2>Two tools. One pipeline.</h2>
            <p className={styles.sub}>Not a list of addresses. Each step below runs on real imagery and county data for the street you pick.</p>
            <ol className={styles.steps}>
              {ENGINE.map(([n, t, d]) => <li key={n}><b>{n}</b><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
          </div>
        </section>

        <section className={[styles.section, styles.dark].join(' ')}>
          <div className={styles.inner}>
            <span className={styles.eyebrow}>Stain score bands</span>
            <h2>See which band each driveway lands in.</h2>
            <p className={styles.sub}>Flagged driveways show the share of the surface that looks stained, grouped into three bands so you can sort light jobs from heavy ones before you drive out.</p>
            <div className={styles.bands}>
              <div className={styles.band} style={{ borderColor: '#78d2ff' }}><strong>0–25%</strong><span>Light staining. Edges, a few spots.</span></div>
              <div className={styles.band} style={{ borderColor: '#ffc446' }}><strong>25–50%</strong><span>Moderate. Visible tracks or shaded sections.</span></div>
              <div className={styles.band} style={{ borderColor: '#ff6854' }}><strong>50%+</strong><span>Heavy. Most of the surface looks dark.</span></div>
            </div>
            <table className={styles.table}>
              <thead><tr><th>Example</th><th>Stained</th><th>Band</th></tr></thead>
              <tbody>
                <tr><td>Driveway 18</td><td>69%</td><td>50%+</td></tr>
                <tr><td>Driveway 16</td><td>47%</td><td>25–50%</td></tr>
                <tr><td>Driveway 20</td><td>19%</td><td>0–25%</td></tr>
                <tr><td>Driveway 27</td><td>61%</td><td>50%+</td></tr>
              </tbody>
            </table>
            <p className={styles.fine}><span className={styles.pill}>AI ILLUSTRATION / NO REAL PROPERTY</span> Example rows are illustrative, not measurements of real homes.</p>
          </div>
        </section>

        <section className={styles.section} id="pricing">
          <div className={[styles.inner, styles.twoCol].join(' ')}>
            <div className={styles.priceCard}>
              <span className={styles.eyebrowDark}>{phase === 'standard' ? 'Monthly plan' : 'Launch rate'}</span>
              <div className={styles.priceBig}>{terms.big}<small>/month</small></div>
              <p style={{ fontWeight: 700, margin: '10px 0 0' }}>{terms.period}</p>
              {phase !== 'standard' && <div className={styles.then}>{terms.then}</div>}
              <ul className={styles.list}>
                <li>Street Scout route + satellite view</li>
                <li>Aerial Leads multi-year compare and stain scoring</li>
                <li>County parcel match and square-foot wash estimate</li>
                <li>Before-and-after postcard drafts you approve</li>
              </ul>
              <a className={styles.primary} style={{ background: '#0f2a17', color: '#bfec78' }} href={PW_SCOUT_BUY_PATH + '?src=pricing'}>Start now →</a>
              <p className={styles.small} style={{ color: '#1f3a25' }}>Billed monthly through Stripe. Cancel anytime. Printing and mailing are separate.</p>
            </div>
            <div id="coverage" className={styles.card}>
              <span className={styles.eyebrowDark}>Check coverage first</span>
              <h2>Coverage varies by county.</h2>
              <p>Aerial Leads needs public aerial imagery and a county parcel layer for your area. <b>Connected today: Cullman County, AL.</b> Other counties are checked during onboarding.</p>
              <p>Want an answer before you pay? Send us your county and we will tell you what is connected.</p>
              <div className={styles.ctaRow}>
                <a className={styles.ghost} href={coverageMail}>Email {FPG_PUBLIC_EMAIL}</a>
                <a className={styles.ghost} href={FPG_PUBLIC_PHONE_HREF}>Call {FPG_PUBLIC_PHONE}</a>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} style={{ paddingTop: 0 }}>
          <div className={[styles.inner, styles.faq].join(' ')}>
            <h2>Questions</h2>
            {FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            <p className={styles.small} style={{ marginTop: 24 }}>Run a marketing or software business? <Link href={PW_SCOUT_WHITE_LABEL_PATH}>Resell it under your own brand →</Link></p>
          </div>
        </section>
      </div>
    </SuiteShell>
  );
}
