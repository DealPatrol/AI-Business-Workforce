import Link from 'next/link';
import type { ReactNode } from 'react';
import type { WhiteLabelBrand } from '@/lib/white-label/types';
import { brandDisplayName } from '@/lib/white-label/theme';

/** Nav / header brand link for public product pages. */
export function BrandMark({
  brand,
  href = '/',
  className,
  fallback,
  /** When true and the brand has no logo, keep the product’s own label (e.g. contractor name on QR pages). */
  keepFallbackLabel = false,
}: {
  brand: WhiteLabelBrand | null;
  href?: string;
  className?: string;
  fallback: ReactNode;
  keepFallbackLabel?: boolean;
}) {
  if (!brand) {
    return (
      <Link href={href} className={className}>
        {fallback}
      </Link>
    );
  }

  const name = brandDisplayName(brand);
  const portal = `/brand/${brand.slug}`;
  return (
    <Link href={portal} className={className} style={{ color: 'var(--wl-primary, inherit)' }}>
      {brand.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoUrl} alt={name} style={{ maxHeight: 28, maxWidth: 150, objectFit: 'contain', display: 'block' }} />
      ) : keepFallbackLabel ? (
        fallback
      ) : (
        name
      )}
    </Link>
  );
}

export function brandFinePrint(brand: WhiteLabelBrand | null, platformLine: string) {
  if (!brand) return platformLine;
  if (brand.hidePoweredBy) return '';
  return `Online tools by ${brandDisplayName(brand)}.`;
}
