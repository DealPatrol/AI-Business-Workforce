import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { RetainerInquiryForm } from '@/components/fpg/RetainerInquiryForm';
import styles from '@/components/visibility/visibility.module.css';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import {
  RETAINER_FAQS,
  RETAINER_GUARANTEE_BODY,
  RETAINER_GUARANTEE_HEADING,
  RETAINER_INCLUDED,
  RETAINER_MINIMUM_LABEL,
  RETAINER_NAME,
  RETAINER_PAGE_DESCRIPTION,
  RETAINER_PAGE_TITLE,
  RETAINER_PATH,
  RETAINER_PRICE,
  RETAINER_PRICE_LABEL,
  RETAINER_REDDIT_BODY,
  RETAINER_REDDIT_HEADING,
} from '@/lib/fpg/retainer';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { absoluteSiteUrl } from '@/lib/site-url';

const PATH = RETAINER_PATH;
const seo = pageSeo(PATH);
const title = renderedTitle(seo);
const description = seo.description;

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
    images: [{ url: '/og-ai-visibility.png', width: 1200, height: 630, alt: 'Front Porch Growth AI visibility retainer' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-ai-visibility.png'] },
};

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
        name: RETAINER_NAME,
        serviceType: 'Monthly AI visibility testing, citation reporting, and directory fixes',
        description,
        url,
        provider: {
          '@type': 'Organization',
          name: 'Front Porch Growth',
          url: absoluteSiteUrl('/'),
          email: FPG_PUBLIC_EMAIL,
          logo: absoluteSiteUrl('/brand-logo.png'),
        },
        offers: {
          '@type': 'Offer',
          name: RETAINER_NAME,
          price: RETAINER_PRICE,
          priceCurrency: 'USD',
          description: `Monthly price, confirmed before you pay. ${RETAINER_MINIMUM_LABEL} to be confirmed before any invoice. You will not be charged on this page.`,
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: RETAINER_PRICE,
            priceCurrency: 'USD',
            unitText: 'MONTH',
          },
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${url}#included`,
        name: 'Included each month',
        itemListElement: RETAINER_INCLUDED.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.title,
          description: item.body,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: RETAINER_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
  };
}

