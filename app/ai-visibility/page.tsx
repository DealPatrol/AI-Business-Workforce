import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { Grader } from '@/components/visibility/Grader';
import styles from '@/components/visibility/visibility.module.css';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { absoluteSiteUrl } from '@/lib/site-url';
import {
  AEO_PRICE_LABELS,
  CITATION_SPRINT_PAYMENT_URL,
  FOUND_PAYMENT_URL,
  RECOMMENDED_PAYMENT_URL,
} from '@/lib/fpg/aeo-offer';

const PATH = '/ai-visibility';
const seo = pageSeo(PATH);
const title = renderedTitle(seo);
const description = seo.description;
const CONTACT = 'hello@frontporchgrowth.com';
const mailto = (subject: string) => `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}`;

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
    images: [{ url: '/og-ai-visibility.png', width: 1200, height: 630, alt: 'Front Porch Growth free search and AI visibility grader' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-ai-visibility.png'] },
};

const INCLUDED = [
  { title: 'AI recommendation tracking', body: 'We ask AI assistants the questions your customers ask, like “who’s a good HVAC company in Cullman?” or “best plumber near me?”, and record whether you come up.' },
  { title: 'SEO audit', body: 'The basics Google still checks: titles, headings, speed, mobile, sitemap, and whether your pages can be listed at all.' },
  { title: 'Competitor visibility', body: 'Which nearby businesses show up for the same questions, so you know who you are up against.' },
  { title: 'Business fact check', body: 'Your name, phone, address, hours, and service area, checked for the same answer everywhere they appear.' },
  { title: 'Question-to-page matching', body: 'The questions your customers ask, lined up against the page on your site that answers them, or the gap where one should be.' },
  { title: 'Source and citation check', body: 'The websites AI assistants point to when they answer, so you can see where your name should be listed.' },
  { title: 'Change history', body: 'Every fix we make is logged with a date, next to the results that came after it.' },
];

const STEPS = [
  { n: '1', title: 'We check', body: 'A fixed set of real questions, asked on a schedule, plus a search audit of your site.' },
  { n: '2', title: 'You get one list', body: 'Search and AI results in one place, with one short to-do list, most important first.' },
  { n: '3', title: 'You approve', body: 'Nothing changes on your site or listings until you say yes to it.' },
  { n: '4', title: 'We track it', body: 'See the date of each change alongside later search results and inquiries.' },
];

const ROADMAP = [
  { stage: 'Included now', items: ['Free website grader and prioritized on-page findings. Done-for-you AI search plans are on the AI search visibility page.'] },
  { stage: 'Early access', items: ['Google Search Console connection'] },
  { stage: 'Coming soon', items: ['Content drafts written for you (you approve every word)', 'Campaign results and ROI tracking'] },
  { stage: 'Later', items: ['Side-by-side experiments', 'AI crawler monitoring (Agency plan)'] },
];

const FAQS = [
  {
    q: 'What is “AI visibility,” or GEO?',
    a: 'More people now ask ChatGPT, Google’s AI answers, or other assistants who to call, instead of scrolling through a list of links. GEO (generative engine optimization) means making sure those assistants can find accurate facts about your business and have a reason to mention you. It builds on regular SEO; it does not replace it.',
  },
  {
    q: 'Can you guarantee I’ll show up in an AI search tool or rank #1 on Google?',
    a: 'No, and you should be wary of anyone who does. Search engines and AI assistants decide for themselves, and answers change from person to person and day to day. What we can do is fix what is in your control, check honestly, and show you what changed.',
  },
  {
    q: 'Is the free grade really free?',
    a: 'Yes. No card. It checks the page you enter right away, and we email you a copy. We may follow up once to see if you want help; you can ignore it.',
  },
  {
    q: 'How do the AI checks work?',
    a: 'We ask a fixed set of questions, like “who’s a good roofer in Gadsden?” or “best HVAC company in Huntsville?”, to a few AI assistants on a schedule, and save each answer. Every report lists which assistant, the exact question, the location, the date, and how many times we asked. It is a sample, not a picture of every search anyone makes.',
  },
  {
    q: 'Will you make a page for every town around me?',
    a: 'No. Pages stuffed with town names and copied text can hurt more than help. We write pages for real services and real places you work, and only after you approve them.',
  },
  {
    q: 'Do I need a new website?',
    a: 'Usually not. Most fixes are small: clearer headings, your phone and hours in the right places, a few honest answers to common questions, and consistent listings.',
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
        name: 'Search and AI visibility for local businesses',
        serviceType: 'SEO and generative engine optimization (GEO)',
        description,
        url,
        areaServed: { '@type': 'Country', name: 'United States' },
        provider: { '@type': 'Organization', name: 'Front Porch Growth', url: absoluteSiteUrl('/'), email: CONTACT, logo: absoluteSiteUrl('/brand-logo.png') },
        offers: [
          { '@type': 'Offer', name: 'Free website grade', price: 0, priceCurrency: 'USD' },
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

export default function AiVisibilityPage() {
  return (
    <SuiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>SEARCH + AI VISIBILITY</span>
            <h1 id="hero-title">When someone asks “who should I call?”, does your name come up?</h1>
            <p className={styles.lede}>
              Your customers still search Google. More of them now also ask ChatGPT or Google’s AI answer, and get two or three names back.
              We show you where you stand in both, in plain words, and help you fix what is keeping you out.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/#gap-report">
                Get My Free Report
              </Link>
              <Link className={styles.secondary} href="/pricing">
                See Services and Prices
              </Link>
            </div>
            <p className={styles.fine}><a href="#grader" style={{ textDecoration: "underline" }}> Grade my site free </a></p>
            <p className={styles.fine}>Free check, no card. Real results only. No ranking promises.</p>
          </div>

          <figure className={styles.demo} aria-label="Example dashboard with demo data">
            <figcaption className={styles.demoTag}>Example · demo data</figcaption>
            <div className={styles.demoHead}>
              <b>Collins Lawncare</b>
              <span>Landscape bed renovations · Cullman, AL</span>
            </div>
            <div className={styles.demoStats}>
              <div><small>Qualified estimate requests</small><b>4</b></div>
              <div><small>AI answers recommending Collins</small><b>2 of 6</b></div>
            </div>
            <p className={styles.demoNote}>Sample week. Of four estimate requests, two came from organic search, one from a referral, and one had an unknown source.</p>
            <ol className={styles.demoList}>
              <li><b>Does bed cleanup include haul-away?</b><span>Two sample answers leave the question open.</span></li>
            </ol>
            <a className={styles.secondary} href="/visibility-sample/report.html">Explore the sample campaign →</a>
          </figure>
        </section>

        <section className={styles.story} aria-labelledby="story-title">
          <h2 id="story-title">The phone used to ring from the first page of Google. Now there is a second front door.</h2>
          <div className={styles.storyCols}>
            <p>
              Picture someone in Hanceville who needs an AC repair, a plumber, an electrician, or a roofer this week. Some will search
              “plumber near me” and scroll. Others will open an app and type, “Who’s a good plumber in Cullman that can come today?”
              and get two or three names back.
            </p>
            <p>
              Those assistants pull from your website, your Google profile, review sites, and local listings. If your hours are missing,
              your phone number is different in three places, or nothing on your site says you serve Hanceville, they have little reason
              to mention you. Much of that is quick to fix once you can see it.
            </p>
            <p>
              One owner who checked what AI tools said about local businesses put it this way: “Some great businesses that have been
              around for decades don’t get mentioned at all.” (
              <a href="https://www.reddit.com/r/smallbusiness/comments/1rvc62f/heads_up_ai_assistants_are_now_recommending_your/" target="_blank" rel="noopener noreferrer nofollow">
                r/smallbusiness
              </a>
              ) It works the same for an HVAC company, an electrician, a roofer, a lawn care crew, or a plumber.
            </p>
          </div>
        </section>

        <section id="grader" className={styles.graderSection} aria-labelledby="grader-title">
          <div className={styles.graderIntro}>
            <span className={styles.eyebrow}>FREE GRADER</span>
            <h2 id="grader-title">See what search engines and AI can read about you</h2>
            <p>
              Enter your website, your type of business, and your city. We check the page for readable content, clear business details, and common technical issues. You get a score, what we found, and the fixes that matter most.
            </p>
            <details className={styles.checkList}>
              <summary>What the free grade checks</summary>
              <p>
                Your phone, address, and hours; whether you say what you do and where; business schema; FAQs; answers to common customer
                questions; whether search and AI crawlers are allowed in; whether your words load without JavaScript; HTTPS; mobile setup; sitemap; robots.txt; link previews; image
                alt text; and rough speed.
              </p>
            </details>
            <p className={styles.muted}>
              Your instant grade measures the page you enter. The campaign sample shows how a separate AI recommendation check is reported, including the question, assistant, answer, and source.
            </p>
          </div>
          <Grader />
        </section>

        <section className={styles.section} aria-labelledby="how-title">
          <span className={styles.eyebrow}>HOW IT WORKS</span>
          <h2 id="how-title">One dashboard. One to-do list. You stay in charge.</h2>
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
          <span className={styles.eyebrow}>WHAT’S INCLUDED</span>
          <h2 id="included-title">What we check, every month</h2>
          <div className={styles.cards}>
            {INCLUDED.map((item) => (
              <article key={item.title} className={styles.card}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
          <div className={styles.roadmap} aria-label="What is included now and what is coming">
            {ROADMAP.map((stage) => (
              <div key={stage.stage} className={styles.roadStage}>
                <h3>{stage.stage}</h3>
                <ul>
                  {stage.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.honest} aria-labelledby="honest-title">
          <div>
            <span className={styles.eyebrowLight}>HONEST REPORTING</span>
            <h2 id="honest-title">You see exactly how we checked</h2>
            <p>
              Every report lists the AI assistants we asked, the exact questions, the location, the dates, and how many times we asked.
              AI answers change from person to person and day to day, so we treat results as a sample, not a promise of how you show up
              in every search.
            </p>
          </div>
          <ul className={styles.wont}>
            <li>
              <b>No ranking guarantees.</b> Nobody controls Google or ChatGPT. We will not pretend to.
            </li>
            <li>
              <b>We don’t spam city pages.</b> No copy-paste pages for every town on the map.
            </li>
            <li>
              <b>No fake reviews or made-up results.</b> If we did not check it, it is not in your report.
            </li>
            <li>
              <b>Nothing goes live without your OK.</b> You approve every change first.
            </li>
          </ul>
        </section>

        <section id="pricing" className={styles.section} aria-labelledby="pricing-title">
          <span className={styles.eyebrow}>DONE-FOR-YOU PLANS</span>
          <h2 id="pricing-title">The free grade is the start. Done-for-you work is on published plans.</h2>
          <p className={styles.sectionLede}>
            After you see the grade, you can request a free Gap Report or start a published AI search visibility plan.
            Found and Recommended can be paid online. Market Leader is set up by email.
          </p>
          <div className={styles.tiers}>
            <article className={styles.tier} aria-labelledby="tier-sprint">
              <h3 id="tier-sprint">Citation Sprint</h3>
              <p className={styles.tierWho}>A 10-business-day first step: baseline report, schema on two pages, and one answer-first page.</p>
              <p className={styles.price}>
                <b>{AEO_PRICE_LABELS.sprint}</b> <span>one time</span>
              </p>
              <a className={styles.secondary} href={CITATION_SPRINT_PAYMENT_URL}>
                Pay $497 for the Sprint
              </a>
            </article>
            <article className={styles.tier} aria-labelledby="tier-found">
              <h3 id="tier-found">Found</h3>
              <p className={styles.tierWho}>One location, weekly checks, Friday report, 90-day first term.</p>
              <p className={styles.price}>
                <b>{AEO_PRICE_LABELS.found}</b>/mo <span>no setup fee</span>
              </p>
              <a className={styles.secondary} href={FOUND_PAYMENT_URL}>
                Start Found — $1,997/mo
              </a>
            </article>
            <article className={`${styles.tier} ${styles.tierFeatured}`} aria-labelledby="tier-recommended">
              <span className={styles.badge}>Most shops</span>
              <h3 id="tier-recommended">Recommended</h3>
              <p className={styles.tierWho}>2–4 towns or two service lines, YouTube and LinkedIn, 90-day first term.</p>
              <p className={styles.price}>
                <b>{AEO_PRICE_LABELS.recommended}</b>/mo <span>plus $1,250 setup</span>
              </p>
              <a className={styles.primary} href={RECOMMENDED_PAYMENT_URL}>
                Start Recommended — $3,497/mo
              </a>
            </article>
          </div>
          <p className={styles.fine}>
            Market Leader starts at $6,997/mo. Process guarantees (on-time delivery and a report every Friday) and full plan details are on the{' '}
            <Link href="/ai-search-visibility#pricing">AI search visibility</Link> page. Or{' '}
            <Link href="/ai-search-visibility#gap-report">request a free Gap Report</Link>. Questions:{' '}
            <a href={mailto('AI search visibility plans')}>{CONTACT}</a>.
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

        <section className={styles.closing} aria-labelledby="closing-title">
          <h2 id="closing-title">Start with a free look at where you stand.</h2>
          <p>Fifteen seconds, no card. You keep the report either way.</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/#gap-report">
              Get My Free Report
            </Link>
            <Link className={styles.secondary} href="/pricing">
              See Services and Prices
            </Link>
          </div>
          <p className={styles.fine}><a href="#grader" style={{ textDecoration: "underline" }}> Grade my site free </a> {' · '} <Link href="/google-profile" style={{ textDecoration: "underline" }}> Or fix my Google profile ($99) </Link></p>
        </section>
      </main>
    </SuiteShell>
  );
}
