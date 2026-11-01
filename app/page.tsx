import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarX2,
  Check,
  Clock,
  Gift,
  MessageSquareText,
  MoonStar,
  Phone,
  PhoneMissed,
  QrCode,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { TrackedCheckoutLink } from '@/components/analytics/TrackedCheckoutLink';
import { SampleCall } from '@/components/ava/SampleCall';
import { DemoCallLink, PostcardPrice, ReceptionistPlans, SampleLeadText, TradePicker } from '@/components/site/sections';
import { SiteShell } from '@/components/site/SiteChrome';
import { TrialNote } from '@/components/site/TrialNote';
import { faqNode } from '@/lib/ava/structured-data';
import { LIVE_DEMO_PHONE_DISPLAY, LIVE_DEMO_PHONE_HREF } from '@/lib/ava/demo-phone';
import {
  POSTCARD_SETUP_LABEL,
  POSTCARD_SIZES,
  postcardPublicOffers,
} from '@/lib/postcards/pricing';
import { AVA_PLANS } from '@/lib/ava/pricing';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { CONTACT_EMAIL, CUSTOMER_QUOTE } from '@/lib/site-content';
import { absoluteSiteUrl } from '@/lib/site-url';

const seo = pageSeo('/');
const title = renderedTitle(seo);
const description = seo.description;

const planPrices = `${AVA_PLANS.starter.monthlyLabel}, ${AVA_PLANS.growth.monthlyLabel}, or ${AVA_PLANS.pro.monthlyLabel} a month`;

const HOME_FAQS = [
  {
    q: 'What happens after I start the free trial?',
    a: 'You pick a plan and enter your card on Stripe’s secure checkout, which starts your 7 free days. You are not charged during the 7 days, and if you cancel before they end you pay nothing. Then you fill out a short setup form about your business. A real person on our side connects your phone number, so you never have to figure out the tech.',
  },
  {
    q: 'What does the receptionist actually do on a call?',
    a: 'She answers, asks for the caller’s name, phone number, and what they need, and texts that to you. Urgent calls follow rules you write. The greeting tells callers it is an AI receptionist.',
  },
  {
    q: 'What does it cost after the trial?',
    a: `Your first 7 days are free with $0 setup, and a card is required to start. You are not charged until the 7 days are over. After that the plans are ${planPrices}. Starter includes ${AVA_PLANS.starter.minutes} minutes of calls, Growth ${AVA_PLANS.growth.minutes}, and Pro ${AVA_PLANS.pro.minutes.toLocaleString('en-US')}. Extra minutes are ${AVA_PLANS.starter.overageLabel.replace(' after included usage', '')}, ${AVA_PLANS.growth.overageLabel.replace(' after included usage', '')}, or ${AVA_PLANS.pro.overageLabel.replace(' after included usage', '')} depending on the plan.`,
  },
  {
    q: 'Can I hear it before I pay?',
    a: `Yes. Press play on the sample call on this page, or call the live demo line at ${LIVE_DEMO_PHONE_DISPLAY}. The demo answers as a sample HVAC company. Your own line is set up after you start.`,
  },
  {
    q: 'How do the postcards work?',
    a: `You tell us which neighborhoods you want, then choose a size and how many cards. AI designs the postcard, and it is printed and mailed straight to the homeowners. Each card has a QR code that opens a page where the homeowner can request an estimate. Printing, postage, and mailing are included.`,
  },
  {
    q: 'What do the postcards cost?',
    a: `There is a ${POSTCARD_SETUP_LABEL} one-time setup, charged once per customer, plus ${POSTCARD_SIZES['4x6'].unitLabel} per 4×6 card or ${POSTCARD_SIZES['6x9'].unitLabel} per 6×9 card. Packages start at 100 cards, with 250 and 500 also available, or you can choose a custom amount of 100 or more.`,
  },
  {
    q: 'Do you have invoicing?',
    a: 'Not yet. Invoicing is coming soon, and you can join the waiting list on the More tools page.',
  },
  {
    q: 'Who do I talk to if I have a question?',
    a: `Cole, the owner. Email ${CONTACT_EMAIL} and you will get a real person.`,
  },
] as const;

