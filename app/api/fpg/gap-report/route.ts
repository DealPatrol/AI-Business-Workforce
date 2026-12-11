import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/rate-limit';
import { GAP_LEAD_FALLBACK, gapLeadFields, sendGapLead } from '@/lib/fpg/gap-lead';

/** 5 requests per 10 minutes per IP keeps the inbox from being flooded. */
const takeRequest = createRateLimiter(5, 10 * 60_000);

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const decision = takeRequest(ip);
  if (!decision.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(decision.retryAfterSeconds) } },
    );
  }

  try {
    const body = await request.json();

    if (body.website) {
      return NextResponse.json({ sent: true });
    }

    const fields = gapLeadFields(body);

    if (!fields.business || !fields.contact || !fields.email) {
      return NextResponse.json({ error: 'Business, name, and email are required.' }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }

    const result = await sendGapLead(fields);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, emailFallback: result.emailFallback || GAP_LEAD_FALLBACK },
        { status: result.status },
      );
    }

    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error('Gap Report request error', error);
    return NextResponse.json(
      { error: 'Could not send the request.', emailFallback: GAP_LEAD_FALLBACK },
      { status: 500 },
    );
  }
}
