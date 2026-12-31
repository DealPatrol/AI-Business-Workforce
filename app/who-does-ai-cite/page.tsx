import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CitationChecker } from '@/components/citations/CitationChecker';
import { SuiteShell } from '@/components/suite/SuiteShell';
import styles from '@/components/visibility/visibility.module.css';
import { CITATION_DISCLAIMER, CITATION_H1, CITATION_PAGE_DESCRIPTION, CITATION_PAGE_TITLE, CITATION_PATH } from '@/lib/citations/offer';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import { fpgMetadata } from '@/lib/fpg/seo';
import { absoluteSiteUrl } from '@/lib/site-url';

const PATH = CITATION_PATH;
const seo = fpgMetadata(PATH);
const title = CITATION_PAGE_TITLE;
const description = CITATION_PAGE_DESCRIPTION;

export const metadata: Metadata = seo;

const STEPS = [
  {
    n: '1',
    title: 'You name the shop, the trade, and the town.',
    body: 'A website helps. We read it for links to directory profiles. Without one, those link checks are skipped and labeled that way.',
  },
  {
    n: '2',
    title: 'We read the public pages a server can fetch with no key.',
    body: 'That is your site, BBB’s public search, and a chamber homepage when we already have that town’s real address. We do not guess a chamber domain.',
  },
  {
    n: '3',
    title: 'Everything else stays a suggestion.',
    body: 'Google Business Profile, Yelp, Angi, HomeAdvisor, Thumbtack, Nextdoor, Facebook, local news, and trade associations stay unknown unless a page we actually read shows the business.',
  },
  {
    n: '4',
    title: 'You copy a draft. We do not send it.',
    body: 'Each missing or unconfirmed source gets a short request you or the Front Porch Growth team can paste. No email automation and no form submission.',
  },
];

const FAQS = [
  {
    q: 'Does this ask ChatGPT, Perplexity, or Google AI who they cite?',
    a: 'No. This check does not query ChatGPT, Perplexity, or Google AI. It reads public web pages. A row marked suggested was not looked up in an answer engine.',
  },
  {
    q: 'What is the difference between checked and suggested?',
    a: 'Checked means this run read a public page and used what was on it. Suggested means we listed the kind of site answer engines often cite, with a link you can open, and we did not confirm the listing.',
  },
  {
    q: 'Why are so many rows unknown?',
    a: 'Yelp, Angi, HomeAdvisor, Google, Facebook, and Nextdoor do not give this server a reliable public result. Marking them “no” would be a guess. Unknown is the honest label.',
  },
  {
    q: 'Will you email the directories for me?',
    a: 'No. The drafts stay on the page until you copy them. The form emails Cole the request, using the same mail the Gap Report form uses. It does not contact the directories.',
  },
  {
    q: 'Is there a charge on this page?',
    a: 'No. The checker is free. Done-for-you citation work lives with AI Search Visibility, and those published prices are unchanged. Any add-on mentioned from this list is not charged until we confirm it with you. You will not be charged on this page.',
  },
];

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
        name: 'Who does AI cite?',
        serviceType: 'Free citation and backlink prospect list for local trades',
        description,
        url,
        provider: {
          '@type': 'Organization',
          name: 'Front Porch Growth',
          url: absoluteSiteUrl('/'),
          email: FPG_PUBLIC_EMAIL,
        },
        offers: {
          '@type': 'Offer',
          name: 'Free citation list',
          price: 0,
          priceCurrency: 'USD',
          description: 'Public-page check and copy-only outreach drafts. Does not query ChatGPT. No card.',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
  };
}

