import { loadBrandByOwnerId } from '@/lib/white-label/load-brand';
import type { WhiteLabelBrand } from '@/lib/white-label/types';

/**
 * Resolve agency branding for a customer-facing product page.
 * Requires the page owner's auth user id. Cookie / ?wl= never override or
 * suppress that owner's brand (a leftover foreign cookie must not strip logos).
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
  return filterProduct(ownerBrand, options.productKey);
}

function filterProduct(brand: WhiteLabelBrand, productKey: string | null | undefined) {
  if (!productKey) return brand;
  if (!brand.enabledProducts.includes(productKey)) return null;
  return brand;
}
