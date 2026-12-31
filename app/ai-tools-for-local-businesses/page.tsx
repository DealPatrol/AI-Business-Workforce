import type { Metadata } from 'next';
import Link from 'next/link';
import { AiToolsSlotForm } from '@/components/fpg/AiToolsSlotForm';
import { AiToolsSubmitForm } from '@/components/fpg/AiToolsSubmitForm';
import { JsonLd } from '@/components/fpg/Blocks';
import directory from '@/components/fpg/ai-tools.module.css';
import { SuiteShell } from '@/components/suite/SuiteShell';
import styles from '@/components/visibility/visibility.module.css';
import {
  AI_TOOL_CATEGORIES,
  AI_TOOL_LISTINGS,
  AI_TOOLS_FEATURED_PRICE_LABEL,
  AI_TOOLS_H1,
  AI_TOOLS_PAGE_DESCRIPTION,
  AI_TOOLS_PAGE_TITLE,
  AI_TOOLS_PATH,
  AI_TOOLS_SPONSOR_PRICE_LABEL,
  featuredAiToolListings,
  listingsForCategory,
} from '@/lib/fpg/ai-tools';
import { breadcrumbNode, fpgMetadata } from '@/lib/fpg/seo';
import { jsonLdGraph } from '@/lib/ava/structured-data';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import { absoluteSiteUrl } from '@/lib/site-url';

export const metadata: Metadata = fpgMetadata(AI_TOOLS_PATH);

function listingUrl(href: string) {
  return href.startsWith('http') ? href : absoluteSiteUrl(href);
}

function jsonLd() {
  const url = absoluteSiteUrl(AI_TOOLS_PATH);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'AI tools for local businesses', path: AI_TOOLS_PATH },
  ];
  return jsonLdGraph([
    {
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      name: AI_TOOLS_PAGE_TITLE,
      description: AI_TOOLS_PAGE_DESCRIPTION,
      isPartOf: { '@type': 'WebSite', name: 'Front Porch Growth', url: absoluteSiteUrl('/') },
    },
    {
      '@type': 'ItemList',
      '@id': `${url}#list`,
      name: AI_TOOLS_H1,
      numberOfItems: AI_TOOL_LISTINGS.length,
      itemListElement: AI_TOOL_LISTINGS.map((listing, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: listing.name,
        url: listingUrl(listing.href),
        description: listing.description,
      })),
    },
    breadcrumbNode(crumbs),
  ]);
}

function ToolCard({ listing }: { listing: (typeof AI_TOOL_LISTINGS)[number] }) {
  const external = listing.href.startsWith('http');
  return (
    <article className={styles.card}>
      {listing.featured ? <span className={directory.badge}>FEATURED</span> : null}
      {listing.own && !listing.featured ? <span className={directory.badge}>FRONT PORCH GROWTH</span> : null}
      <h3>{listing.name}</h3>
      <p>{listing.description}</p>
      <p className={directory.toolMeta}>
        <span>Pricing: {listing.pricing}</span>
      </p>
      {external ? (
        <p>
          <a className={directory.outbound} href={listing.href} rel="noopener noreferrer" target="_blank">
            Visit {listing.name} ↗
          </a>
        </p>
      ) : (
        <p>
          <Link className={directory.outbound} href={listing.href}>
            Open {listing.name}
          </Link>
        </p>
      )}
    </article>
  );
}

