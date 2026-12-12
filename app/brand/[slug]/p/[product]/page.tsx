import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BrandShell } from '@/components/white-label/BrandShell';
import { loadBrandBySlug } from '@/lib/white-label/load-brand';
import { whiteLabelProduct } from '@/lib/white-label/products';
import { brandDisplayName } from '@/lib/white-label/theme';
import { metadataTitle, pageSeo } from '@/lib/seo/pages';
import styles from '../../../brand.module.css';

export const dynamic = 'force-dynamic';

const seo = pageSeo('/brand/[slug]/p/[product]');

type Props = { params: Promise<{ slug: string; product: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, product: productKey } = await params;
  const brand = await loadBrandBySlug(slug);
  const product = whiteLabelProduct(productKey);
  const title = product && brand ? `${product.name} · ${brandDisplayName(brand)}` : seo.title;
  return {
    title: metadataTitle({ title, titleMode: 'template' }),
    description: product?.what || seo.description,
    robots: { index: false, follow: false },
    icons: brand?.faviconUrl ? { icon: brand.faviconUrl } : undefined,
  };
}

export default async function BrandProductPage({ params }: Props) {
  const { slug, product: productKey } = await params;
  const brand = await loadBrandBySlug(slug);
  const product = whiteLabelProduct(productKey);
  if (!brand || !brand.companyName || !product) notFound();
  if (!brand.enabledProducts.includes(product.key)) notFound();

  const enterHref = `/api/brand/${encodeURIComponent(brand.slug)}/enter?product=${encodeURIComponent(product.key)}`;

  return (
    <BrandShell brand={brand}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>{brandDisplayName(brand)}</p>
        <div className={styles.product}>
          <h2>{product.name}</h2>
          <p>{product.what}</p>
          <div className={styles.ctaRow}>
            <Link className={styles.cta} href={enterHref}>
              Open {product.name}
            </Link>
            <Link className={styles.secondary} href={`/brand/${brand.slug}`}>
              All products
            </Link>
          </div>
        </div>
      </div>
    </BrandShell>
  );
}
