import { cookies } from 'next/headers';
import { WHITE_LABEL_COOKIE } from '@/lib/white-label/cookie';
import { loadBrandByOwnerId, loadBrandBySlug } from '@/lib/white-label/load-brand';
import type { WhiteLabelBrand } from '@/lib/white-label/types';

/**
 * Resolve agency branding for a customer-facing product page.
 * Requires the page owner's auth user id. Cookie / ?wl= may only match that
 * owner — they never brand a page that has no owner binding.
 */
export async function resolveProductBrand(options: {
  wl?: string | null;
  ownerId?: string | null;
  productKey?: string | null;
}): Promise<WhiteLabelBrand | null> {
  const ownerId = (options.ownerId || '').trim();
  if (!ownerId) return null;

  const ownerBrand = await loadBrandByOwnerId(ownerId);
  if (!ownerBrand?.companyName) return null;
  const filtered = filterProduct(ownerBrand, options.productKey);
  if (!filtered) return null;

  const fromQuery = (options.wl || '').trim().toLowerCase();
  let fromCookie = '';
  try {
    const jar = await cookies();
    fromCookie = (jar.get(WHITE_LABEL_COOKIE)?.value || '').trim().toLowerCase();
  } catch {
    /* cookies() can throw outside a request */
  }

  const hint = fromQuery || fromCookie;
  if (hint && hint !== ownerBrand.slug) return null;
  return filtered;
}

function filterProduct(brand: WhiteLabelBrand, productKey: string | null | undefined) {
  if (!productKey) return brand;
  if (!brand.enabledProducts.includes(productKey)) return null;
  return brand;
}
