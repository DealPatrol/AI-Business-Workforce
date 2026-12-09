import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { createAdminClient } from '@/lib/supabase/admin';
import { isPageToken, unlockCookieName, verifyUnlockCookie } from '@/lib/aerial-leads/landing';
import { DEV_FIXTURE_TOKEN, devFixtureEnabled, loadLandingRow } from '@/lib/aerial-leads/landing-server';
import { pageImagesForRow } from '@/lib/aerial-leads/render';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const NOINDEX = { 'x-robots-tag': 'noindex, nofollow' };

function notFound() {
  return new NextResponse('Not found', { status: 404, headers: NOINDEX });
}

async function fixtureImage(kind: 'current' | 'cleaned'): Promise<Buffer> {
  const driveway = kind === 'current' ? '#6f6d66' : '#d9d8d2';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="612" viewBox="0 0 900 612">
  <rect width="900" height="612" fill="#4f8a3f"/>
  <rect x="420" y="40" width="360" height="230" fill="#8b5e3c"/>
  <rect x="140" y="300" width="560" height="120" fill="${driveway}"/>
  <rect x="660" y="270" width="110" height="330" fill="${driveway}"/>
  <text x="24" y="580" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#ffffff">SAMPLE IMAGE (dev fixture)</text>
</svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer();
}

/** Gated image for the landing page. Needs the unlock cookie set after the printed code was entered. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string; kind: string }> }) {
  const { token, kind } = await params;
  if (!isPageToken(token) || (kind !== 'current' && kind !== 'cleaned')) return notFound();
  if (!verifyUnlockCookie(token, request.cookies.get(unlockCookieName(token))?.value)) return notFound();

  try {
    let body: Buffer;
    if (devFixtureEnabled() && token === DEV_FIXTURE_TOKEN) {
      body = await fixtureImage(kind);
    } else {
      const db = createAdminClient();
      const hit = await loadLandingRow(token, db);
      if (!hit) return notFound();
      const images = await pageImagesForRow(hit.row, hit.ownerId, db);
      body = kind === 'current' ? images.current : images.cleaned;
    }
    return new NextResponse(new Uint8Array(body), {
      headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=1800', ...NOINDEX },
    });
  } catch (error) {
    console.error('aerial landing image failed', (error as Error).message);
    return new NextResponse('Image unavailable', { status: 502, headers: NOINDEX });
  }
}