export default function AiToolsForLocalBusinessesPage() {
  const featured = featuredAiToolListings();
  return (
    <SuiteShell footerMeta="Cole Collins, Front Porch Growth, Hanceville, Alabama. Directory listings are reviewed. Submissions are not auto-published.">
      <JsonLd data={jsonLd()} />
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>PUBLIC DIRECTORY</span>
            <h1 id="hero-title">{AI_TOOLS_H1}</h1>
            <p className={styles.lede}>
              A plain list of tools local service shops actually use: phones, reviews, booking, invoices, content, AI
              search, and CRM. Each card has a short factual note and a link. Third-party prices are listed as “see site”
              unless this site already publishes them.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/#gap-report">
                Get My Free Report
              </Link>
              <Link className={styles.secondary} href="/pricing">
                See Services and Prices
              </Link>
            </div>
            <p className={styles.fine}><a href="#directory" style={{ textDecoration: "underline" }}> Browse the directory </a> {' · '} <a href="#submit" style={{ textDecoration: "underline" }}> Submit a tool </a></p>
            <p className={styles.fine}>
              Free to browse and free to submit. You can ask about featured and sponsor slots. You will not be charged on this page.
            </p>
          </div>
          <div className={styles.demo}>
            <p className={styles.demoTag}>How this list works</p>
            <div className={styles.demoHead}>
              <b>Reviewed listings</b>
              <span>Grouped by the job, not a ranking.</span>
            </div>
            <ul className={styles.demoList}>
              <li>
                Seeded <span>known tools</span>
              </li>
              <li>
                Submit <span>held for review</span>
              </li>
              <li>
                Featured <span>{AI_TOOLS_FEATURED_PRICE_LABEL}</span>
              </li>
              <li>
                Sponsor <span>{AI_TOOLS_SPONSOR_PRICE_LABEL}</span>
              </li>
            </ul>
            <p className={styles.demoNote}>A submitted tool does not appear here until it is reviewed.</p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="related-title">
          <span className={styles.eyebrow}>RELATED ON THIS SITE</span>
          <h2 id="related-title">AI search pages this directory sits next to</h2>
          <p className={styles.sectionLede}>
            If you want the work done, start with{' '}
            <Link href="/ai-search-visibility">AI Search Visibility</Link>, the free{' '}
            <Link href="/who-does-ai-cite">Who does AI cite?</Link> checker, or{' '}
            <Link href="/ai-search-for-saas">AI Search Visibility for Software and SaaS</Link>. Field guides include{' '}
            <Link href="/ai-search-visibility/hvac">HVAC</Link>, <Link href="/ai-search-visibility/plumbing">plumbing</Link>,{' '}
            <Link href="/ai-search-visibility/aeo-vs-seo">AEO vs SEO</Link>, and{' '}
            <Link href="/ai-search-visibility/cost">what AEO costs</Link>. If you already have Search Console data, use the free{' '}
            <Link href="/search-console-action-plan">Search Console action plan</Link>.
          </p>
        </section>

        <section className={styles.section} id="featured" aria-labelledby="featured-title">
          <span className={styles.eyebrow}>FEATURED LISTING</span>
          <h2 id="featured-title">One featured listing on this page</h2>
          <p className={styles.sectionLede}>
            The current featured listing is Front Porch Growth’s own AI Search Visibility service. A paid featured slot is{' '}
            {AI_TOOLS_FEATURED_PRICE_LABEL}, confirmed with you before anything is billed. Ask with the form below. You will not be charged on this page.
          </p>
          <div className={styles.cards}>
            {featured.map((listing) => (
              <ToolCard key={listing.slug} listing={listing} />
            ))}
          </div>
        </section>

        <section className={styles.section} id="sponsor" aria-labelledby="sponsor-title">
          <span className={styles.eyebrow}>SPONSOR SLOT</span>
          <h2 id="sponsor-title">Sponsor slot, {AI_TOOLS_SPONSOR_PRICE_LABEL}</h2>
          <div className={directory.slotGrid}>
            <article className={styles.card}>
              <h3>Available sponsor slot</h3>
              <p>
                One sponsor slot on this directory. Price: {AI_TOOLS_SPONSOR_PRICE_LABEL}. We confirm the listing
                by email before anything is published. No card is taken on this page.
              </p>
              <p>
                <a className={styles.secondary} href="#listing-request">
                  Ask about the sponsor slot
                </a>
              </p>
            </article>
            <article className={styles.card}>
              <h3>Featured listing, {AI_TOOLS_FEATURED_PRICE_LABEL}</h3>
              <p>
                A featured listing is {AI_TOOLS_FEATURED_PRICE_LABEL}, confirmed with you before anything is billed. Use the same form. Existing Front
                Porch Growth service prices and checkout are unchanged.
              </p>
              <p>
                <a className={styles.secondary} href="#listing-request">
                  Ask about a featured listing
                </a>
              </p>
            </article>
          </div>
        </section>

        <section className={styles.section} id="directory" aria-labelledby="directory-title">
          <span className={styles.eyebrow}>THE DIRECTORY</span>
          <h2 id="directory-title">Tools grouped by the job they do</h2>
          <ul className={directory.jump}>
            {AI_TOOL_CATEGORIES.map((category) => (
              <li key={category.id}>
                <a href={`#${category.id}`}>{category.name}</a>
              </li>
            ))}
          </ul>
        </section>

        {AI_TOOL_CATEGORIES.map((category) => (
          <section className={styles.section} id={category.id} key={category.id} aria-labelledby={`${category.id}-title`}>
            <span className={styles.eyebrow}>{category.name.toUpperCase()}</span>
            <h2 id={`${category.id}-title`}>{category.name}</h2>
            <p className={styles.sectionLede}>{category.blurb}</p>
            <div className={styles.cards}>
              {listingsForCategory(category.id).map((listing) => (
                <ToolCard key={listing.slug} listing={listing} />
              ))}
            </div>
          </section>
        ))}

        <section className={styles.section} id="submit" aria-labelledby="submit-title">
          <span className={styles.eyebrow}>FREE SUBMISSION</span>
          <h2 id="submit-title">Submit a tool</h2>
          <p className={styles.sectionLede}>
            Suggest a tool for this directory. The form is free. We store the note for review or email it through the
            same path as the other Front Porch Growth lead forms. We never auto-publish a submission.
          </p>
          <AiToolsSubmitForm />
        </section>

        <section className={styles.closing} id="listing-request" aria-labelledby="listing-title">
          <h2 id="listing-title">Ask about a featured listing or sponsor slot</h2>
          <p>
            Pricing: {AI_TOOLS_FEATURED_PRICE_LABEL} featured, {AI_TOOLS_SPONSOR_PRICE_LABEL} sponsor. Cole replies
            by email. You can also write {FPG_PUBLIC_EMAIL}. You will not be charged on this page.
          </p>
          <div className={styles.closingForm}>
            <AiToolsSlotForm />
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
