import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Mail, MessageSquareText, PhoneCall } from 'lucide-react';
import { TrackedCheckoutLink } from '@/components/analytics/TrackedCheckoutLink';
import { DemoCallLink, SampleLeadText } from '@/components/site/sections';
import { SiteShell } from '@/components/site/SiteChrome';
import { TrialNote } from '@/components/site/TrialNote';
import { TradeIcon } from '@/components/site/TradeIcon';
import { faqNode, jsonLdGraph } from '@/lib/ava/structured-data';
import { AVA_PLANS } from '@/lib/ava/pricing';
import { POSTCARD_SETUP_LABEL, POSTCARD_SIZES } from '@/lib/postcards/pricing';
import { TRADES } from '@/lib/site-content';
import { absoluteSiteUrl } from '@/lib/site-url';
import { getTradeOutcome } from '@/lib/trades/outcomes';
import { TRADE_PAGES, getTradePage } from '@/lib/trades/pages';

const JOB_LABEL: Record<string, string> = {
  plumbers: 'plumbing',
  hvac: 'HVAC',
  roofers: 'roofing',
  'lawn-care': 'lawn care',
  cleaners: 'cleaning',
};

export function generateStaticParams() {
  return TRADE_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getTradePage((await params).slug);
  if (!page) return {};
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: `/trades/${page.slug}` },
    openGraph: { title: page.title, description: page.description, url: `/trades/${page.slug}`, siteName: 'Front Porch Growth', type: 'website' },
  };
}

export default async function TradePage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const page = getTradePage(slug);
  const outcome = getTradeOutcome(slug);
  const trade = TRADES.find((t) => t.slug === slug);
  if (!page || !outcome || !trade) notFound();

  const faqs = [
    outcome.faq,
    {
      q: 'What does it cost?',
      a: `Executive Receptionist is free for your first 7 days with $0 setup. A card is required to start, but you are not charged during the 7 days, and if you cancel before they end you pay nothing. After that it is ${AVA_PLANS.starter.monthlyLabel}, ${AVA_PLANS.growth.monthlyLabel}, or ${AVA_PLANS.pro.monthlyLabel} a month. Postcards are a ${POSTCARD_SETUP_LABEL} one-time setup plus ${POSTCARD_SIZES['4x6'].unitLabel} or ${POSTCARD_SIZES['6x9'].unitLabel} a card, with printing and postage included.`,
    },
    {
      q: 'How do I get started?',
      a: 'Press the free-7-days button and enter your card on secure checkout. After checkout you fill out a short setup form, and a real person connects your phone number.',
    },
  ];

  const structured = jsonLdGraph([
    {
      '@type': 'Service',
      name: `Front Porch Growth for ${page.name.toLowerCase()}`,
      serviceType: 'Missed-call answering and postcard marketing',
      description: page.description,
      url: absoluteSiteUrl(`/trades/${page.slug}`),
      provider: { '@type': 'Organization', name: 'Front Porch Growth', url: absoluteSiteUrl('/') },
      audience: { '@type': 'BusinessAudience', audienceType: page.name },
    },
    faqNode(faqs),
  ]);

  const label = slug === 'hvac' ? 'HVAC' : page.name.toLowerCase();
  const postcardHref = trade.postcardSlug ? `/postcards/${trade.postcardSlug}` : '/postcards';
  const others = TRADES.filter((t) => t.slug !== slug);

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />

      <section className="page-hero">
        <div className="f-wrap hero-grid" style={{ display: 'grid', gap: 40, alignItems: 'center' }}>
          <div>
            <p className="free-ribbon">First 7 days free</p>
            <span className="pill"><TradeIcon name={trade.icon} size={20} /> For {label}</span>
            <h1>{outcome.h1}</h1>
            <p className="f-lede">{outcome.lede}</p>
            <div className="hero-actions">
              <TrackedCheckoutLink className="btn btn-big" href="/api/checkout?plan=starter" plan="starter">
                Start my free 7 days
              </TrackedCheckoutLink>
              <Link className="link-arrow" href={postcardHref}>
                Or get more calls with postcards <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <TrialNote price={`${AVA_PLANS.starter.monthlyLabel}/month`} />
          </div>
        </div>
      </section>

      <section className="f-section tight bg-paper">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">Calls you’ll stop missing</span>
            <h2>The calls that pay the bills.</h2>
          </div>
          <ul className="call-list">
            {outcome.calls.map((call) => (
              <li key={call}><PhoneCall size={22} aria-hidden="true" /> {call}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="f-section">
        <div className="f-wrap grid c2" style={{ alignItems: 'start' }}>
          <article className="f-card">
            <span className="f-icon"><MessageSquareText size={28} aria-hidden="true" /></span>
            <h3>Answer every call</h3>
            <p>{outcome.receptionist}</p>
            <p><Link className="link-arrow" href={`/ava/${page.dispatchSlug}`}>Read the {label} answering guide <ArrowRight size={18} aria-hidden="true" /></Link></p>
          </article>
          <article className="f-card">
            <span className="f-icon"><Mail size={28} aria-hidden="true" /></span>
            <h3>Get neighbors to call you</h3>
            <p>{outcome.mailer}</p>
            <p><Link className="link-arrow" href={postcardHref}>See postcards for {label} <ArrowRight size={18} aria-hidden="true" /></Link></p>
          </article>
        </div>
      </section>

      <section className="f-section bg-sand">
        <div className="f-wrap proof-grid" style={{ alignItems: 'start' }}>
          <div>
            <span className="f-eyebrow">What you get</span>
            <h2>A text with everything you need to call back.</h2>
            <p style={{ marginTop: 14, color: 'var(--muted)', fontSize: 20 }}>Name, number, and what they need, sent to your phone the moment the call ends.</p>
            <div style={{ marginTop: 24 }}><DemoCallLink /></div>
          </div>
          <div className="proof-card" style={{ alignItems: 'flex-start' }}>
            <SampleLeadText />
            <span className="tag-example">Example text</span>
          </div>
        </div>
      </section>

      <section className="f-section">
        <div className="narrow">
          <div className="section-head">
            <span className="f-eyebrow">Plain answers</span>
            <h2>Good to know.</h2>
          </div>
          <div className="faq">
            {faqs.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="f-section tight bg-paper">
        <div className="f-wrap">
          <div className="section-head" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 30 }}>Work in a different trade?</h2>
          </div>
          <div className="trades">
            {others.map((t) => (
              <Link key={t.slug} className="trade" href={`/trades/${t.slug}`}>
                <span className="f-icon"><TradeIcon name={t.icon} /></span>
                <strong>{t.name}</strong>
                <span className="go">See how it helps <ArrowRight size={18} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-dark final">
        <div className="f-wrap">
          <h2>Never lose another {JOB_LABEL[slug] ?? 'service'} job to voicemail.</h2>
          <p>Your first 7 days are free, with $0 setup.</p>
          <div className="row">
            <TrackedCheckoutLink className="btn btn-big" href="/api/checkout?plan=starter" plan="starter">
              Start my free 7 days
            </TrackedCheckoutLink>
          </div>
          <TrialNote dark center price={`${AVA_PLANS.starter.monthlyLabel}/month`} />
        </div>
      </section>
    </SiteShell>
  );
}
