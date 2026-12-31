import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { ClosingCards, Crumbs, FaqList, JsonLd } from '@/components/fpg/Blocks';
import styles from '@/components/fpg/fpg.module.css';
import {
  CREATOR_CITY_PAGES,
  CREATOR_PATH,
  creatorCityPath,
  findCreatorLinks,
  getCreatorCityPage,
} from '@/lib/fpg/local-creator-booking';
import { breadcrumbNode } from '@/lib/fpg/seo';
import { faqNode, jsonLdGraph } from '@/lib/ava/structured-data';
import { FRONT_PORCH_GROWTH_ORIGIN, absoluteUrl } from '@/lib/site-url';

type Props = { params: Promise<{ city: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CREATOR_CITY_PAGES.map((page) => ({ city: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const page = getCreatorCityPage(city);
  if (!page) return {};
  const path = creatorCityPath(page.slug);
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, path) },
    openGraph: {
      title: page.title,
      description: page.description,
      url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, path),
      siteName: 'Front Porch Growth',
      type: 'article',
      images: ['/og-default.png'],
    },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: ['/og-default.png'] },
  };
}

export default async function Page({ params }: Props) {
  const { city } = await params;
  const page = getCreatorCityPage(city);
  if (!page) notFound();
  const path = creatorCityPath(page.slug);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Free tools', path: '/free-tools' },
    { name: 'Local creator booking', path: CREATOR_PATH },
    { name: page.city, path },
  ];
  const links = findCreatorLinks(page.city, 'food', 'restaurant');
  const data = jsonLdGraph([
    {
      '@type': 'WebPage',
      name: page.title,
      url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, path),
      description: page.description,
    },
    breadcrumbNode(crumbs),
    faqNode(page.faqs),
  ]);
  return (
    <SuiteShell>
      <JsonLd data={data} />
      <div className={styles.wrap}>
        <Crumbs items={crumbs} />
        <section className={styles.hero}>
          <span className={styles.eyebrow}>{page.eyebrow}</span>
          <h1>{page.h1}</h1>
          <p className={styles.lede}>{page.lede}</p>
          <p className={styles.fine}>
            This guide does not name real creators and does not scrape Instagram, TikTok, or YouTube. After you verify handles yourself, score them in the free{' '}
            <Link href={CREATOR_PATH}>local creator booking tool</Link>.
          </p>
        </section>
        <section className={styles.section}>
          <span className={styles.kicker}>How to search</span>
          <h2 className={styles.h2}>Free searches you can run today</h2>
          <ul className={styles.list}>
            {page.searchNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <ul className={styles.list}>
            {links.map((link) => (
              <li key={link.platform}>
                <a href={link.href} rel="noopener noreferrer" target="_blank">
                  Search {link.platform} for {page.city} food
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.section}>
          <span className={styles.kicker}>Local beats</span>
          <h2 className={styles.h2}>Neighborhoods and queries worth searching</h2>
          <p className={styles.body}>Neighborhoods: {page.neighborhoods.join(', ')}.</p>
          <p className={styles.body}>Queries: {page.queries.join(' · ')}.</p>
        </section>
        <section className={styles.section}>
          <span className={styles.kicker}>Then score</span>
          <h2 className={styles.h2}>Turn the handles into a shortlist</h2>
          <p className={styles.body}>
            Record handle, platform, city, niche, followers, and recent likes or views if the profile shows them. Leave a field blank rather than guessing.
            The tool scores location, niche, and engagement, then writes a copy-only draft that reminds the creator to disclose a sponsored collaboration.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/#gap-report">
              Get My Free Report
            </Link>
            <Link className={styles.secondary} href="/pricing">
              See Services and Prices
            </Link>
          </div>
          <p className={styles.fine}><Link href={CREATOR_PATH} style={{ textDecoration: "underline" }}> Open the free scoring tool </Link></p>
        </section>
        <section className={styles.section}>
          <span className={styles.kicker}>Questions</span>
          <FaqList faqs={page.faqs} />
        </section>
        <section className={styles.section}>
          <span className={styles.kicker}>Other cities</span>
          <ul className={styles.linkList}>
            {CREATOR_CITY_PAGES.filter((item) => item.slug !== page.slug).map((item) => (
              <li key={item.slug}>
                <Link href={creatorCityPath(item.slug)}>{item.h1}</Link>
              </li>
            ))}
            <li>
              <Link href="/local-ad-campaign-builder">Local ad campaign builder</Link>
            </li>
            <li>
              <Link href="/trades">Industries</Link>
            </li>
          </ul>
        </section>
        <ClosingCards />
      </div>
    </SuiteShell>
  );
}
