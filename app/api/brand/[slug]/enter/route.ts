import { NextRequest, NextResponse } from 'next/server';
import { loadBrandBySlug } from '@/lib/white-label/load-brand';
import { WHITE_LABEL_COOKIE, WHITE_LABEL_COOKIE_MAX_AGE } from '@/lib/white-label/cookie';
import { whiteLabelProduct } from '@/lib/white-label/products';
import { absoluteSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

/**
 * Sets the wl_brand cookie and redirects into the product path so login/desk
 * shells can apply the agency brand.
 */
export async function GET(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const productKey = request.nextUrl.searchParams.get('product') || '';
  const brand = await loadBrandBySlug(slug);
  const product = whiteLabelProduct(productKey);

  if (!brand || !product || !brand.enabledProducts.includes(product.key)) {
    return NextResponse.redirect(new URL(`/brand/${encodeURIComponent(slug)}`, request.url), 303);
  }

  const destination = new URL(product.sourcePath, absoluteSiteUrl('/'));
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
