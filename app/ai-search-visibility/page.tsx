import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import styles from '@/components/visibility/visibility.module.css';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { absoluteSiteUrl } from '@/lib/site-url';
import { FPG_AEO_PAGES } from '@/lib/fpg/aeo-pages';
import { GapReportForm } from '@/components/visibility/GapReportForm';
import {
  CITATION_SPRINT_PAYMENT_URL,
  FOUND_PAYMENT_URL,
  GUARANTEE_BODY,
  GUARANTEE_FAQ,
  GUARANTEE_HEADLINE,
  GUARANTEE_LINE_FOUND,
  GUARANTEE_LINE_MARKET_LEADER,
  GUARANTEE_LINE_RECOMMENDED,
  paidThankYouMessage,
  PWN_BODY,
  RECOMMENDED_PAYMENT_URL,
  SETUP_WAIVERS,
  SPRINT_CREDIT_LINE,
} from '@/lib/fpg/aeo-offer';

const PATH = '/ai-search-visibility';
const seo = pageSeo(PATH);
const title = renderedTitle(seo);
const description = seo.description;
const CONTACT = 'hello@frontporchgrowth.com';
const mailto = (subject: string, body?: string) =>
  `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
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
    images: [{ url: '/og-ai-visibility.png', width: 1200, height: 630, alt: 'Front Porch Growth AI search visibility for HVAC, plumbing, electrical and roofing shops' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-ai-visibility.png'] },
};

const STEPS = [
  { n: '1', title: 'Free Gap Report', body: 'We ask AI the questions your customers ask in your town, then compare you with the shop it names: Google profile, reviews, listings, and pages. You get the 5 biggest gaps on one page.' },
  { n: '2', title: 'Pick your 10 money questions', body: 'Together we write down the questions that bring you jobs, like “who’s the best HVAC company in Gadsden?” or “emergency plumber Rainbow City”, and measure your starting point.' },
  { n: '3', title: 'We fix what AI reads', body: 'Google Business Profile, directory listings, review flow, local community answers, and answer-first pages with schema. Nothing goes live without your OK.' },
  { n: '4', title: 'We re-check and show the log', body: 'Every question, AI tool, date and answer is logged with a screenshot, so you can rerun any of it yourself.' },
];

const INCLUDED = [
  { title: 'Google Business Profile', body: 'Categories, services with price ranges, service area, after-hours, Q&A and weekly posts, because AI answers lean on map listings first.' },
  { title: 'Directories and citations', body: 'BBB, Yelp, Angi, HomeAdvisor, Nextdoor, Apple Maps, Bing Places, your chamber and home builders association, and manufacturer dealer locators, with the same name, address and phone everywhere.' },
  { title: 'Reviews and review velocity', body: 'A request link and text script for every finished job, a monthly review target, and replies to every review. We never write, buy or filter reviews.' },
  { title: 'Reddit, Facebook groups and Nextdoor', body: 'We find the local “who do you recommend?” threads and draft helpful answers you post as yourself, following each group’s rules.' },
  { title: 'Answer-first pages and schema', body: 'Cost, emergency, town and FAQ pages that open with a short answer AI can quote, plus the right structured data: HVACBusiness, Plumber, Dentist, LegalService, MedicalBusiness and more.' },
  { title: 'One answer, six places', body: 'Every answer page also becomes an FAQ, a Google post, a short video script, a LinkedIn post and a helpful community answer you post as yourself, so AI finds the same answer everywhere it looks.' },
  { title: 'Entity and sameAs', body: 'One consistent identity across your site, Google profile, directories, LinkedIn, YouTube and Wikidata where you qualify, tied together with structured data so AI knows exactly who you are.' },
  { title: 'Weekly AI visibility tracking', body: 'Your questions run every week, with hand checks on ChatGPT, Google AI Overviews, Perplexity and Gemini. You see how often you are named, next to the competitors named instead.' },
];

type Tier = {
  name: string;
  price: string;
  unit: string;
  who: string;
  limits: string[];
  features: string[];
  setup?: string;
  guarantee?: string;
  cta: { label: string; href: string };
  featured?: boolean;
};

const TIERS: Tier[] = [
  {
    name: 'Citation Sprint',
    price: '497',
    unit: 'one time',
    who: 'A paid first step, delivered in 10 business days.',
    limits: ['25 customer questions × 4 AI tools, 2 runs each', '1 answer-first page for your biggest gap'],
    features: ['Baseline report with the full log', 'Schema on your homepage and 1 service page', 'Google Business Profile and listings fix list', '30-minute walkthrough'],
    guarantee: SPRINT_CREDIT_LINE,
    cta: { label: 'Pay $497 for the Sprint', href: CITATION_SPRINT_PAYMENT_URL },
  },
  {
    name: 'Found',
    price: '1,997',
    unit: '/mo',
    who: 'One location, one metro plus nearby towns.',
    limits: ['60 questions incl. 10 money questions, checked every week', '4 answer-first pages a month, each turned into an FAQ, Google post, short video script and LinkedIn post', 'Up to 15 listing fixes a month'],
    features: ['Google Business Profile managed, weekly posts', 'Schema, entity and sameAs setup so AI knows exactly who you are', 'Review flow with a 6+ a month target', 'Plain-English report every Friday'],
    setup: 'No setup fee · 90-day first term, then month to month',
    guarantee: GUARANTEE_LINE_FOUND,
    cta: { label: 'Start Found — $1,997/mo', href: FOUND_PAYMENT_URL },
  },
  {
    name: 'Recommended',
    price: '3,497',
    unit: '/mo',
    who: 'Competitive metros, 2–4 towns or 2 service lines.',
    limits: ['120 questions incl. 10 money questions (of 15 tracked), checked every week', '8 answer-first pages a month, each multiplied the same way', 'Up to 30 listing fixes a month'],
    features: ['Everything in Found', 'Publishing on your own YouTube and LinkedIn', 'Wikidata entry where you qualify', '1 local authority placement a month', '10+ reviews a month target', 'Monthly call; one business per field per town'],
    setup: 'Plus $1,250 setup · 90-day first term, then month to month',
    guarantee: GUARANTEE_LINE_RECOMMENDED,
    cta: { label: 'Start Recommended — $3,497/mo', href: RECOMMENDED_PAYMENT_URL },
    featured: true,
  },
  {
    name: 'Market Leader',
    price: '6,997+',
    unit: '/mo',
    who: 'Multi-location, regional, or high-ticket (injury law, implants, B2B).',
    limits: ['200 questions incl. 10 money questions per market (of 20 tracked), weekly, plus monthly hand checks on named AI tools', '16 answer-first pages a month', '8 competitors tracked'],
    features: ['Everything in Recommended', 'Weather and event pages within 48 hours', 'Quarterly local data study', '3 authority placements a month', 'Quarterly strategy session; one business per field per region', 'Extra locations +$1,500/mo'],
    setup: 'Plus $2,500 setup · 6-month first term, then month to month',
    guarantee: GUARANTEE_LINE_MARKET_LEADER,
    cta: { label: 'Ask about Market Leader', href: mailto('Market Leader plan: AI search visibility') },
  },
];

const VERTICALS = [
  { slug: 'dental', title: 'Dentists', body: 'Implant, cosmetic, emergency and new-patient questions. HIPAA-safe review replies, no outcome promises.' },
  { slug: 'med-spa', title: 'Med spas', body: 'Botox, filler, laser and facial questions by town. Licensed-provider credentials up front, “results vary” language.' },
  { slug: 'law-firms', title: 'Law firms', body: 'Injury, divorce, DUI and estate questions. Built to Alabama’s 2026 lawyer-advertising rules, with no promised results.' },
  { slug: 'b2b', title: 'B2B and software', body: 'Shortlist questions buyers ask before a quote or demo: “best IT company for small business in Huntsville,” “alternatives to X.”' },
];

const WEEKLY = [
  'Every question we track, who AI named, and whether you were in it, losses included',
  'The websites the answers cited, so you see what AI trusts',
  'What we shipped that week: pages, posts, listings, reviews answered',
  'Your guarantee tracker: baseline, target, current average, days left',
  'What we need from you next, in one line',
];

const FAQS = [
  {
    q: 'What is AI search visibility?',
    a: 'When a homeowner asks ChatGPT, Google’s AI Overviews or Perplexity “who should I call to fix my AC?” or “who’s a good electrician near me?”, the answer names two or three companies and cites a few websites. AI search visibility is the work of making your company one of the names, with pages and listings those tools can read and trust. Some people call it AEO or GEO.',
  },
  {
    q: 'What is in the free Competitor Gap Report?',
    a: 'One page: who AI names for 10 questions your customers ask, how your Google profile, reviews and listings compare with the shop it names, which sites the answers cited, and the 5 fixes that matter most. It is free and yours to keep.',
  },
  {
    q: 'What exactly is guaranteed?',
    a: GUARANTEE_FAQ,
  },
  {
    q: 'Can I pay only once AI names me?',
    a: `Yes, on Found and Recommended. ${PWN_BODY}`,
  },
  {
    q: 'Do you promise #1 in ChatGPT or Google?',
    a: 'No. AI answers change from one run to the next and nobody controls them. We promise the visibility number above, with the full log shared with you, and we never promise a ranking, calls, cases, patients or revenue. Full terms are in your agreement.',
  },
  {
    q: 'Which businesses do you work with?',
    a: 'Local service businesses and B2B firms: HVAC, plumbing and septic, electrical, roofing and home services, plus dentists, med spas, law firms, CPAs, IT companies and B2B software. We started in Alabama (Gadsden and Etowah County, Cullman, Huntsville, Anniston, Birmingham) and now take clients nationwide. On Recommended and Market Leader we take one business per field per town or region, so we never work for your direct competitor there.',
  },
  {
    q: 'What do I get every week?',
    a: 'A plain-English report every Friday: every question we track, who AI named, whether you were in it, the websites it cited, what we shipped that week, and your guarantee tracker. We show the weeks you lose ground too, and you can rerun any check yourself.',
  },
  {
    q: 'Do you work with dentists, med spas and law firms?',
    a: 'Yes, with extra care. Review replies never confirm someone is a patient or client. Med spa pages name the licensed provider. Law firm content follows Alabama’s lawyer-advertising rules as rewritten on January 1, 2026 (or your state’s rules), and your own counsel or compliance lead approves it. We never promise medical or legal outcomes.',
  },
  {
    q: 'Are you affiliated with OpenAI, Google or Perplexity?',
    a: 'No. ChatGPT, Google AI Overviews and Perplexity are trademarks of their owners. We test how their public answers describe local businesses; we do not have special access.',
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
        name: 'AI search visibility for local and B2B businesses: trades, dental, med spa, law',
        serviceType: 'Answer engine optimization (AEO) for local service businesses',
        description,
        url,
        areaServed: [
          { '@type': 'State', name: 'Alabama' },
          { '@type': 'Country', name: 'United States' },
        ],
        provider: { '@type': 'Organization', name: 'Front Porch Growth', url: absoluteSiteUrl('/'), email: CONTACT },
        offers: [
          { '@type': 'Offer', name: 'AI Visibility Gap Report', price: 0, priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'Pay When Named setup', price: 497, priceCurrency: 'USD' },
          ...TIERS.map((tier) => ({
            '@type': 'Offer',
            name: tier.name,
            price: Number(tier.price.replace(/[^0-9]/g, '')),
            priceCurrency: 'USD',
            ...(tier.unit === '/mo'
              ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: Number(tier.price.replace(/[^0-9]/g, '')), priceCurrency: 'USD', unitText: 'MONTH' } }
              : {}),
          })),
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

type PageProps = { searchParams: Promise<{ paid?: string | string[]; setup?: string | string[]; offer?: string | string[] }> };

const FREE_REPORT_HREF = '/are-you-the-answer';

const HOW_WE_CHECK = [
  { title: 'We ask the real tools', body: 'We ask ChatGPT and Google’s AI Overview the questions your customers ask.' },
  { title: 'In your towns', body: 'Each question is asked for the towns you serve and your trade, not as a generic national search.' },
  { title: 'You see who gets named', body: 'The report shows which businesses the answers name, so you can see where you stand and rerun the check yourself.' },
];

function FreeReportCta({ id, eyebrow, heading, body }: { id: string; eyebrow: string; heading: string; body: string }) {
  return (
    <section className={styles.closing} aria-labelledby={id}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h2 id={id}>{heading}</h2>
      <p>{body}</p>
      <div className={styles.actions}>
        <Link className={styles.primary} href={FREE_REPORT_HREF}>
          Get my free “Are You the Answer?” report
        </Link>
      </div>
      <p className={styles.fine}>Free, one page, no card. You’ll enter your business name, contact, website, towns served and trade.</p>
    </section>
  );
}

export default async function AiSearchVisibilityPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const thankYou = paidThankYouMessage(params.paid, params.setup);
  return (
    <SuiteShell
      footerMeta={
        <>
          Front Porch Growth · Hanceville, Alabama · <a href="mailto:hello@frontporchgrowth.com">hello@frontporchgrowth.com</a>
        </>
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <main className={styles.main}>
        {thankYou ? (
          <p className={styles.paidBanner} role="status">
            {thankYou}
          </p>
        ) : null}
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>AI SEARCH VISIBILITY · TRADES · DENTAL · MED SPA · LAW · B2B</span>
            <h1 id="hero-title">When someone asks AI who to call, your business should be one of the names.</h1>
            <p className={styles.lede}>
              We help local and B2B businesses (HVAC, plumbing, electrical, roofing, dentists, med spas, law firms and B2B firms) get
              named and cited by ChatGPT, Google AI Overviews and Perplexity, through your Google profile, listings, reviews, your own
              site, YouTube and LinkedIn. Alabama first, now nationwide. Start with a free Gap Report that shows who AI names and why.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href="?offer=ai-visibility-snapshot#gap-report">
                Get your free AI Visibility Snapshot
              </a>
              <a className={styles.secondary} href="#gap-report">
                Request my free Gap Report
              </a>
              <a className={styles.secondary} href="#pricing">
                See plans
              </a>
            </div>
            <p className={styles.fine}>
              Free report, no card. Monthly plans: named in your money questions by day 90, or we work free, then refund. A plain report every Friday.
            </p>
          </div>
        </section>

        <FreeReportCta
          id="free-report-title"
          eyebrow="FREE ONE-PAGE REPORT"
          heading="Are You the Answer? See whether AI search tools recommend your business."
          body="A free one-page report on whether AI search tools name your business when customers ask who to call in your town."
        />

        <section className={styles.section} aria-labelledby="how-we-check-title">
          <span className={styles.eyebrow}>HOW WE CHECK</span>
          <h2 id="how-we-check-title">How we check what AI search tools say about you</h2>
          <div className={styles.cards}>
            {HOW_WE_CHECK.map((item) => (
              <article key={item.title} className={styles.card}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.story} aria-labelledby="story-title">
          <h2 id="story-title">The shop AI names is usually the one with the clearest profile and listings, not the best crew.</h2>
          <div className={styles.storyCols}>
            <p>
              More people now ask an AI app “who’s the best HVAC company in Gadsden?” or “emergency plumber near me” and get two or three
              names back. Those tools read Google Business Profiles, review counts, BBB, Angi, Yelp, Nextdoor, “best of” lists and websites.
            </p>
            <p>
              In our November 2026 checks of Gadsden-area HVAC, plumbing and electrical questions, the answers named shops with strong
              map listings and leaned on directory lists, while several well-reviewed local shops with thin websites or mismatched
              addresses were left out.
            </p>
            <p>
              The fixes are specific: a complete Google profile, matching listings, steady honest reviews, helpful answers in local groups,
              and pages that answer cost and emergency questions for your towns. We do the work and show you every check.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="how-title">
          <span className={styles.eyebrow}>HOW IT WORKS</span>
          <h2 id="how-title">Report first. Then a measured plan.</h2>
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

        <section className={styles.section} aria-labelledby="included-title">
          <span className={styles.eyebrow}>WHAT WE DO</span>
          <h2 id="included-title">Everything AI reads before it names a shop</h2>
          <div className={styles.cards}>
            {INCLUDED.map((item) => (
              <article key={item.title} className={styles.card}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="verticals-title">
          <span className={styles.eyebrow}>WHO WE SERVE</span>
          <h2 id="verticals-title">Built for your field, not a generic checklist</h2>
          <p className={styles.sectionLede}>
            Each field has its own questions, its own directories AI trusts, and its own rules. Home-service trades are covered in the
            guides below.
          </p>
          <div className={styles.cards}>
            {VERTICALS.map((v) => (
              <article key={v.slug} className={styles.card}>
                <h3>
                  <Link href={`/ai-search-visibility/${v.slug}`}>{v.title}</Link>
                </h3>
                <p>{v.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="weekly-title">
          <span className={styles.eyebrow}>EVERY FRIDAY</span>
          <h2 id="weekly-title">A transparent weekly report, not a monthly mystery</h2>
          <ul className={styles.features}>
            {WEEKLY.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <FreeReportCta
          id="free-report-pricing-title"
          eyebrow="NOT SURE WHICH PLAN FITS?"
          heading="Start with the free report before you pick a plan."
          body="See whether AI search tools recommend your business today, and which businesses they name instead, then decide."
        />

        <section id="pricing" className={styles.section} aria-labelledby="pricing-title">
          <span className={styles.eyebrow}>PLANS</span>
          <h2 id="pricing-title">Fixed scope, published prices</h2>
          <p className={styles.sectionLede}>
            Found and Recommended have a 90-day first term, then month to month with 30 days’ notice. Market Leader has a 6-month first
            term. Billed upfront each month. You own every page, schema and listing we create.
          </p>
          <div className={styles.tiers}>
            {TIERS.map((tier) => (
              <article key={tier.name} className={`${styles.tier} ${tier.featured ? styles.tierFeatured : ''}`} aria-labelledby={`tier-${tier.name}`}>
                {tier.featured ? <span className={styles.badge}>Most shops</span> : null}
                <h3 id={`tier-${tier.name}`}>{tier.name}</h3>
                <p className={styles.tierWho}>{tier.who}</p>
                <p className={styles.price}>
                  <b>${tier.price}</b>
                  {tier.unit === '/mo' ? '/mo' : <span> {tier.unit}</span>}
                </p>
                {tier.setup ? <p className={styles.fine}>{tier.setup}</p> : null}
                <h4>Scope</h4>
                <ul className={styles.limits}>
                  {tier.limits.map((limit) => (
                    <li key={limit}>{limit}</li>
                  ))}
                </ul>
                <h4>Includes</h4>
                <ul className={styles.features}>
                  {tier.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                {tier.guarantee ? <p className={styles.fine}>{tier.guarantee}</p> : null}
                <a className={tier.featured ? styles.primary : styles.secondary} href={tier.cta.href}>
                  {tier.cta.label}
                </a>
              </article>
            ))}
          </div>
          <article className={styles.card} style={{ marginTop: 24 }} aria-labelledby="pay-when-named">
            <h3 id="pay-when-named">Pay When Named</h3>
            <p>
              Prefer to pay for results? {PWN_BODY}{' '}
              <a href={mailto('Pay When Named: AI search visibility')}>Ask about Pay When Named</a>.
            </p>
          </article>
          <p className={styles.fine}>
            {SETUP_WAIVERS} The Citation Sprint, Found and Recommended can be paid online. If you bought the
            Citation Sprint in the last 30 days, email {CONTACT} when you upgrade and we credit the $497 toward
            month 1. Market Leader and Pay When Named are set up by email at{' '}
            <a href={mailto('AI search visibility plans')}>{CONTACT}</a>, or start with a{' '}
            <a href="#gap-report">free Gap Report</a>.
          </p>
        </section>

        <section className={styles.honest} aria-labelledby="honest-title">
          <div>
            <span className={styles.eyebrowLight}>THE GUARANTEE, PLAINLY</span>
            <h2 id="honest-title">{GUARANTEE_HEADLINE}</h2>
            <p>
              {GUARANTEE_BODY} Or choose Pay When Named and skip the monthly bill until you are named. Every run is logged with the date,
              method and answer.
            </p>
          </div>
          <ul className={styles.wont}>
            <li>
              <b>No #1 promises.</b> AI answers change run to run. Nobody controls them.
            </li>
            <li>
              <b>No fake reviews.</b> We never write, buy or filter reviews.
            </li>
            <li>
              <b>No copy-paste town pages.</b> Each page has real local facts.
            </li>
            <li>
              <b>No fake accounts.</b> Community answers come only from your own, disclosed accounts.
            </li>
            <li>
              <b>Nothing goes live without your OK.</b> You approve every draft.
            </li>
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="guides-title">
          <span className={styles.eyebrow}>GUIDES</span>
          <h2 id="guides-title">By field, town and question</h2>
          <div className={styles.cards}>
            {FPG_AEO_PAGES.map((guide) => (
              <article key={guide.slug} className={styles.card}>
                <h3>
                  <Link href={`/ai-search-visibility/${guide.slug}`}>{guide.h1}</Link>
                </h3>
                <p>{guide.description}</p>
              </article>
            ))}
          </div>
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

        <section className={styles.section} aria-labelledby="gap-form-title" id="gap-report">
          <span className={styles.eyebrow}>FREE GAP REPORT</span>
          <h2 id="gap-form-title">Want us to run the check for you?</h2>
          <p className={styles.sectionLede}>
            We ask 10 questions your customers ask, show who AI names instead of you, compare your profile, reviews and
            listings with theirs, and list the 5 fixes that matter most. Free, no card.
          </p>
          <GapReportForm
            source={
              (Array.isArray(params.offer) ? params.offer[0] : params.offer) === 'ai-visibility-snapshot'
                ? 'AI Visibility Snapshot'
                : 'AI search visibility'
            }
          />
        </section>

        <section className={styles.closing} aria-labelledby="closing-title">
          <h2 id="closing-title">See who AI names in your town, and what it would take to add you.</h2>
          <p>Send your business name, website and town. Cole Collins, Front Porch Growth, Hanceville, Alabama.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#gap-report">
              Request my free Gap Report
            </a>
            <Link className={styles.secondary} href="/ai-visibility">
              Or grade my site free
            </Link>
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
