import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, MapPin, Phone, PhoneCall, ShieldCheck } from 'lucide-react';
import { AVA_OFFER } from '@/lib/ava/pricing';
import { GET_FOUND_AREA, GET_FOUND_GUARANTEES, GET_FOUND_TIERS } from '@/lib/ava/get-found';
import { avaOrganization, faqNode } from '@/lib/ava/structured-data';
import { urlsForRequest } from '@/lib/seo/host-metadata';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { EXECUTIVE_RECEPTIONIST_ORIGIN } from '@/lib/site-url';
import { ErDemoBar, ErLinkColumns } from '@/components/er/ErSite';
import GadsdenContactForm from './contact-form';
import '../hvac/hvac.css';
import './gadsden.css';

const seo = pageSeo('/gadsden');
const title = renderedTitle(seo);
const PAGE_URL = `${EXECUTIVE_RECEPTIONIST_ORIGIN}/gadsden`;
const DEMO_LINE_DISPLAY = '(256) 952-4935';
const DEMO_LINE_HREF = 'tel:+12569524935';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { canonical, openGraphUrl } = await urlsForRequest('/gadsden', '/gadsden');
  return {
    title: metadataTitle(seo),
    description: seo.description,
    alternates: { canonical },
    openGraph: {
      images: ['/og-home.png'],
      title,
      description: seo.description,
      url: openGraphUrl,
      siteName: 'Executive Receptionist',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description: seo.description, images: ['/og-home.png'] },
  };
}

const AVA_POINTS = [
  'Answers your line 24/7 when you can’t: after hours, or when you’re busy or on a job.',
  'Takes the caller’s name, number, address and the problem.',
  'Flags emergencies (no heat, a burst pipe, a gas smell gets safety steps first).',
  'Emails you a summary right after every call, so you have a callback list in the morning.',
  'You keep your number. You forward it to Ava after hours, when busy, or all the time.',
];

const ANSWER_POINTS = [
  'We check whether ChatGPT, Perplexity, Google AI Overviews, and Gemini name your shop when someone asks for your kind of job in your town.',
  'We lock 10 real local questions with you and score them on the same day each month.',
  'A query counts when at least two of those four name your business in the answer.',
  'If you aren’t named in at least 3 of 10 within 60 days, your next month is free.',
  'The “Are you the answer?” audit is free, whether or not you hire us.',
];

const STEPS = [
  'Tell us the shop, the towns you serve, and how you want after-hours and emergency calls handled.',
  'Call the demo line to hear Ava, then we put her on your forwarded number after a test call passes. You keep your number.',
  'If you want the AI Answer work, we lock 10 real questions a customer would ask and start the 60-day clock.',
  'Or start with the free “Are you the answer?” audit. You get the one-page report whether or not you hire us.',
];

const FAQS = [
  {
    q: 'Do you guarantee I’ll rank first on Google Maps?',
    a: 'No. Nobody can honestly promise a ranking. The AI Answer Guarantee is about being named in AI answers for 10 locked local questions, not a Maps ranking, booked jobs, or revenue.',
  },
  {
    q: 'Does Ava book the appointment or text the customer?',
    a: 'Not in this package. Ava answers, takes the details, flags emergencies and emails you a summary right after the call, so your office calls back and books it.',
  },
  {
    q: 'Can Ava transfer a caller to me?',
    a: 'Not in this package. Emergencies are flagged at the top of the email so you see them first.',
  },
  {
    q: 'Do I have to buy the phone receptionist?',
    a: 'No. AI Answer Guarantee is $297/month on its own. You can add it to Core for $197/month, and it is already included in Elite.',
  },
  {
    q: 'How is setup done?',
    a: 'Remotely, by phone and email. Most shops are live within a few business days of a test call. There is no in-person setup and no setup fee.',
  },
  {
    q: 'Is there a contract?',
    a: 'No. Every plan is month to month, with no setup fee, and you can cancel anytime.',
  },
  {
    q: 'What if I just want Ava on my phone?',
    a: 'That’s Executive Receptionist Core: $397 a month, no setup fee, month to month. Catch-5 applies to Ava.',
  },
];

