import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ClipboardList, FileText, MapPinned, ReceiptText, Star } from 'lucide-react';
import { WaitlistForm } from '@/components/site/WaitlistForm';
import { SiteShell } from '@/components/site/SiteChrome';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';

const seo = pageSeo('/more-tools');
const title = renderedTitle(seo);
const description = seo.description;

export const metadata: Metadata = {
  title: metadataTitle(seo),
  description,
  alternates: { canonical: '/more-tools' },
  openGraph: { title, description, url: '/more-tools', siteName: 'Front Porch Growth', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function MoreToolsPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <div className="f-wrap">
          <span className="f-eyebrow">More tools</span>
          <h1>A few more ways to keep the work coming.</h1>
          <p className="f-lede">
            The receptionist and the postcards are our main tools. When you’re ready for more, here’s what else is on the porch.
          </p>
          <p style={{ marginTop: 22 }}>
            <Link className="link-arrow" href="/#two-ways">Back to the main tools <ArrowRight size={18} aria-hidden="true" /></Link>
          </p>
        </div>
      </section>

      <section className="f-section tight bg-paper">
        <div className="f-wrap grid c3">
          <article className="f-card tool">
            <span className="f-icon"><Star size={28} aria-hidden="true" /></span>
            <h3>ReputationFlow</h3>
            <p>Ask happy customers for a Google review and get help writing the reply. Runs on its own site.</p>
            <div className="meta">
              <span className="price">Free, or $20/month</span>
              <a className="link-arrow" href="https://tryreputationflow.com/tools/qr-code">Get the free review QR <ArrowRight size={18} aria-hidden="true" /></a>
              <Link className="link-arrow" href="/reputation">How it works <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </article>

          <article className="f-card tool">
            <span className="f-icon"><MapPinned size={28} aria-hidden="true" /></span>
            <h3>Lead Scout</h3>
            <p>Search public business listings by trade and city and see names, phone numbers, and map links.</p>
            <div className="meta">
              <span className="price">No separate price</span>
              <Link className="link-arrow" href="/lead-scout">Search a city <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </article>

          <article className="f-card tool">
            <span className="f-icon"><FileText size={28} aria-hidden="true" /></span>
            <h3>Ready-to-copy drafts</h3>
            <p>Six helpers that write an estimate, a review reply, a job ad, a follow-up text, a service-area page, or an invoice reminder. Copy the draft and use it.</p>
            <div className="meta">
              <span className="price">Included on the site</span>
              <Link className="link-arrow" href="/agents">Open the helpers <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </article>

          <article className="f-card tool">
            <span className="f-icon"><ClipboardList size={28} aria-hidden="true" /></span>
            <h3>Lead Finder</h3>
            <p>Turn your website into a list of likely customers, search Google Maps, and draft outreach you approve before anything goes out.</p>
            <div className="meta">
              <span className="price">Sign-in workspace</span>
              <Link className="link-arrow" href="/dashboard/prospector">Sign in to Lead Finder <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </article>

          <article className="f-card tool wide" id="invoicing">
            <span className="soon">Coming soon</span>
            <span className="f-icon" style={{ marginTop: 6 }}><ReceiptText size={28} aria-hidden="true" /></span>
            <h3>Invoicing</h3>
            <p>Estimates and invoices for the jobs your calls and postcards bring in. Join the waiting list and we’ll save your spot.</p>
            <WaitlistForm />
          </article>
        </div>
      </section>
    </SiteShell>
  );
}
