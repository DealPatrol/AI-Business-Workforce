import { NextRequest, NextResponse } from 'next/server';
import { loadBrandBySlug } from '@/lib/white-label/load-brand';
import { WHITE_LABEL_COOKIE, WHITE_LABEL_COOKIE_MAX_AGE } from '@/lib/white-label/cookie';
import { whiteLabelProduct } from '@/lib/white-label/products';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

/**
 * Sets the wl_brand cookie and redirects into the product path on the same host
 * so custom white-label domains keep the brand cookie.
 */
export async function GET(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const productKey = request.nextUrl.searchParams.get('product') || '';
  const brand = await loadBrandBySlug(slug);
  const product = whiteLabelProduct(productKey);

  if (!brand || !product || !brand.enabledProducts.includes(product.key)) {
    return NextResponse.redirect(new URL(`/brand/${encodeURIComponent(slug)}`, request.url), 303);
  }

  // Same-origin redirect so the brand cookie stays on this host (including custom domains).
  const destination = new URL(product.sourcePath, request.url);
  destination.searchParams.set('wl', brand.slug);

  const response = NextResponse.redirect(destination, 303);
  response.cookies.set(WHITE_LABEL_COOKIE, brand.slug, {
    path: '/',
    maxAge: WHITE_LABEL_COOKIE_MAX_AGE,
    sameSite: 'lax',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
  });
  return response;
}
