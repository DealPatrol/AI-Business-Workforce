import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isPageToken, unlockCookieName, verifyUnlockCookie } from '@/lib/aerial-leads/landing';
import { DEV_FIXTURE_TOKEN, devFixtureEnabled, loadLandingRow } from '@/lib/aerial-leads/landing-server';
import { createRateLimiter } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const bookings = createRateLimiter(5, 60 * 60_000);
const HEADERS = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

/** Book button. Requires the unlock cookie (so: token AND printed code). Stores a request for the crew; sends nothing. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const json = (body: unknown, status: number) => NextResponse.json(body, { status, headers: HEADERS });
  if (!isPageToken(token) || !verifyUnlockCookie(token, request.cookies.get(unlockCookieName(token))?.value)) {
    return json({ error: 'Enter the code on your card first.' }, 403);
  }
  if (!bookings(token).ok) return json({ error: 'Too many requests. Please call us instead.' }, 429);

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = clean(body.name, 80);
  const phone = clean(body.phone, 30);
  const window = clean(body.window, 120);
  const notes = clean(body.notes, 500);
  if (!name) return json({ error: 'Please add your name.' }, 400);
  if (!/^[+()\d\s.-]{7,30}$/.test(phone)) return json({ error: 'Please add a phone number we can reach.' }, 400);

  if (devFixtureEnabled() && token === DEV_FIXTURE_TOKEN) return json({ ok: true, fixture: true }, 200);

  try {
    const db = createAdminClient();
    const hit = await loadLandingRow(token, db);
    if (!hit) return json({ error: 'This page is no longer available.' }, 404);
    const { error } = await db.from('aerial_lead_bookings').insert({
      lead_id: hit.row.id,
      owner_id: hit.ownerId,
      contact_name: name,
      contact_phone: phone,
      preferred_window: window || null,
      notes: notes || null,
      quoted_price_dollars: hit.row.price_dollars,
    });
    if (error) throw new Error(error.message);
    await db.from('aerial_leads').update({ booking_requested_at: new Date().toISOString() }).eq('id', hit.row.id).eq('owner_id', hit.ownerId);
    return json({ ok: true }, 200);
  } catch (error) {
    console.error('aerial booking failed', (error as Error).message);
    return json({ error: 'Could not save your request. Please call us.' }, 502);
  }
}
