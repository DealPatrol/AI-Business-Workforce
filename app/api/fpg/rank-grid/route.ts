import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { parseRankGridInput, RANK_GRID_FREE_SIZE } from '@/lib/fpg/rank-grid';
import { RankGridError, runRankGrid } from '@/lib/fpg/rank-grid-live';
import { createRateLimiter } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Free 3x3 scans: a few per visitor and a cap for the whole site, so the Maps bill stays small.
const perIp = createRateLimiter(3, 60 * 60_000);
const global = createRateLimiter(60, 60 * 60_000);

function clientIp(request: NextRequest) {
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
}

/** Larger grids are for client reports: they need the operator key set in FPG_RANK_GRID_KEY. */
function hasOperatorKey(request: NextRequest) {
  const expected = process.env.FPG_RANK_GRID_KEY?.trim();
  const given = request.headers.get('x-fpg-grid-key')?.trim() || '';
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  let input;
  try {
    input = parseRankGridInput((await request.json().catch(() => ({}))) as Record<string, unknown>);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Check the form.' }, { status: 400 });
  }

  const operator = hasOperatorKey(request);
  if (input.size > RANK_GRID_FREE_SIZE && !operator) {
    return NextResponse.json(
      { error: 'The free check is a 3 × 3 grid. 5 × 5 and 7 × 7 grids come with the Local Profile plan.', upgrade: '/pricing' },
      { status: 402 },
    );
  }
  if (!operator) {
    const decision = perIp(clientIp(request));
    const site = decision.ok ? global('all') : decision;
    if (!decision.ok || !site.ok) {
      const retry = !decision.ok ? decision.retryAfterSeconds : !site.ok ? site.retryAfterSeconds : 60;
      return NextResponse.json(
        { error: 'You have used the free checks for this hour. Try again later.' },
        { status: 429, headers: { 'Retry-After': String(retry) } },
      );
    }
  }

  try {
    const result = await runRankGrid(input);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof RankGridError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Rank grid failed', error);
    return NextResponse.json({ error: 'The check did not finish. Try again in a minute.' }, { status: 500 });
  }
}