export const metadata: Metadata = {
  title: metadataTitle(seo),
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', siteName: 'Front Porch Growth', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${absoluteSiteUrl('/')}#org`,
      name: 'Front Porch Growth',
      url: absoluteSiteUrl('/'),
      logo: absoluteSiteUrl('/brand-logo.png'),
      description: 'Tools that bring home-service businesses more jobs.',
      email: 'hello@frontporchgrowth.com',
      makesOffer: [
        ...postcardPublicOffers(absoluteSiteUrl('/postcards')),
        {
          '@type': 'Offer',
          name: 'Executive Receptionist, plans from $77/month after a 7-day trial',
          url: absoluteSiteUrl('/receptionist'),
        },
      ],
    },
    { '@type': 'WebSite', name: 'Front Porch Growth', url: absoluteSiteUrl('/'), publisher: { '@id': `${absoluteSiteUrl('/')}#org` } },
    faqNode([...HOME_FAQS]),
  ],
};

const showQuotePlaceholder = !CUSTOMER_QUOTE && process.env.VERCEL_ENV !== 'production';

export default function HomePage() {
  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c') }} />

      {/* HERO */}
      <section className="f-hero" id="start">
        <div className="f-wrap hero-grid">
          <div>
            <p className="free-ribbon"><Gift size={20} aria-hidden="true" /> First 7 days free</p>
            <span className="pill">
              <Check size={18} aria-hidden="true" /> For plumbers, HVAC, roofers, lawn care &amp; cleaners
            </span>
            <h1>
              Stop losing jobs to <em>missed calls.</em>
            </h1>
            <p className="free-line">Try your AI receptionist free for 7 days.</p>
            <p className="f-lede">
              When you’re on a roof, under a sink, or asleep, your AI receptionist picks up, gets the caller’s name, number,
              and what they need, and texts it straight to you. You call back and book the job.
            </p>
            <div className="hero-actions">
              <TrackedCheckoutLink className="btn btn-big" href="/api/checkout?plan=starter" plan="starter">
                Start my free 7 days
              </TrackedCheckoutLink>
              <a className="link-arrow" href="#hear-it">
                Hear it answer a call <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
            <TrialNote price={`${AVA_PLANS.starter.monthlyLabel}/month`} />
            <div className="hero-links">
              <Link className="link-arrow" href="/postcards">
                Want more calls coming in? See postcard mailers <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="phone-wrap" aria-label="Example of the text you receive">
            <div className="chip a"><PhoneMissed size={22} aria-hidden="true" /> Call answered</div>
            <div className="phone">
              <div className="phone-screen">
                <div className="phone-top"><span>7:42</span><span>●●●</span></div>
                <div className="phone-title">
                  Receptionist
                  <small>Text message</small>
                </div>
                <SampleLeadText />
                <div className="bubble reply">Got it, calling them now.</div>
                <p style={{ textAlign: 'center' }}><span className="tag-example">Example text</span></p>
              </div>
            </div>
            <div className="chip b"><MessageSquareText size={22} aria-hidden="true" /> Lead texted to you</div>
          </div>
        </div>
      </section>

      <div className="strip">
        <div className="f-wrap">
          <ul>
            <li><Clock size={24} aria-hidden="true" /> Answers 24/7</li>
            <li><MessageSquareText size={24} aria-hidden="true" /> Texts you every lead</li>
            <li><Wallet size={24} aria-hidden="true" /> $0 setup</li>
            <li><ShieldCheck size={24} aria-hidden="true" /> First 7 days free</li>
          </ul>
        </div>
      </div>

      {/* PAIN */}
      <section className="f-section pain" aria-labelledby="pain-title">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">Sound familiar?</span>
            <h2 id="pain-title">Every call you miss goes to the next company on the list.</h2>
          </div>
          <div className="grid c3">
            <article className="f-card">
              <span className="f-icon"><PhoneMissed size={28} aria-hidden="true" /></span>
              <h3>The phone rings mid-job</h3>
              <p>You can’t stop to answer with your hands full. Callers who hit voicemail often just try someone else.</p>
            </article>
            <article className="f-card">
              <span className="f-icon"><MoonStar size={28} aria-hidden="true" /></span>
              <h3>Nights and weekends go dark</h3>
              <p>Leaks, no-heat, and storm calls don’t wait for Monday. The company that picks up gets the job.</p>
            </article>
            <article className="f-card">
              <span className="f-icon"><CalendarX2 size={28} aria-hidden="true" /></span>
              <h3>Slow weeks, empty schedule</h3>
              <p>Word of mouth only goes so far. When the calendar is light, you need new neighbors calling you.</p>
            </article>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="f-section bg-paper" id="how" aria-labelledby="how-title">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">How it works</span>
            <h2 id="how-title">Up and running in three simple steps.</h2>
            <p>No new software to learn. You keep using your own phone.</p>
          </div>
          <ol className="f-steps">
            <li>
              <h3>Start your free 7 days</h3>
              <p>Pick a plan and enter your card on secure checkout. Your first 7 days are free, you aren’t charged during them, and setup is $0.</p>
            </li>
            <li>
              <h3>Tell us about your business</h3>
              <p>Fill out a short form with your services and hours. A real person connects your phone number for you.</p>
            </li>
            <li>
              <h3>Get leads by text</h3>
              <p>When you can’t pick up, she does. You get a text with the caller’s name, number, and what they need.</p>
            </li>
          </ol>
          <div style={{ textAlign: 'center', marginTop: 34 }}>
            <TrackedCheckoutLink className="btn btn-big" href="/api/checkout?plan=starter" plan="starter">
              Start my free 7 days
            </TrackedCheckoutLink>
          </div>
        </div>
      </section>

      {/* TWO OUTCOMES */}
      <section className="f-section" id="two-ways" aria-labelledby="two-title">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">Two ways to fill your schedule</span>
            <h2 id="two-title">Catch the calls you get. Create the calls you don’t.</h2>
          </div>
          <div className="grid c2">
            <article className="f-card outcome">
              <div className="top">
                <span className="kicker">Answer every call</span>
                <h3>Never miss another job.</h3>
                <p style={{ color: 'var(--muted)' }}>Executive Receptionist answers the calls you can’t, so callers get answered instead of hitting voicemail.</p>
                <ul>
                  <li><Check size={22} aria-hidden="true" /> Answers missed and after-hours calls</li>
                  <li><Check size={22} aria-hidden="true" /> Takes the name, number, and job details</li>
                  <li><Check size={22} aria-hidden="true" /> Texts the lead to your phone</li>
                </ul>
              </div>
              <div className="price-line"><strong>7 days free</strong>, then {AVA_PLANS.starter.monthlyLabel}/month · $0 setup</div>
              <div className="f-actions">
                <TrackedCheckoutLink className="btn" href="/api/checkout?plan=starter" plan="starter">
                  Start my free 7 days
                </TrackedCheckoutLink>
                <p className="fine-inline">Card required. No charge for 7 days. Cancel before then and pay nothing.</p>
                <Link className="link-arrow" href="/receptionist">See how it works <ArrowRight size={18} aria-hidden="true" /></Link>
              </div>
            </article>

            <article className="f-card outcome">
              <div className="top">
                <span className="kicker">Get new customers</span>
                <h3>Get neighbors to call you.</h3>
                <p style={{ color: 'var(--muted)' }}>YardMailer sends a postcard to homeowners on the streets you pick, showing the job you can do for them.</p>
                <ul>
                  <li><Check size={22} aria-hidden="true" /> AI designs the card for you</li>
                  <li><Check size={22} aria-hidden="true" /> Printed and mailed straight to homeowners</li>
                  <li><Check size={22} aria-hidden="true" /> A QR code lets them request an estimate</li>
                </ul>
              </div>
              <div className="price-line"><strong>{POSTCARD_SETUP_LABEL} setup + {POSTCARD_SIZES['4x6'].unitLabel}/card</strong> · postage included</div>
              <div className="f-actions">
                <Link className="btn green" href="/postcards#packages">
                  See postcard packages
                </Link>
                <Link className="link-arrow" href="/postcards">See the campaign <ArrowRight size={18} aria-hidden="true" /></Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* PROOF */}
      <section className="f-section bg-sand" id="hear-it" aria-labelledby="proof-title">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">See it before you buy</span>
            <h2 id="proof-title">Hear the call. See the postcard. Read the text.</h2>
          </div>
          <div className="proof-grid">
            <div className="proof-card">
              <h3>Hear a sample call</h3>
              <p>Press play to hear the receptionist handle a landscaping estimate request.</p>
              <SampleCall
                className="sample"
                title="Sample call: landscaping estimate"
                detail="54 seconds"
                surface="home-proof"
              />
              <DemoCallLink />
              <p style={{ marginTop: 6 }}>And this is the text that lands on your phone after each call:</p>
              <SampleLeadText />
              <p><span className="tag-example">Example text</span></p>
            </div>
            <div className="proof-card">
              <h3>See a sample postcard</h3>
              <p>The card shows the homeowner their own yard, with a QR code to ask for an estimate.</p>
              <div className="f-postcard">
                <div className="pic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/postcard-yard-sample.jpg" alt="Sample postcard showing a front yard today and with new landscaping" width={900} height={900} loading="lazy" />
                </div>
                <div className="pc-back">
                  <span className="f-qr" aria-hidden="true"><QrCode size={48} /></span>
                  <div>
                    <b>Scan to see your yard’s makeover</b>
                    <span>Request your free estimate in a minute.</span>
                  </div>
                </div>
              </div>
              <p><span className="tag-example">Sample postcard</span></p>
            </div>
          </div>

          <div style={{ marginTop: 22 }}>
            {CUSTOMER_QUOTE ? (
              <figure className="quote-box bg-paper" style={{ margin: 0 }}>
                <blockquote>“{CUSTOMER_QUOTE.quote}”</blockquote>
                <cite>{CUSTOMER_QUOTE.name}, {CUSTOMER_QUOTE.business}</cite>
              </figure>
            ) : showQuotePlaceholder ? (
              <div className="quote-box placeholder">
                <blockquote>[Your first customer quote here]</blockquote>
                <cite>[Name, business, city]</cite>
                <small>Cole: fill in CUSTOMER_QUOTE in lib/site-content.ts. This box only shows on preview links, never on the live site.</small>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="f-section" id="pricing" aria-labelledby="pricing-title">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">Simple pricing</span>
            <h2 id="pricing-title">Pick a plan and start free.</h2>
            <p>Every receptionist plan starts with 7 days free and $0 setup. A card is required to start, and you aren’t charged for 7 days.</p>
          </div>
          <ReceptionistPlans />
          <PostcardPrice />
        </div>
      </section>

      {/* TRADES */}
      <section className="f-section bg-paper" id="trades" aria-labelledby="trades-title">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">Built for your trade</span>
            <h2 id="trades-title">Pick your trade and see how it works for you.</h2>
          </div>
          <TradePicker />
        </div>
      </section>

      {/* FAQ */}
      <section className="f-section" id="faq" aria-labelledby="faq-title">
        <div className="narrow">
          <div className="section-head">
            <span className="f-eyebrow">Plain answers</span>
            <h2 id="faq-title">Questions owners ask us.</h2>
          </div>
          <div className="faq">
            {HOME_FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
          <p style={{ textAlign: 'center', marginTop: 28 }}>
            <Link className="link-arrow" href="/more-tools">Looking for something else? See more tools <ArrowRight size={18} aria-hidden="true" /></Link>
          </p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-dark final" aria-labelledby="final-title">
        <div className="f-wrap">
          <h2 id="final-title">Your next customer is calling right now.</h2>
          <p>Let the receptionist pick up. Your first 7 days are free, with $0 setup.</p>
          <div className="row">
            <TrackedCheckoutLink className="btn btn-big" href="/api/checkout?plan=starter" plan="starter">
              Start my free 7 days
            </TrackedCheckoutLink>
            <a className="btn btn-big btn-light" href={LIVE_DEMO_PHONE_HREF}>
              <Phone size={22} aria-hidden="true" /> Call the demo: {LIVE_DEMO_PHONE_DISPLAY}
            </a>
          </div>
          <TrialNote dark center price={`${AVA_PLANS.starter.monthlyLabel}/month`} />
        </div>
      </section>
    </SiteShell>
  );
}