const structured = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      '@id': `${PAGE_URL}#service`,
      name: title,
      description: seo.description,
      url: PAGE_URL,
      serviceType: 'AI phone receptionist and AI search visibility for home-service trades',
      audience: { '@type': 'BusinessAudience', name: 'HVAC, plumbing, electrical, roofing and septic companies' },
      areaServed: GET_FOUND_AREA.map((city) => ({ '@type': 'City', name: `${city}, AL` })),
      provider: avaOrganization(),
      offers: GET_FOUND_TIERS.map((tier) => ({
        '@type': 'Offer',
        name: tier.name,
        price: (tier.monthlyCents / 100).toFixed(2),
        priceCurrency: 'USD',
        url: `${PAGE_URL}#plans`,
        description: `${tier.minutesLabel}. ${tier.setupLabel}. Month to month.`,
      })),
    },
    faqNode(FAQS),
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Executive Receptionist', item: `${EXECUTIVE_RECEPTIONIST_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Gadsden', item: PAGE_URL },
      ],
    },
  ],
};

export default function GadsdenPage() {
  return (
    <main className="hvac-page">
      <ErDemoBar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <nav className="hvac-nav">
        <Link href="/" className="hvac-brand">
          Executive Receptionist
        </Link>
        <div>
          <a href="#what">What you get</a>
          <a href="#plans">Plans</a>
          <a href="#guarantee">Guarantee</a>
          <a href="#contact">Contact</a>
          <a className="hvac-nav-call" href={AVA_OFFER.contactPhoneHref}>
            <Phone size={16} /> {AVA_OFFER.contactPhoneDisplay}
          </a>
        </div>
      </nav>

      <section className="hvac-hero">
        <p className="hvac-eyebrow">
          <MapPin size={14} /> For Gadsden-area HVAC, plumbing, electrical, roofing and septic shops
        </p>
        <h1>Answer every call. Get named in the answer.</h1>
        <p className="hvac-lede">
          Homeowners in {GET_FOUND_AREA.slice(0, 4).join(', ')} and nearby search Google, call the first shop they see,
          and move on if nobody picks up. Ava, your AI receptionist, answers your line 24/7. On Core + Answer or Elite,
          we also work to get your shop named when people ask AI tools for a local trade like yours.
        </p>
        <div className="hvac-cta-row">
          <a className="hvac-btn hvac-btn-primary" href="#contact">
            Get your free “Are you the answer?” audit
          </a>
          <a className="hvac-btn hvac-btn-ghost" href={DEMO_LINE_HREF}>
            <PhoneCall size={18} /> Call the demo line: {DEMO_LINE_DISPLAY}
          </a>
        </div>
        <p className="hvac-small">
          The demo line answers as Porchlight Heating &amp; Air, a made-up shop. Try a no-heat call at 10 PM and see what
          she asks. Plans from $297/month, no setup fee, month to month.
        </p>
        <aside className="gf-hero-guarantee" aria-labelledby="gf-catch5-title">
          <ShieldCheck size={28} aria-hidden="true" />
          <div>
            <h2 id="gf-catch5-title">The Catch-5 guarantee</h2>
            <p>{GET_FOUND_GUARANTEES.catchFive}</p>
            <p className="hvac-small">
              Catch-5 applies to Core, Core + Answer, and Elite.{' '}
              <a href="#guarantee">Read the full terms</a> · Month to month · Cancel anytime
            </p>
          </div>
        </aside>
      </section>

      <section className="hvac-how" id="what">
        <h2>What you get</h2>
        <div className="gf-two">
          <article className="gf-card">
            <h3>
              <PhoneCall size={20} /> Ava answers your phone
            </h3>
            <ul>
              {AVA_POINTS.map((point) => (
                <li key={point}>
                  <Check size={18} /> <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="gf-card">
            <h3>
              <MapPin size={20} /> Get named in AI answers
            </h3>
            <ul>
              {ANSWER_POINTS.map((point) => (
                <li key={point}>
                  <Check size={18} /> <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="hvac-how" id="compare">
        <h2>No setup fee. No contract.</h2>
        <div className="gf-compare">
          <div>
            <h3>What some agencies charge</h3>
            <p>
              Some agencies that sell a missed-call or AI receptionist package to trades charge $1,500 to $3,000 to set
              up, then $300 to $800 a month.
            </p>
          </div>
          <div>
            <h3>What you pay here</h3>
            <p>
              Core is $397 a month, with no setup fee, month to month. Cancel anytime. If Ava doesn&apos;t catch at least 5
              missed calls in your first 30 days, your next month is free. Spam, vendors, and wrong numbers don&apos;t
              count, and spam is credited.
            </p>
            <p>Elite is $789 a month and includes AI Answer Guarantee at no extra charge.</p>
          </div>
        </div>
      </section>

      <section className="hvac-plans" id="plans">
        <h2>Four plans, month to month. No setup fee.</h2>
        <div className="hvac-plan-grid gf-plan-grid">
          {GET_FOUND_TIERS.map((tier) => (
            <article key={tier.key} className={`hvac-plan${tier.featured ? ' featured' : ''}`}>
              {tier.badge ? <span className="hvac-badge">{tier.badge}</span> : null}
              <h3>{tier.name}</h3>
              <p className="hvac-price">
                {tier.monthlyLabel}
                <small>/month</small>
              </p>
              <p className="hvac-setup">
                {tier.setupLabel} · {tier.minutesLabel}
              </p>
              <p>{tier.blurb}</p>
              <ul>
                {tier.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} /> <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="gf-tier-guarantees">
                {tier.guarantees.map((guarantee) => (
                  <p key={guarantee} style={{ margin: '.2rem 0' }}>
                    <ShieldCheck size={16} /> <b>{guarantee}</b>
                  </p>
                ))}
              </div>
              <a className="hvac-btn hvac-btn-primary" href="#contact">
                Talk to Cole about {tier.name}
              </a>
            </article>
          ))}
        </div>
        <p className="hvac-small" style={{ marginTop: '1rem' }}>
          No setup fee on any plan. Month to month. Cancel anytime. Catch-5 applies to Core, Core + Answer, and Elite.
          The AI Answer Guarantee applies to standalone, Core + Answer, and Elite.
        </p>
      </section>

      <section className="hvac-how" id="guarantee">
        <h2>The guarantees, in plain words</h2>
        <div className="gf-guarantee">
          <h3>Catch-5 (Core, Core + Answer, and Elite)</h3>
          <p>{GET_FOUND_GUARANTEES.catchFive}</p>
        </div>
        <div className="gf-guarantee">
          <h3>AI Answer Guarantee (standalone, Core + Answer, and Elite)</h3>
          <p>{GET_FOUND_GUARANTEES.aiAnswer}</p>
        </div>
        <p className="hvac-small">We don’t promise a map ranking, booked jobs, or revenue.</p>
      </section>

      <section className="hvac-how" id="start">
        <h2>How it starts</h2>
        <ol className="gf-steps">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="hvac-how" id="faq">
        <h2>Questions</h2>
        {FAQS.map((faq) => (
          <details key={faq.q}>
            <summary>
              <b>{faq.q}</b>
            </summary>
            <p>{faq.a}</p>
          </details>
        ))}
      </section>

      <section className="hvac-contact" id="contact">
        <div>
          <h2>Get your free “Are you the answer?” audit</h2>
          <p>
            I&apos;m Cole Collins. Tell me about your shop and I&apos;ll send a one-page report: 10 local questions across
            ChatGPT, Perplexity, Google AI Overviews, and Gemini, who got named instead, and the three fixes we&apos;d
            start with. Nothing gets posted or changed without you.
          </p>
          <p>
            Or call me at <a href={AVA_OFFER.contactPhoneHref}>{AVA_OFFER.contactPhoneDisplay}</a>.
          </p>
          <a className="hvac-btn hvac-btn-ghost" href={DEMO_LINE_HREF}>
            <PhoneCall size={18} /> Call the demo line: {DEMO_LINE_DISPLAY}
          </a>
        </div>
        <GadsdenContactForm />
      </section>

      <ErLinkColumns />
      <footer className="hvac-footer">
        <span>Executive Receptionist · Operated by Cole Collins DBA Executive Receptionist, Hanceville, AL</span>
        <Link href="/">Home</Link>
        <Link href="/hvac">HVAC</Link>
        <Link href="/pricing">Pricing</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </footer>
    </main>
  );
}
