import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { AnswerAuditForm } from '@/components/visibility/AnswerAuditForm';
import styles from '@/components/visibility/visibility.module.css';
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
    title: 'If you want us to do the work, we go month to month.',
    body: 'If you aren’t named in the answer for at least 3 of those 10 queries within 60 days, your next month is free.',
  },
];

const GUARANTEE =
  "If your shop isn't named in the answer for at least 3 of 10 tracked local queries within 60 days, your next month is free. A query counts when at least two of these four — ChatGPT, Perplexity, Google AI Overviews, and Gemini — name your business in the answer. We lock the 10 queries with you at kickoff and score them on the same day each month. Paid ads and wrong-business matches don't count.";

const CATCH_5 =
  "If Ava doesn't catch at least 5 missed calls in your first 30 days, your next month is free. Spam, vendors, and wrong numbers don't count, and spam is credited.";

const FAQS = [
  {
    q: 'What do you actually guarantee?',
    a: "That we'll get your shop named in the answer for at least 3 of 10 locked local queries within 60 days, on at least two of the four tools above. If we don't, your next month is free. We don't guarantee booked jobs, revenue, or that you'll be the only name in the answer.",
  },
  {
    q: 'Is the audit really free?',
    a: 'Yes. You get the scorecard and the three fixes whether or not you hire us.',
  },
  {
    q: 'Do I have to buy the phone receptionist?',
    a: 'No. AI Answer Guarantee is $297/month on its own. You can add it to Core for $197/month, and it is already included in Elite.',
  },
  {
    q: 'Which businesses is this for?',
    a: 'Local trades in Alabama — HVAC, plumbing, electrical, septic, and similar shop work. We are not taking dental or medical offices on this offer.',
  },
  {
    q: 'What tools do you use?',
    a: "The same ones your customers use: ChatGPT, Perplexity, Google AI Overviews, and Gemini, plus your public listings and website. We don't ask you to buy software.",
  },
  {
    q: 'Can I cancel?',
    a: 'Yes. Month to month. No setup fee and no annual contract.',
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
        name: 'AI Answer Guarantee',
        serviceType: 'AI answer audit and citation work for local trades',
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
          { '@type': 'Offer', name: 'AI Answer Guarantee', price: 297, priceCurrency: 'USD', priceSpecification: { '@type': 'UnitPriceSpecification', price: 297, priceCurrency: 'USD', unitText: 'MONTH' } },
          { '@type': 'Offer', name: 'Executive Receptionist Core', price: 397, priceCurrency: 'USD', priceSpecification: { '@type': 'UnitPriceSpecification', price: 397, priceCurrency: 'USD', unitText: 'MONTH' } },
          { '@type': 'Offer', name: 'Core + Answer', price: 594, priceCurrency: 'USD', priceSpecification: { '@type': 'UnitPriceSpecification', price: 594, priceCurrency: 'USD', unitText: 'MONTH' } },
          { '@type': 'Offer', name: 'Executive Receptionist Elite', price: 789, priceCurrency: 'USD', priceSpecification: { '@type': 'UnitPriceSpecification', price: 789, priceCurrency: 'USD', unitText: 'MONTH' } },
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
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>FREE AUDIT</span>
            <h1 id="hero-title">Are you the answer?</h1>
            <p className={styles.lede}>
              When a homeowner in Cullman, Hanceville, or Birmingham asks ChatGPT, Perplexity, Google, or Gemini for the best HVAC,
              plumber, or electrician nearby, somebody&apos;s name comes back. We check whether it&apos;s yours — free.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href="#audit">
                Get your free “Are you the answer?” audit
              </a>
              <a className={styles.secondary} href="#pricing">
                See pricing
              </a>
            </div>
            <p className={styles.fine}>Free report, no card. We don&apos;t guarantee booked jobs or revenue.</p>
          </div>

          <figure className={styles.sample} aria-label="Sample scorecard for a fictional demo shop">
            <figcaption className={styles.sampleTag}>SAMPLE · not a live result</figcaption>
            <h3>Porchlight Heating &amp; Air, Cullman, AL</h3>
            <p className={styles.sampleIntro}>
              Fictional demo shop. Every cell is illustrative. This is what the one-page scorecard looks like, not a real audit.
            </p>
            <div className={styles.scorecardWrap}>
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
          <ol className={styles.steps}>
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
          <h2 id="pricing-title">Month to month. No setup fee.</h2>
          <p className={styles.sectionLede}>The audit stays free either way.</p>
          <div className={`${styles.tiers} ${styles.tiersFour}`}>
            <article className={styles.tier} aria-labelledby="tier-standalone">
              <h3 id="tier-standalone">AI Answer Guarantee</h3>
              <p className={styles.tierWho}>The monthly AI-answer work and the guarantee below. No receptionist.</p>
              <p className={styles.price}>
                <b>$297</b> <span>/ month</span>
              </p>
              <p className={styles.catchNote}>No setup fee, month to month.</p>
              <a className={styles.secondary} href="#audit">
                Request a free audit
              </a>
            </article>
            <article className={styles.tier} aria-labelledby="tier-core">
              <h3 id="tier-core">Executive Receptionist Core</h3>
              <p className={styles.tierWho}>Ava answers missed calls. Catch-5 applies to Ava.</p>
              <p className={styles.price}>
                <b>$397</b> <span>/ month</span>
              </p>
              <p className={styles.catchNote}>{CATCH_5}</p>
              <a className={styles.secondary} href="#audit">
                Request a free audit
              </a>
            </article>
            <article className={`${styles.tier} ${styles.tierFeatured}`} aria-labelledby="tier-bundle">
              <span className={styles.badge}>Core + Answer</span>
              <h3 id="tier-bundle">Core + Answer</h3>
              <p className={styles.tierWho}>Add AI Answer Guarantee to Core for $197 a month, $594 total.</p>
              <p className={styles.price}>
                <b>$594</b> <span>/ month</span>
              </p>
              <p className={styles.catchNote}>
                Catch-5 still applies to Ava. The AI Answer Guarantee still applies to the 10 queries.
              </p>
              <a className={styles.primary} href="#audit">
                Request a free audit
              </a>
            </article>
            <article className={styles.tier} aria-labelledby="tier-elite">
              <h3 id="tier-elite">Executive Receptionist Elite</h3>
              <p className={styles.tierWho}>Elite is $789 a month and includes AI Answer Guarantee. No extra charge.</p>
              <p className={styles.price}>
                <b>$789</b> <span>/ month</span>
              </p>
              <p className={styles.catchNote}>
                Catch-5 applies to Ava. The AI Answer Guarantee applies to the 10 queries. {CATCH_5}
              </p>
              <a className={styles.secondary} href="#audit">
                Request a free audit
              </a>
            </article>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="guarantee-title">
          <span className={styles.eyebrow}>THE GUARANTEE</span>
          <h2 id="guarantee-title">Named in the answer, or your next month is free.</h2>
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
