import { NextRequest, NextResponse } from 'next/server';
import { aiToolSubmissionLead, aiToolSubmissionRow, parseAiToolSubmission } from '@/lib/fpg/ai-tools-submit';
import { GAP_LEAD_FALLBACK, sendGapLead } from '@/lib/fpg/gap-lead';
import { createRateLimiter } from '@/lib/rate-limit';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

/** 5 requests per 10 minutes per IP, same budget as the Gap Report form. */
const takeRequest = createRateLimiter(5, 10 * 60_000);

async function storeForReview(row: ReturnType<typeof aiToolSubmissionRow>) {
  try {
    const admin = createAdminClient();
    const { error } = await admin.from('ai_tool_submissions').insert(row);
    if (error) {
      console.error('ai tool submission insert failed', error);
      return false;
    }
    return true;
  } catch (error) {
    console.error('ai tool submission store unavailable', error);
    return false;
  }
}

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
    const body = (await request.json()) as Record<string, unknown>;
    const parsed = parseAiToolSubmission(body);
    if (!parsed.ok) {
      if (parsed.error === 'honeypot') return NextResponse.json({ received: true, published: false });
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const stored = await storeForReview(aiToolSubmissionRow(parsed.value));
    const emailed = await sendGapLead(aiToolSubmissionLead(parsed.value));

    if (!stored && !emailed.ok) {
      return NextResponse.json(
        { error: emailed.error, emailFallback: emailed.emailFallback || GAP_LEAD_FALLBACK },
        { status: emailed.status },
      );
    }

    return NextResponse.json({ received: true, published: false, stored, emailed: emailed.ok });
  } catch (error) {
    console.error('AI tool submission error', error);
    return NextResponse.json(
      { error: 'Could not send the submission.', emailFallback: GAP_LEAD_FALLBACK },
      { status: 500 },
    );
  }
}
