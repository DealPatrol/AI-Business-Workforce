import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { BookCallForm } from '@/components/saas/BookCallForm';
import { SampleReport } from '@/components/saas/SampleReport';
import styles from '@/components/visibility/visibility.module.css';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import {
  SAAS_FAQS,
  SAAS_FIXES_SHIPPED,
  SAAS_MONTHLY_NAME,
  SAAS_MONTHLY_PRICE,
  SAAS_MONTHLY_PRICE_LABEL,
  SAAS_PATH,
  SAAS_REPORT_NAME,
  SAAS_REPORT_PRICE,
  SAAS_REPORT_PRICE_LABEL,
} from '@/lib/saas/offer';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { absoluteSiteUrl } from '@/lib/site-url';

const PATH = SAAS_PATH;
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
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'Front Porch Growth AI search visibility for software and SaaS' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-default.png'] },
};

const STEPS = [
  {
    n: '1',
    title: 'Run the free sample, or book a call.',
    body: 'The sample scores public files on your site. The full report and the monthly plan start after a call. Nothing on this page is a checkout.',
  },
  {
    n: '2',
    title: 'We read the site the way a crawler can.',
    body: 'Homepage, robots.txt, sitemap, llms.txt, schema, pricing, and comparison pages. We do not ask ChatGPT to name you and then pretend that was a measurement.',
  },
  {
    n: '3',
    title: 'The report is a fix list. The monthly plan ships the fixes.',
    body: 'Schema, llms.txt, comparison and alternatives pages, FAQ content, internal links, metadata, and the sitemap.',
  },
  {
    n: '4',
    title: 'Pull requests, not a surprise deploy.',
    body: 'On the monthly plan the changes arrive as GitHub pull requests. You review and merge. We do not push to your default branch.',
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
        '@id': `${url}#service`,
        name: 'AI Search Visibility for Software & SaaS',
        serviceType: 'SEO and AI search visibility for software and SaaS companies',
        description,
        url,
        provider: {
          '@type': 'Organization',
          name: 'Front Porch Growth',
          url: absoluteSiteUrl('/'),
          email: FPG_PUBLIC_EMAIL,
          logo: absoluteSiteUrl('/brand-logo.png'),
        },
        offers: [
          {
            '@type': 'Offer',
            name: 'Free on-site sample report',
            price: 0,
            priceCurrency: 'USD',
            description: 'Automated on-site checks. Does not query ChatGPT. No card.',
          },
          {
            '@type': 'Offer',
            name: SAAS_REPORT_NAME,
            price: SAAS_REPORT_PRICE,
            priceCurrency: 'USD',
            description: 'One-time price, confirmed before you pay. You will not be charged on this page. Book a call to request the written report.',
          },
          {
            '@type': 'Offer',
            name: SAAS_MONTHLY_NAME,
            price: SAAS_MONTHLY_PRICE,
            priceCurrency: 'USD',
            description:
              'Monthly price, confirmed before you pay. SEO and AEO fixes ship as GitHub pull requests. You will not be charged on this page.',
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price: SAAS_MONTHLY_PRICE,
              priceCurrency: 'USD',
              unitText: 'MONTH',
            },
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: SAAS_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
  };
}

export default function AiSearchForSaasPage() {
  return (
    <SuiteShell footerMeta="Cole Collins, Front Porch Growth, Hanceville, Alabama. This offer is for software and SaaS companies.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>SOFTWARE &amp; SAAS</span>
            <h1 id="hero-title">AI Search Visibility for Software &amp; SaaS</h1>
            <p className={styles.lede}>
              Buyers ask ChatGPT, Perplexity, Claude, and Google AI Overviews which tool to use. The answer names a few products and links
              to a few pages. Most SaaS sites are not in that list, because the files and pages those systems can cite are missing.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/#gap-report">
                Get My Free Report
              </Link>
              <Link className={styles.secondary} href="/pricing">
                See Services and Prices
              </Link>
            </div>
            <p className={styles.fine}><a href="#sample" style={{ textDecoration: "underline" }}> Run the free sample report </a> {' · '} <a href="#book" style={{ textDecoration: "underline" }}> Book a call / request the full report </a></p>
            <p className={styles.fine}>
              Pricing: {SAAS_REPORT_PRICE_LABEL} one-time report, or {SAAS_MONTHLY_PRICE_LABEL}. You will not be charged on this page. We do not
              promise a citation.
            </p>
          </div>
          <div className={styles.demo}>
            <p className={styles.demoTag}>What the sample reads</p>
            <div className={styles.demoHead}>
              <b>On-site signals only</b>
              <span>Not a ChatGPT answer, and not a client result.</span>
            </div>
            <ul className={styles.demoList}>
              <li>
                Homepage <span>title, H1, schema</span>
              </li>
              <li>
                /llms.txt <span>present or not</span>
              </li>
              <li>
                /robots.txt <span>four AI crawlers</span>
              </li>
              <li>
                /sitemap.xml <span>present or not</span>
              </li>
              <li>
                Links <span>pricing, alternatives</span>
              </li>
            </ul>
            <p className={styles.demoNote}>The score says what was on the site. It does not say an assistant recommended the product.</p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="problem-title">
          <span className={styles.eyebrow}>THE PROBLEM</span>
          <h2 id="problem-title">The buyer never opens your homepage first.</h2>
          <div className={styles.storyCols}>
            <p>
              Someone asks which tool to use, or how one product compares with another. ChatGPT, Perplexity, Claude, and Google AI
              Overviews answer from pages they were allowed to read: a pricing page, a comparison, an FAQ, a clear description of the
              company and the product. If robots.txt blocks the crawler, if there is no llms.txt, and if the homepage has no
              Organization, SoftwareApplication, Product, or FAQ structured data, there is very little to quote.
            </p>
            <p>
              That is a gap in the site, not a mystery ranking. Front Porch Growth is Cole Collins in Hanceville, Alabama. This offer is
              for software and SaaS companies. Local shops still use the{' '}
              <Link href="/ai-search-visibility">AI Search Visibility</Link> plans and the free{' '}
              <Link href="/are-you-the-answer">Are you the answer?</Link> audit. We are not moving those prices. Local shops can
              also browse the <Link href="/ai-tools-for-local-businesses">AI tools for local service businesses</Link> directory
              and the <Link href="/who-does-ai-cite">Who does AI cite?</Link> checker. A simpler fixed monthly package is the{' '}
              <Link href="/ai-visibility-retainer">AI Visibility Retainer</Link>. A free browser tool for a Search Console export is the{' '}
              <Link href="/search-console-action-plan">Search Console action plan</Link>.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="ships-title">
          <span className={styles.eyebrow}>WHAT SHIPS</span>
          <h2 id="ships-title">The same fixes, either as a report or as pull requests.</h2>
          <p className={styles.sectionLede}>
            The one-time report tells you what to change. The monthly plan opens the changes in your repo.
          </p>
          <div className={styles.cards}>
            {SAAS_FIXES_SHIPPED.map((item) => (
              <article className={styles.card} key={item}>
                <h3>{item}</h3>
                <p>Included in the written report and, on the monthly plan, shipped as a pull request you review.</p>
              </article>
            ))}
          </div>
        </section>

        <section id="pricing" className={styles.section} aria-labelledby="pricing-title">
          <span className={styles.eyebrow}>PRICING</span>
          <h2 id="pricing-title">Two ways to start. Contact us to get going.</h2>
          <p className={styles.sectionLede}>
            You will not be charged on this page. We confirm the work with you before anything is billed.
          </p>
          <div className={`${styles.tiers} ${styles.tiersFour}`}>
            <article className={styles.tier} aria-labelledby="tier-report">
              <h3 id="tier-report">{SAAS_REPORT_NAME}</h3>
              <p className={styles.tierWho}>A one-time written review of the public site and a prioritized fix list.</p>
              <p className={styles.price}>
                <b>{SAAS_REPORT_PRICE_LABEL}</b> <span>once</span>
              </p>
              <ul className={styles.features}>
                <li>On-site signals: schema, llms.txt, robots, metadata, sitemap</li>
                <li>Whether pricing and comparison pages are linked</li>
                <li>A fix list you can hand to your own team</li>
                <li>You keep it whether or not you hire the monthly plan</li>
              </ul>
              <a className={styles.secondary} href="#book">
                Request the full report
              </a>
            </article>
            <article className={`${styles.tier} ${styles.tierFeatured}`} aria-labelledby="tier-monthly">
              <span className={styles.badge}>Monthly</span>
              <h3 id="tier-monthly">{SAAS_MONTHLY_NAME}</h3>
              <p className={styles.tierWho}>
                SEO and AEO fixes ship as pull requests to your GitHub repo, on a daily cadence, while the plan is active.
              </p>
              <p className={styles.price}>
                <b>$2,000</b> <span>/ month</span>
              </p>
              <ul className={styles.features}>
                {SAAS_FIXES_SHIPPED.map((item) => (
                  <li key={item}>{item}</li>
                ))}
                <li>You review and merge. We do not push to the default branch.</li>
              </ul>
              <a className={styles.primary} href="#book">
                Book a call
              </a>
            </article>
          </div>
          <p className={styles.fine}>
            The free sample below is a smaller automated check, not the {SAAS_REPORT_PRICE_LABEL} report. {SAAS_MONTHLY_PRICE_LABEL} is the monthly price.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="how-title">
          <span className={styles.eyebrow}>HOW IT WORKS</span>
          <h2 id="how-title">A call first. Then a report, or pull requests.</h2>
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

        <section className={styles.honest} aria-labelledby="honest-title">
          <div>
            <span className={styles.eyebrowLight}>PLAIN LIMITS</span>
            <h2 id="honest-title">What this page will not claim.</h2>
            <p>
              We do not have a published client list for this offer, and we will not invent one. A high sample score is not a citation.
              A low score is not a verdict from ChatGPT.
            </p>
          </div>
          <ul className={styles.wont}>
            <li>
              <b>No assistant query in the sample.</b> It fetches your pages. It does not ask ChatGPT, Perplexity, Claude, or Google AI
              Overviews about you.
            </li>
            <li>
              <b>No citation guarantee.</b> The work makes citable pages easier to find. It does not promise you will be named.
            </li>
            <li>
              <b>No charge from this page.</b> {SAAS_REPORT_PRICE_LABEL} and {SAAS_MONTHLY_PRICE_LABEL} are confirmed with you before anything is billed.
            </li>
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <span className={styles.eyebrow}>QUESTIONS</span>
          <h2 id="faq-title">Straight answers</h2>
          <div className={styles.faq}>
            {SAAS_FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.graderSection} id="sample" aria-labelledby="sample-title">
          <div className={styles.graderIntro}>
            <span className={styles.eyebrow}>FREE SAMPLE</span>
            <h2 id="sample-title">Sample report for your SaaS URL</h2>
            <p>
              Enter the marketing site and an email. We read the homepage, /robots.txt, /sitemap.xml, and /llms.txt, then score llms.txt,
              crawler access for GPTBot, PerplexityBot, ClaudeBot, and Google-Extended, Organization / SoftwareApplication / Product / FAQ
              JSON-LD, title, meta description, H1, sitemap, pricing and comparison links, Open Graph, and canonical.
            </p>
            <p>You see the score and the fix list on this page. It checks on-site signals. It does not query ChatGPT.</p>
          </div>
          <SampleReport />
        </section>

        <section className={styles.closing} id="book" aria-labelledby="book-title">
          <h2 id="book-title">Book a call / request the full report</h2>
          <p>
            Tell us the company and the site. Cole replies by email. The {SAAS_REPORT_PRICE_LABEL} report and the {SAAS_MONTHLY_PRICE_LABEL}{' '}
            plan are not charged here. You can also write {FPG_PUBLIC_EMAIL} directly.
          </p>
          <div className={styles.closingForm}>
            <BookCallForm />
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
