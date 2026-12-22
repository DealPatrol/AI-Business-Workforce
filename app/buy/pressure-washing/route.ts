import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Only this funnel is on hold. Existing customer access and other checkouts are untouched.
export function GET() {
  const response = NextResponse.redirect('https://scout.frontporchgrowth.com/', 307);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
