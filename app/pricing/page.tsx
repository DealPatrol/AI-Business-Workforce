import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PostcardPrice, ReceptionistPlans } from '@/components/site/sections';
import { SiteShell } from '@/components/site/SiteChrome';
import { TrialNote } from '@/components/site/TrialNote';
import { AVA_PLANS } from '@/lib/ava/pricing';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { CONTACT_EMAIL } from '@/lib/site-content';

const seo = pageSeo('/pricing');
const title = renderedTitle(seo);
const description = seo.description;

export const metadata: Metadata = {
  title: metadataTitle(seo),
  description,
  alternates: { canonical: '/pricing' },
  openGraph: { title, description, url: '/pricing', siteName: 'Front Porch Growth', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function PricingPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <div className="f-wrap">
          <p className="free-ribbon">First 7 days free</p>
          <h1>Pick a plan. Your first 7 days are free.</h1>
          <p className="f-lede">
            Answer every call with the receptionist, bring in new customers with postcards, or do both.
          </p>
        </div>
      </section>

      <section className="f-section tight bg-paper">
        <div className="f-wrap">
          <div className="section-head">
            <span className="f-eyebrow">Answer every call</span>
            <h2>Executive Receptionist</h2>
            <p>Every plan starts with 7 days free and $0 setup. A card is required to start, and you aren’t charged for 7 days. Plans are {AVA_PLANS.starter.monthlyLabel}, {AVA_PLANS.growth.monthlyLabel}, and {AVA_PLANS.pro.monthlyLabel} a month.</p>
          </div>
          <ReceptionistPlans />
          <TrialNote center />
        </div>
      </section>

      <section className="f-section tight">
        <div className="f-wrap">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <span className="f-eyebrow">Get new customers</span>
            <h2>YardMailer postcards</h2>
          </div>
          <PostcardPrice />
        </div>
      </section>

      <section className="f-section tight bg-paper">
        <div className="narrow" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 32 }}>Not sure which one fits?</h2>
          <p style={{ marginTop: 14, color: 'var(--muted)', fontSize: 20 }}>
            The 7 free days are the easiest way to see it work. Or ask Cole at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
          <p style={{ marginTop: 22 }}>
            <Link className="link-arrow" href="/more-tools">Looking for something else? See more tools <ArrowRight size={18} aria-hidden="true" /></Link>
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