export default function AiVisibilityRetainerPage() {
  return (
    <SuiteShell footerMeta="Cole Collins, Front Porch Growth, Hanceville, Alabama. We confirm the price with you before anything is billed. You will not be charged on this page.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>FIXED MONTHLY PACKAGE</span>
            <h1 id="hero-title">{RETAINER_NAME}</h1>
            <p className={styles.lede}>
              One fixed monthly retainer for AI visibility work. Each month we test 50 questions on ChatGPT and Google AI answers, report
              who gets cited, fix citations and directories, and compare progress with the prior month.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/#gap-report">
                Get My Free Report
              </Link>
              <Link className={styles.secondary} href="/pricing">
                See Services and Prices
              </Link>
            </div>
            <p className={styles.fine}><a href="#contact" style={{ textDecoration: "underline" }}> Ask about the retainer </a>{' · '} <Link href="/ai-search-visibility#gap-report" style={{ textDecoration: "underline" }}>Learn about AI Search Visibility</Link></p>
            <p className={styles.fine}>
              Price: {RETAINER_PRICE_LABEL}. {RETAINER_MINIMUM_LABEL}, to be confirmed before any invoice. You will not be charged on this page. We do not
              promise a citation.
            </p>
          </div>
          <div className={styles.demo}>
            <p className={styles.demoTag}>The monthly package</p>
            <div className={styles.demoHead}>
              <b>{RETAINER_PRICE_LABEL}</b>
              <span>Confirmed before you pay. {RETAINER_MINIMUM_LABEL}.</span>
            </div>
            <ul className={styles.demoList}>
              <li>
                50 questions <span>ChatGPT and Google AI</span>
              </li>
              <li>
                Citation report <span>who gets named</span>
              </li>
              <li>
                Fixes <span>citations and directories</span>
              </li>
              <li>
                Comparison <span>this month vs last</span>
              </li>
            </ul>
            <p className={styles.demoNote}>This page does not take payment. Ask us, and we confirm scope before any invoice.</p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="fit-title">
          <span className={styles.eyebrow}>HOW THIS FITS</span>
          <h2 id="fit-title">A simpler monthly package, next to the offers already on this site.</h2>
          <div className={styles.storyCols}>
            <p>
              Local shops that want the full done-for-you program still use{' '}
              <Link href="/ai-search-visibility">AI Search Visibility</Link>. Those published prices are unchanged: free Gap Report, $497
              Citation Sprint, and plans from $1,997/mo. Software companies still use{' '}
              <Link href="/ai-search-for-saas">AI Search Visibility for Software and SaaS</Link>: a $1,000 report, or $2,000/mo AI Search
              Engineering shipped as GitHub pull requests.
            </p>
            <p>
              The free <Link href="/who-does-ai-cite">Who does AI cite?</Link> checker lists directories and local sources. It reads public
              pages and does not query ChatGPT, Perplexity, or Google AI. This retainer is the paid monthly test of 50 questions on ChatGPT
              and Google AI answers. Start with the free <Link href="/ai-search-visibility#gap-report">Gap Report</Link> if you want a
              smaller first look. If you already have a Search Console export, the free{' '}
              <Link href="/search-console-action-plan">Search Console action plan</Link> turns Queries and Pages CSV into a monthly to-do
              list in your browser.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="included-title">
          <span className={styles.eyebrow}>EACH MONTH</span>
          <h2 id="included-title">What the retainer includes.</h2>
          <p className={styles.sectionLede}>Four pieces of work, every month the retainer is active.</p>
          <div className={styles.cards}>
            {RETAINER_INCLUDED.map((item) => (
              <article className={styles.card} key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="pricing" className={styles.section} aria-labelledby="pricing-title">
          <span className={styles.eyebrow}>PRICING</span>
          <h2 id="pricing-title">One monthly retainer. Contact us to get started.</h2>
          <p className={styles.sectionLede}>
            You will not be charged on this page. We confirm the work with you before anything is billed.
          </p>
          <div className={styles.tiers}>
            <article className={`${styles.tier} ${styles.tierFeatured}`} aria-labelledby="tier-retainer">
              <span className={styles.badge}>Monthly</span>
              <h3 id="tier-retainer">{RETAINER_NAME}</h3>
              <p className={styles.tierWho}>A fixed monthly package for the 50-question test, citation report, fixes, and comparison.</p>
              <p className={styles.price}>
                <b>$2,000</b> <span>/ month</span>
              </p>
              <ul className={styles.features}>
                {RETAINER_INCLUDED.map((item) => (
                  <li key={item.title}>{item.title}</li>
                ))}
                <li>{RETAINER_MINIMUM_LABEL}, to be confirmed before any invoice</li>
              </ul>
              <a className={styles.primary} href="#contact">
                Ask about the retainer
              </a>
            </article>
          </div>
          <p className={styles.fine}>
            {RETAINER_PRICE_LABEL} is the same monthly price as the $2,000/mo AI-search offer for software companies. That SaaS plan is a different
            offer. Local AI Search Visibility plans from $1,997/mo are unchanged.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="guarantee-title">
          <span className={styles.eyebrow}>MONTH ONE</span>
          <h2 id="guarantee-title">{RETAINER_GUARANTEE_HEADING}</h2>
          <p>{RETAINER_GUARANTEE_BODY}</p>
        </section>

        <section className={styles.section} aria-labelledby="reddit-title">
          <span className={styles.eyebrow}>OPTIONAL TIER</span>
          <h2 id="reddit-title">{RETAINER_REDDIT_HEADING}</h2>
          <p>{RETAINER_REDDIT_BODY}</p>
          <p>
            You can also try the free <Link href="/free-tools/reddit-citation-planner">Reddit citation planner</Link> in your browser. It
            drafts a reply. It does not post it.
          </p>
        </section>

        <section className={styles.honest} aria-labelledby="honest-title">
          <div>
            <span className={styles.eyebrowLight}>PLAIN LIMITS</span>
            <h2 id="honest-title">What this page will not claim.</h2>
            <p>We will not invent a client list, a citation count, or a refund promise that the owner has not approved.</p>
          </div>
          <ul className={styles.wont}>
            <li>
              <b>No citation guarantee.</b> The monthly test shows who was named. It does not promise you will be named.
            </li>
            <li>
              <b>No binding month-one promise.</b> Ask us about the month-one guarantee. Terms are subject to agreement.
            </li>
            <li>
              <b>No charge from this page.</b> {RETAINER_PRICE_LABEL} is confirmed with you before anything is billed. The {RETAINER_MINIMUM_LABEL} is confirmed on a call before any invoice.
            </li>
            <li>
              <b>Nothing posted without approval.</b> Reddit drafts stay drafts until you approve them.
            </li>
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <span className={styles.eyebrow}>QUESTIONS</span>
          <h2 id="faq-title">Straight answers</h2>
          <div className={styles.faq}>
            {RETAINER_FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.closing} id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Ask about the retainer</h2>
          <p>
            Tell us the business and the site. Cole replies by email. {RETAINER_PRICE_LABEL} is not charged here. You can also request the
            free <Link href="/ai-search-visibility#gap-report">Gap Report</Link> or write {FPG_PUBLIC_EMAIL} directly.
          </p>
          <div className={styles.closingForm}>
            <RetainerInquiryForm />
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
