import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { AnswerAuditForm } from '@/components/visibility/AnswerAuditForm';
import styles from '@/components/visibility/visibility.module.css';
import local from '@/components/visibility/are-you-the-answer.module.css';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import { absoluteSiteUrl } from '@/lib/site-url';

const PATH = '/are-you-the-answer';
const seo = pageSeo(PATH);
const title = renderedTitle(seo);
const description = seo.description;
const mailtoAudit = `mailto:${FPG_PUBLIC_EMAIL}?subject=${encodeURIComponent('Are you the answer? audit')}&body=${encodeURIComponent(
  'Shop name:\nTown:\nWebsite:\nTrade:\n',
)}`;

export const metadata: Metadata = {
  title: metadataTitle(seo),
  description,
  alternates: { canonical: PATH },
  openGraph: {
    title,
    description,
    url: PATH,
    siteName: 'Front Porch Growth',
    type: 'website',
    images: [{ url: '/og-ai-visibility.png', width: 1200, height: 630, alt: 'Front Porch Growth free Are you the answer? audit' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-ai-visibility.png'] },
};

const STEPS = [
  {
    n: '1',
    title: 'You tell us the shop and the towns you serve.',
    body: 'We lock 10 real questions a customer would ask, like “best HVAC near Cullman.”',
  },
  {
    n: '2',
    title: 'We ask four AI tools those questions.',
    body: 'ChatGPT, Perplexity, Google AI Overviews, and Gemini. We write down who gets named.',
  },
  {
    n: '3',
    title: 'You get a one-page report.',
    body: 'The scorecard, who was named instead of you, and the three fixes we’d start with. No charge for the audit.',
  },
  {
    n: '4',
    title: 'If you want us to do the work, choose a plan.',
    body: 'We fix what AI search tools read, send a report every Friday, and guarantee the work and the schedule, not an AI answer. Found and Recommended have a 90-day first term, then month to month with 30 days’ notice. Market Leader has a 6-month first term.',
  },
];

const GUARANTEE =
  'We guarantee the work and the schedule, never what an AI tool says. The Citation Sprint is delivered within 10 business days, or the $497 is refunded. On monthly plans, approved fixes go live within 14 days, or the next month is free. A report arrives every Friday, or that month is free. All monthly deliverables are completed, or that month is half off. We never promise that you will be named or cited, a ranking, leads or revenue.';

const FAQS = [
  {
    q: 'What do you actually guarantee?',
    a: 'The work and the schedule: the Citation Sprint is delivered within 10 business days or the $497 is refunded; approved fixes go live within 14 days or the next month is free; a report arrives every Friday or that month is free; and all monthly deliverables are completed or that month is half off. We never promise that an AI tool will name you, a ranking, leads or revenue.',
  },
  {
    q: 'Is the audit really free?',
    a: 'Yes. You get the scorecard and the three fixes whether or not you hire us.',
  },
  {
    q: 'Which businesses is this for?',
    a: 'Local home-service trades in Alabama — HVAC, plumbing, electrical, roofing, septic, lawn and similar shop work — and agency partners.',
  },
  {
    q: 'What tools do you use?',
    a: "The same ones your customers use: ChatGPT, Perplexity, Google AI Overviews, and Gemini, plus your public listings and website. We don't ask you to buy software.",
  },
  {
    q: 'Can I cancel?',
    a: 'Found and Recommended have a 90-day first term, then month to month with 30 days’ notice. Market Leader has a 6-month first term. The Citation Sprint is a one-time $497. The audit itself is free with no commitment.',
  },
];

const SAMPLE_ROWS = [
  { n: 1, q: 'best HVAC near Cullman', chatgpt: 'No', perplexity: 'No', aio: 'No', gemini: 'No' },
  { n: 2, q: 'best HVAC in Cullman Alabama', chatgpt: 'No', perplexity: 'Yes', aio: 'AIO absent', gemini: 'No' },
  { n: 3, q: 'emergency HVAC near Cullman', chatgpt: 'No', perplexity: 'No', aio: 'No', gemini: 'No' },
  { n: 4, q: '24 hour HVAC Cullman AL', chatgpt: 'No', perplexity: 'No', aio: 'AIO absent', gemini: 'No' },
  { n: 5, q: 'HVAC near Hanceville', chatgpt: 'No', perplexity: 'No', aio: 'No', gemini: 'No' },
  { n: 6, q: 'recommended furnace repair in Cullman', chatgpt: 'No', perplexity: 'No', aio: 'No', gemini: 'No' },
  { n: 7, q: 'who should I call for no-heat in Cullman', chatgpt: 'No', perplexity: 'No', aio: 'AIO absent', gemini: 'No' },
  { n: 8, q: 'top rated HVAC in Cullman County Alabama', chatgpt: 'No', perplexity: 'Yes', aio: 'No', gemini: 'No' },
  { n: 9, q: 'after hours HVAC Cullman', chatgpt: 'No', perplexity: 'No', aio: 'No', gemini: 'No' },
  { n: 10, q: 'best HVAC near Hanceville Alabama', chatgpt: 'No', perplexity: 'No', aio: 'No', gemini: 'No' },
] as const;

function jsonLd() {
  const url = absoluteSiteUrl(PATH);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { '@type': 'WebSite', name: 'Front Porch Growth', url: absoluteSiteUrl('/') },
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: 'Are you the answer? free AI search audit',
        serviceType: 'AI search audit and visibility work for local home-service trades',
        description,
        url,
        areaServed: { '@type': 'State', name: 'Alabama' },
        provider: {
          '@type': 'Organization',
          name: 'Front Porch Growth',
          url: absoluteSiteUrl('/'),
          email: FPG_PUBLIC_EMAIL,
          logo: absoluteSiteUrl('/brand-logo.png'),
        },
        offers: [
          { '@type': 'Offer', name: 'Are you the answer? free audit', price: 0, priceCurrency: 'USD' },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: FAQS.map((faq) => ({ '@type': 'Question', name: faq.q, acceptedAnswer: { '@type': 'Answer', text: faq.a } })),
      },
    ],
  };
}

export default function AreYouTheAnswerPage() {
  return (
    <SuiteShell footerMeta="Cole Collins, Front Porch Growth, Hanceville, Alabama." showSisterSites={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <main className={[styles.main, local.page].join(" ")}>
        <section className={[styles.hero, local.hero].join(" ")} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>FREE AUDIT</span>
            <h1 id="hero-title">Are you the answer?</h1>
            <p className={styles.lede}>
              When a homeowner in Cullman, Hanceville, or Birmingham asks ChatGPT, Perplexity, Google, or Gemini for the best HVAC,
              plumber, or electrician nearby, somebody&apos;s name comes back. We check whether it&apos;s yours — free.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href="#audit">
                Get My Free Report
              </a>
              <Link className={styles.secondary} href="/pricing">
                See Services and Prices
              </Link>
            </div>
            <p className={styles.fine}>Free report, no card. We never promise results from AI search tools.</p>
          </div>

          <figure className={styles.sample} aria-label="Sample scorecard for a fictional demo shop">
            <figcaption className={styles.sampleTag}>SAMPLE · not a live result</figcaption>
            <h3>Porchlight Heating &amp; Air, Cullman, AL</h3>
            <p className={styles.sampleIntro}>
              Fictional demo shop. Every cell is illustrative. This is what the one-page scorecard looks like, not a real audit.
            </p>
            <div className={[styles.scorecardWrap, local.scroll].join(" ")} tabIndex={0} role="region" aria-label="Sample scorecard">
              <table className={styles.scorecard}>
                <caption className={styles.sampleIntro} style={{ captionSide: 'top', textAlign: 'left' }}>
                  Sample 10-query scorecard
                </caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Question</th>
                    <th scope="col">ChatGPT</th>
                    <th scope="col">Perplexity</th>
                    <th scope="col">Google AI Overviews</th>
                    <th scope="col">Gemini</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_ROWS.map((row) => (
                    <tr key={row.n}>
                      <td>{row.n}</td>
                      <td>{row.q}</td>
                      <td>{row.chatgpt}</td>
                      <td>{row.perplexity}</td>
                      <td>{row.aio}</td>
                      <td>{row.gemini}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={styles.sampleTally}>
              SAMPLE tally: 0 of 10 queries count (no question was named on two or more tools). That is a typical starting point for a
              shop that has never been set up for AI answers, and it is why the free audit is the first step, not a boast.
            </p>
          </figure>
        </section>

        <section className={styles.section} aria-labelledby="how-title">
          <span className={styles.eyebrow}>HOW IT WORKS</span>
          <h2 id="how-title">How the free audit works</h2>
          <ol className={[styles.steps, local.steps].join(" ")}>
            {STEPS.map((step) => (
              <li key={step.n}>
                <span className={styles.stepNum} aria-hidden="true">
                  {step.n}
                </span>
                <b>{step.title}</b>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="pricing" className={styles.section} aria-labelledby="pricing-title">
          <span className={styles.eyebrow}>PRICING</span>
          <h2 id="pricing-title">If you want us to do the work</h2>
          <p className={styles.sectionLede}>The audit stays free either way. The published plans and prices are on the AI search visibility page.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#audit">
              Get My Free Report
            </a>
            <Link className={styles.secondary} href="/pricing">
              See Services and Prices
            </Link>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="guarantee-title">
          <span className={styles.eyebrow}>THE GUARANTEES</span>
          <h2 id="guarantee-title">We guarantee the work and the schedule, not an AI answer.</h2>
          <blockquote className={styles.guarantee}>
            <p>{GUARANTEE}</p>
          </blockquote>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <span className={styles.eyebrow}>QUESTIONS</span>
          <h2 id="faq-title">Straight answers</h2>
          <div className={styles.faq}>
            {FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.closing} id="audit" aria-labelledby="closing-title">
          <h2 id="closing-title">Get your free “Are you the answer?” audit.</h2>
          <p>
            Email the shop name, town, and website to{' '}
            <a href={mailtoAudit}>{FPG_PUBLIC_EMAIL}</a>, or use the form below. We&apos;ll send the one-page report.
          </p>
          <div className={styles.closingForm}>
            <Suspense fallback={<p className={styles.formNote}>The form is loading.</p>}>
              <AnswerAuditForm source="/are-you-the-answer" />
            </Suspense>
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
