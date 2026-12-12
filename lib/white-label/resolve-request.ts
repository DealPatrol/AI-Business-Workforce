import { cookies } from 'next/headers';
import { WHITE_LABEL_COOKIE } from '@/lib/white-label/cookie';
import { loadBrandByOwnerId, loadBrandBySlug } from '@/lib/white-label/load-brand';
import type { WhiteLabelBrand } from '@/lib/white-label/types';

/**
 * Resolve agency branding for a customer-facing product page.
 * When the page has an owner, that owner's brand wins. Cookie / ?wl= only apply
 * when they match that owner, or when there is no owner (e.g. schedule links).
 */
export async function resolveProductBrand(options: {
  wl?: string | null;
  ownerId?: string | null;
  productKey?: string | null;
}): Promise<WhiteLabelBrand | null> {
  const ownerId = (options.ownerId || '').trim();
  const fromQuery = (options.wl || '').trim().toLowerCase();
  let fromCookie = '';
  try {
    const jar = await cookies();
    fromCookie = (jar.get(WHITE_LABEL_COOKIE)?.value || '').trim().toLowerCase();
  } catch {
    /* cookies() can throw outside a request */
  }

  if (ownerId) {
    const ownerBrand = await loadBrandByOwnerId(ownerId);
    if (!ownerBrand?.companyName) return null;
    const filtered = filterProduct(ownerBrand, options.productKey);
    if (!filtered) return null;

    // Explicit ?wl= or cookie may only restyle this page when they name the same agency.
    const hint = fromQuery || fromCookie;
    if (hint && hint !== ownerBrand.slug) return null;
    return filtered;
  }

  const slug = fromQuery || fromCookie;
  if (!slug) return null;
  const brand = await loadBrandBySlug(slug);
  if (!brand?.companyName) return null;
  return filterProduct(brand, options.productKey);
}

function filterProduct(brand: WhiteLabelBrand, productKey: string | null | undefined) {
  if (!productKey) return brand;
  // Empty list means nothing is white-labeled (matches the portal).
  if (!brand.enabledProducts.includes(productKey)) return null;
  return brand;
}