export default function WhoDoesAiCitePage() {
  return (
    <SuiteShell footerMeta="Cole Collins, Front Porch Growth, Hanceville, Alabama. This checker does not query ChatGPT, Perplexity, or Google AI.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>FREE CHECK</span>
            <h1 id="hero-title">{CITATION_H1}</h1>
            <p className={styles.lede}>
              Answer engines name a shop, then point at the pages they used: directories, the chamber, a local “best of” list, a trade
              association. This page builds that list for one business. It tells you what we actually read, and what we are only suggesting.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/#gap-report">
                Get My Free Report
              </Link>
              <Link className={styles.secondary} href="/pricing">
                See Services and Prices
              </Link>
            </div>
            <p className={styles.fine}><a href="#checker" style={{ textDecoration: "underline" }}> Build the free list </a> {' · '} <a href="#what-we-check" style={{ textDecoration: "underline" }}> What gets checked </a></p>
            <p className={styles.fine}>{CITATION_DISCLAIMER}</p>
          </div>
          <div className={styles.demo}>
            <p className={styles.demoTag}>What a row means</p>
            <div className={styles.demoHead}>
              <b>Checked or suggested</b>
              <span>Not a ChatGPT answer.</span>
            </div>
            <ul className={styles.demoList}>
              <li>
                Yes <span>the name was on a page we read</span>
              </li>
              <li>
                No <span>a readable page did not show the name</span>
              </li>
              <li>
                Unknown <span>we could not confirm it</span>
              </li>
              <li>
                Draft <span>copy only, nothing is sent</span>
              </li>
            </ul>
            <p className={styles.demoNote}>This check does not query ChatGPT, Perplexity, or Google AI.</p>
          </div>
        </section>

        <section className={styles.section} id="what-we-check" aria-labelledby="check-title">
          <span className={styles.eyebrow}>WHAT WE CHECK</span>
          <h2 id="check-title">Read pages, or say we didn’t.</h2>
          <div className={styles.storyCols}>
            <div>
              <h3>Checked on this run</h3>
              <p>
                Your website, when you enter one: we look for links to a directory profile, not a passing mention of the word “Yelp.” BBB’s
                public search for the business name near the town, when that page returns real results. A chamber homepage, only for a town
                whose public address we have already opened. Cullman is one of those. The member directory is a different page. If we cannot
                read it, membership stays unknown.
              </p>
            </div>
            <div>
              <h3>Suggested, not confirmed</h3>
              <p>
                Google Business Profile, Yelp, Angi, HomeAdvisor, Thumbtack, Nextdoor, and Facebook. Local news and “best of” lists. Niche
                trade sites such as ACCA or ENERGY STAR for HVAC. We link the public page or a search you can open. We do not mark those
                “no,” because a blocked page is not proof the business is missing.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="how-title">
          <span className={styles.eyebrow}>HOW IT WORKS</span>
          <h2 id="how-title">Four steps, and the drafts stay drafts.</h2>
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

        <section className={styles.section} id="checker" aria-labelledby="checker-title">
          <span className={styles.eyebrow}>THE LIST</span>
          <h2 id="checker-title">Build the list for one shop.</h2>
          <p className={styles.sectionLede}>
            Try a real Cullman HVAC shop:{' '}
            <Link href="/who-does-ai-cite?business=Cullman%20Heating%20%26%20Air&website=https%3A%2F%2Fwww.cullmanheatingandair.com%2F&trade=HVAC&town=Cullman%2C%20AL">
              Cullman Heating &amp; Air
            </Link>
            . Change the name if that is not you. {CITATION_DISCLAIMER}
          </p>
          <Suspense fallback={<p className={styles.formNote}>The form is loading.</p>}>
            <CitationChecker />
          </Suspense>
        </section>

        <section className={styles.section} aria-labelledby="addon-title">
          <span className={styles.eyebrow}>IF YOU WANT THE WORK DONE</span>
          <h2 id="addon-title">This page does not sell the outreach.</h2>
          <p>
            This list is free to use. If you want Front Porch Growth to turn it into the actual citation work, that sits with{' '}
            <Link href="/ai-search-visibility">AI Search Visibility</Link>. Those published prices are unchanged. Any add-on we describe from
            this list is not charged until we confirm it with you. You will not be charged on this page. For a broader list of
            receptionist, review, booking, invoicing, and CRM tools, see the{' '}
            <Link href="/ai-tools-for-local-businesses">AI tools for local service businesses</Link> directory. Software companies
            can use <Link href="/ai-search-for-saas">AI Search Visibility for Software and SaaS</Link>. A fixed monthly package
            that tests 50 questions on ChatGPT and Google AI answers is the{' '}
            <Link href="/ai-visibility-retainer">AI Visibility Retainer</Link>. If you already export Search Console, the free{' '}
            <Link href="/search-console-action-plan">Search Console action plan</Link> stays in your browser.
          </p>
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
      </main>
    </SuiteShell>
  );
}
