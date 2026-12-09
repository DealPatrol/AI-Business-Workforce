import { NextRequest, NextResponse } from 'next/server';
import {
  PAGE_COOKIE_MAX_AGE_SECONDS,
  isPageToken,
  pageSecret,
  unlockCookieName,
  unlockCookieValue,
  verifyPageCode,
} from '@/lib/aerial-leads/landing';
import { createRateLimiter } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Per server instance, keyed by token + client. The 128-bit token is the main barrier; this slows code guessing.
const attempts = createRateLimiter(8, 15 * 60_000);

function clientKey(request: NextRequest, token: string): string {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  return `${token}:${ip}`;
}

function back(request: NextRequest, token: string, error?: 'code' | 'wait'): NextResponse {
  const url = new URL(`/c/${token}`, request.url);
  if (error) url.searchParams.set('e', error);
  const res = NextResponse.redirect(url, 303);
  res.headers.set('x-robots-tag', 'noindex, nofollow');
  res.headers.set('cache-control', 'no-store');
  return res;
}

/** POST form: the code printed on the card. Same answer for an unknown token and a wrong code. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isPageToken(token) || !pageSecret()) return new NextResponse('Not found', { status: 404, headers: { 'x-robots-tag': 'noindex' } });

  const decision = attempts(clientKey(request, token));
  if (!decision.ok) return back(request, token, 'wait');

  const form = await request.formData().catch(() => null);
  const code = form?.get('code');
  if (!verifyPageCode(token, code)) return back(request, token, 'code');

  const value = unlockCookieValue(token);
  if (!value) return back(request, token, 'code');
  const res = back(request, token);
  res.cookies.set(unlockCookieName(token), value, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: PAGE_COOKIE_MAX_AGE_SECONDS,
  });
  return res;
}
