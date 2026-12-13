import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BrandShell } from '@/components/white-label/BrandShell';
import { loadBrandBySlug } from '@/lib/white-label/load-brand';
import { whiteLabelProduct } from '@/lib/white-label/products';
import { brandPortalPath } from '@/lib/white-label/store';
import { brandDisplayName } from '@/lib/white-label/theme';
import { metadataTitle, pageSeo } from '@/lib/seo/pages';
import styles from '../brand.module.css';

export const dynamic = 'force-dynamic';

const seo = pageSeo('/brand/[slug]');

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const brand = await loadBrandBySlug(slug);
  const name = brand ? brandDisplayName(brand) : 'Branded portal';
  return {
    title: metadataTitle({ title: name, titleMode: 'template' }),
    description: seo.description,
    robots: { index: false, follow: false },
    icons: brand?.faviconUrl ? { icon: brand.faviconUrl } : undefined,
  };
}

export default async function BrandPortalPage({ params }: Props) {
  const { slug } = await params;
  const brand = await loadBrandBySlug(slug);
  if (!brand || !brand.companyName) notFound();

  const enabled = brand.enabledProducts.map((key) => whiteLabelProduct(key)).filter(Boolean);

  return (
    <BrandShell brand={brand}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>Client portal</p>
        <h1>{brandDisplayName(brand)}</h1>
        <p className={styles.lead}>
          Tools from this portal run under {brandDisplayName(brand)}
          {brand.hidePoweredBy ? '' : ', powered by Front Porch Growth'}.
        </p>

        {enabled.length ? (
          <ul className={styles.grid}>
            {enabled.map((product) =>
              product ? (
                <li key={product.key}>
                  <Link className={styles.card} href={brandPortalPath(brand.slug, product.key)}>
                    <strong>{product.name}</strong>
                    <span>{product.what}</span>
                    <em>Open</em>
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        ) : (
          <p className={styles.empty}>No products are enabled on this brand yet.</p>
        )}

        <p className={styles.footer}>
          {brand.privacyPolicyUrl ? (
            <>
              <a href={brand.privacyPolicyUrl} rel="noreferrer">
                Privacy
              </a>
              {' · '}
            </>
          ) : null}
          {brand.termsUrl ? (
            <a href={brand.termsUrl} rel="noreferrer">
              Terms
            </a>
          ) : null}
          {!brand.hidePoweredBy ? (
            <>
              {(brand.privacyPolicyUrl || brand.termsUrl) ? ' · ' : null}
              <Link href="/">Front Porch Growth</Link>
            </>
          ) : null}
        </p>
      </div>
    </BrandShell>
  );
}
