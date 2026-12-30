import Link from 'next/link';
import { RadarApp } from '@/components/fpg/RadarApp';
import { ClosingCards, Crumbs, FaqList, JsonLd } from '@/components/fpg/Blocks';
import { SuiteShell } from '@/components/suite/SuiteShell';
import styles from '@/components/fpg/fpg.module.css';
import { breadcrumbNode, fpgMetadata } from '@/lib/fpg/seo';
import { faqNode, jsonLdGraph } from '@/lib/ava/structured-data';
import { FRONT_PORCH_GROWTH_ORIGIN, absoluteUrl } from '@/lib/site-url';

const PATH = '/radar';
export const metadata = fpgMetadata(PATH);

const FAQS = [
  {
    q: 'Does the free preview invent customer reviews?',
    a: 'No. Quotes come from review text you paste, or from live Google Places reviews only when those reviews are available. If neither source is available, the report says so and asks you to paste reviews.',
  },
  {
    q: 'What is free, and what costs $29?',
    a: 'The top 3 findings are free. The full report — every competitor gap, 5 Google Business Profile posts, 5 AI-search FAQ blocks, and print/PDF — unlocks with an email or a $29 one-time payment. Monthly refresh is $29 a month.',
  },
  {
    q: 'Will this get my shop named in ChatGPT or Google?',
    a: 'No ranking or citation is promised. The FAQ blocks are written so a search or AI answer has a clear, quotable page. You still have to publish them.',
  },
];

export default function RadarPage() {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Customer Voice Radar', path: PATH },
  ];
  const data = jsonLdGraph([
    {
      '@type': 'WebApplication',
      name: 'Customer Voice & Competitor Radar',
      url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, PATH),
      description: fpgMetadata(PATH).description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (web browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@id': `${FRONT_PORCH_GROWTH_ORIGIN}/#org` },
    },
    breadcrumbNode(crumbs),
    faqNode(FAQS),
  ]);
  return (
    <SuiteShell>
      <JsonLd data={data} />
      <div className={styles.wrap}>
        <Crumbs items={crumbs} />
        <section className={styles.hero}>
          <span className={styles.eyebrow}>Free preview</span>
          <h1>Turn real customer reviews into Google posts and AI-search answers.</h1>
          <p className={styles.lede}>
            Paste public reviews, name your town and nearby competitors, and get the top 3 findings free. Unlock the full one-page report for the competitor gaps, 5 Google Business Profile posts, and 5 FAQ blocks written from that same customer language.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/#gap-report">
              Get My Free Report
            </Link>
            <Link className={styles.secondary} href="/pricing">
              See Services and Prices
            </Link>
          </div>
        </section>
        <RadarApp />
        <section className={styles.section}>
          <span className={styles.kicker}>Questions</span>
          <FaqList faqs={FAQS} />
        </section>
        <ClosingCards heading="Start with the free preview, or pick a monthly plan." />
      </div>
    </SuiteShell>
  );
}
