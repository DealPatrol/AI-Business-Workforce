import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from '@/components/visibility/visibility.module.css';
import prospect from '@/components/fpg/prospect.module.css';
import {
  AI_ANSWER_GUARANTEE_TEXT,
  CATCH_5_TEXT,
  paymentUrlForPlan,
  PROSPECT_DEMO_LINE,
  PROSPECT_PLANS,
  PROSPECT_SHOPS,
  prospectPageDescription,
  prospectPageTitle,
  prospectShopBySlug,
} from '@/lib/fpg/prospect-pages';

type Params = { slug: string };

export function generateStaticParams() {
  return PROSPECT_SHOPS.map((shop) => ({ slug: shop.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const shop = prospectShopBySlug(slug);
  if (!shop) return { robots: { index: false, follow: false } };
  const title = prospectPageTitle(shop);
  const description = prospectPageDescription(shop);
  return {
    title: { absolute: title },
    description,
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
  };
}

export default async function ProspectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const shop = prospectShopBySlug(slug);
  if (!shop) notFound();

  return (
    <div className={prospect.page}>
      <header className={prospect.header}>
        <Link className={prospect.brand} href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand-header.png"
            alt="Front Porch Growth"
            width={275}
            height={36}
          />
        </Link>
      </header>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <span className={styles.eyebrow}>EXECUTIVE RECEPTIONIST</span>
            <h1 id="hero-title">{shop.name}</h1>
            <p className={styles.lede}>{shop.town}</p>
            <div className={prospect.callWrap}>
              <a className={prospect.callButton} href={PROSPECT_DEMO_LINE.href}>
                Call the demo line {PROSPECT_DEMO_LINE.display}
              </a>
              <p className={prospect.callNote}>The demo answers as {PROSPECT_DEMO_LINE.answersAs}.</p>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="plans-title">
          <span className={styles.eyebrow}>PLANS</span>
          <h2 id="plans-title">Start Core or Elite</h2>
          <p className={styles.sectionLede}>Both plans are month to month, with no setup fee.</p>
          <div className={styles.tiers}>
            {PROSPECT_PLANS.map((plan) => (
              <article
                key={plan.key}
                className={plan.includesGuarantee ? `${styles.tier} ${styles.tierFeatured}` : styles.tier}
                aria-labelledby={`tier-${plan.key}`}
              >
                <h3 id={`tier-${plan.key}`}>{plan.name}</h3>
                <p className={styles.price}>
                  <b>{plan.priceLabel}</b>
                  <span>{plan.period}</span>
                </p>
                <p className={styles.tierWho}>{plan.summary}</p>
                <p className={styles.catchNote}>{CATCH_5_TEXT}</p>
                <div className={prospect.tierActions}>
                  <a className={styles.primary} href={paymentUrlForPlan(plan.key, shop.slug)}>
                    {plan.startLabel}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="guarantee-title">
          <span className={styles.eyebrow}>AI ANSWER GUARANTEE</span>
          <h2 id="guarantee-title">Included with Elite, at no extra charge</h2>
          <div className={prospect.guarantee}>
            <p>{AI_ANSWER_GUARANTEE_TEXT}</p>
          </div>
        </section>
      </main>
      <footer className={prospect.footer}>
        <p>
          Front Porch Growth · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
        </p>
      </footer>
    </div>
  );
}
