import { cookies } from 'next/headers';
import { WHITE_LABEL_COOKIE } from '@/lib/white-label/cookie';
import { loadBrandByOwnerId, loadBrandBySlug } from '@/lib/white-label/load-brand';
import type { WhiteLabelBrand } from '@/lib/white-label/types';

/**
 * Resolve agency branding for a customer-facing product page.
 * Preference: explicit ?wl= slug → cookie → product owner_id white-label row
 * (only when that product key is enabled, if productKey is passed).
 */
export async function resolveProductBrand(options: {
  wl?: string | null;
  ownerId?: string | null;
  productKey?: string | null;
}): Promise<WhiteLabelBrand | null> {
  const fromQuery = (options.wl || '').trim().toLowerCase();
  if (fromQuery) {
    const brand = await loadBrandBySlug(fromQuery);
    if (brand && brand.companyName) return filterProduct(brand, options.productKey);
  }

  try {
    const jar = await cookies();
    const fromCookie = (jar.get(WHITE_LABEL_COOKIE)?.value || '').trim().toLowerCase();
    if (fromCookie) {
      const brand = await loadBrandBySlug(fromCookie);
      if (brand && brand.companyName) return filterProduct(brand, options.productKey);
    }
  } catch {
    /* cookies() can throw outside a request — treat as no brand */
  }

  const ownerId = (options.ownerId || '').trim();
  if (ownerId) {
    const brand = await loadBrandByOwnerId(ownerId);
    if (brand && brand.companyName) return filterProduct(brand, options.productKey);
  }

  return null;
}

function filterProduct(brand: WhiteLabelBrand, productKey: string | null | undefined) {
  if (!productKey) return brand;
  if (!brand.enabledProducts.length) return brand;
  if (!brand.enabledProducts.includes(productKey)) return null;
  return brand;
}
