import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { GscActionPlan } from '@/components/fpg/GscActionPlan';
import { GscPlanInquiryForm } from '@/components/fpg/GscPlanInquiryForm';
import styles from '@/components/visibility/visibility.module.css';
import {
  GSC_PLAN_FAQS,
  GSC_PLAN_H1,
  GSC_PLAN_PAGE_DESCRIPTION,
  GSC_PLAN_PATH,
} from '@/lib/fpg/gsc-action-plan';
import { RETAINER_PRICE_LABEL } from '@/lib/fpg/retainer';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import { fpgMetadata } from '@/lib/fpg/seo';
import { absoluteSiteUrl } from '@/lib/site-url';

const PATH = GSC_PLAN_PATH;

export const metadata: Metadata = fpgMetadata(PATH);

function jsonLd() {
  const url = absoluteSiteUrl(PATH);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${url}#app`,
        name: 'Search Console action plan',
        url,
        description: GSC_PLAN_PAGE_DESCRIPTION,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any (web browser)',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: GSC_PLAN_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
  };
}

export default function SearchConsoleActionPlanPage() {
  return (
    <SuiteShell footerMeta="Cole Collins, Front Porch Growth, Hanceville, Alabama. Free tool. Files stay in the browser.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>FREE TOOL · BROWSER ONLY</span>
            <h1 id="hero-title">{GSC_PLAN_H1}</h1>
            <p className={styles.lede}>
              Upload your own Search Console Queries and Pages export, or paste the CSV. You get a prioritized monthly SEO and AI-search
              action plan. Nothing is uploaded or stored.
            </p>
            <p className={styles.fine}>
              This public tool never connects to Front Porch Growth’s Search Console account. Related pages:{' '}
              <Link href="/ai-visibility-retainer">AI Visibility Retainer</Link>,{' '}
              <Link href="/ai-tools-for-local-businesses">AI tools for local businesses</Link>,{' '}
              <Link href="/who-does-ai-cite">Who does AI cite?</Link>, and <Link href="/ai-search-for-saas">AI search for SaaS</Link>.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="tool-title">
          <span className={styles.eyebrow}>YOUR EXPORT</span>
          <h2 id="tool-title">Build the plan from your files.</h2>
          <GscActionPlan />
        </section>

        <section className={styles.section} aria-labelledby="howto-title">
          <span className={styles.eyebrow}>HOW IT WORKS</span>
          <h2 id="howto-title">Four lists, then a monthly order of work.</h2>
          <ol className={styles.steps}>
            <li>
              <b>Queries ranking 4–20 with high impressions.</b>
              <p>These searches already show your site. They are close enough to page one to work this month.</p>
            </li>
            <li>
              <b>Pages with low click-through for their position.</b>
              <p>If a page ranks but few people click, the title and description are the first fix.</p>
            </li>
            <li>
              <b>Question-style queries for AI search.</b>
              <p>How, what, why, and similar queries need a page that answers in the first sentence.</p>
            </li>
            <li>
              <b>Suggested content.</b>
              <p>Each suggestion ties back to a query or page in your export. Download the Markdown or CSV plan.</p>
            </li>
          </ol>
        </section>

        <section className={styles.section} id="done-for-you" aria-labelledby="dfy-title">
          <span className={styles.eyebrow}>OPTIONAL</span>
          <h2 id="dfy-title">Monthly done-for-you plan</h2>
          <p>
            If you want Front Porch Growth to run this work each month, the related monthly package already on this site is the{' '}
            <Link href="/ai-visibility-retainer">AI Visibility Retainer</Link> at {RETAINER_PRICE_LABEL}. We confirm the price before anything is billed. That retainer tests
            50 questions on ChatGPT and Google AI answers, reports who gets cited, and compares progress. Existing prices are unchanged.
            You will not be charged on this page.
          </p>
          <p>
            <a className={styles.primary} href="#contact">
              Ask about the monthly plan
            </a>
          </p>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <span className={styles.eyebrow}>QUESTIONS</span>
          <h2 id="faq-title">Straight answers</h2>
          <div className={styles.faq}>
            {GSC_PLAN_FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.closing} id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Ask about the monthly plan</h2>
          <p>
            Tell us the business and the site. Cole replies by email. Nothing is billed here. You can also read the{' '}
            <Link href="/ai-visibility-retainer">AI Visibility Retainer</Link> or write {FPG_PUBLIC_EMAIL}.
          </p>
          <div className={styles.closingForm}>
            <GscPlanInquiryForm />
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
