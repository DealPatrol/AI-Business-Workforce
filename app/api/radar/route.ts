import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/rate-limit';
import { maybeRefineRadarReport } from '@/lib/fpg/radar-ai';
import { fetchRadarLiveReviews } from '@/lib/fpg/radar-live';
import {
  assertQuotesAreReal,
  buildRadarReport,
  corpusFromSources,
  parseRadarInput,
  radarInputError,
  radarTeaser,
} from '@/lib/fpg/radar';
import { radarUnlockSecret, readRadarUnlock, sealRadarReport } from '@/lib/fpg/radar-unlock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const perIp = createRateLimiter(8, 10 * 60_000);
const perVisitorBusiness = createRateLimiter(4, 10 * 60_000);
const global = createRateLimiter(80, 60 * 60_000);

function clientIp(request: NextRequest) {
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
}

export async function POST(request: NextRequest) {
  const ipDecision = perIp(clientIp(request));
  if (!ipDecision.ok) {
    return NextResponse.json(
      { error: 'Too many reports just now. Try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(ipDecision.retryAfterSeconds) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Send the form as JSON.' }, { status: 400 });
  }

  if (String(body.company_site ?? '').trim()) {
    return NextResponse.json({ ok: true, teaser: null, blob: null });
  }

  const input = parseRadarInput(body);
  const invalid = radarInputError(input);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const businessDecision = perVisitorBusiness(`${clientIp(request)}:${input.business.toLowerCase()}`);
  if (!businessDecision.ok) {
    return NextResponse.json(
      { error: 'Too many reports for that business just now. Try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(businessDecision.retryAfterSeconds) } },
    );
  }
  const globalDecision = global('all');
  const allowPaidLookups = globalDecision.ok;

  try {
    const live = allowPaidLookups
      ? await fetchRadarLiveReviews(input)
      : { status: 'off' as const, note: 'Live lookup paused after a busy hour. Paste review snippets to continue.', batches: [] };
    let report = buildRadarReport(input, live.batches, {
      liveLookup: live.status,
      liveLookupNote: live.note,
    });
    const corpus = corpusFromSources(input.reviews, live.batches, input.competitorReviews);
    const ownerLive = live.batches
      .filter((batch) => batch.about === 'business')
      .flatMap((batch) => batch.reviews.map((review) => review.text))
      .join('\n');
    if (allowPaidLookups) report = await maybeRefineRadarReport(report, corpus, `${input.reviews}\n${ownerLive}`);
    assertQuotesAreReal(report, corpus);

    const cookie = request.cookies.get('radar_unlock')?.value || '';
    const unlocked = Boolean(readRadarUnlock(cookie));
    const secret = radarUnlockSecret();
    const blob = secret ? sealRadarReport(report, secret) : '';

    return NextResponse.json({
      ok: true,
      teaser: radarTeaser(report),
      blob,
      unlocked,
      report: unlocked ? report : null,
      checkoutConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
    });
  } catch (error) {
    console.error('Radar report error', error);
    return NextResponse.json({ error: 'Could not build that report. Please try again.' }, { status: 500 });
  }
}
