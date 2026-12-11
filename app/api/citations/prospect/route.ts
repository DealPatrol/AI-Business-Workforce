import { NextResponse, type NextRequest } from 'next/server';
import { CITATION_INTEREST } from '@/lib/citations/offer';
import { citationLeadNotes } from '@/lib/citations/report';
import { runCitationCheck } from '@/lib/citations/run';
import { GAP_LEAD_FALLBACK, sendGapLead } from '@/lib/fpg/gap-lead';
import { PublicFetchError } from '@/lib/prospector/errors';
import { createRateLimiter } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const perIp = createRateLimiter(4, 10 * 60_000);
const perBusiness = createRateLimiter(3, 10 * 60_000);
const globalLimit = createRateLimiter(40, 60 * 60_000);

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

function clean(value: unknown, max: number) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function clientIp(request: NextRequest) {
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
}

function tooMany(seconds: number) {
  return NextResponse.json(
    { error: `Lots of checks just now. Please try again in about ${Math.max(1, Math.ceil(seconds / 60))} minute${seconds > 60 ? 's' : ''}.` },
    { status: 429, headers: { 'Retry-After': String(seconds) } },
  );
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Send the form as JSON.' }, { status: 400 });
  }

  // Same honeypot the other public forms use. A filled field gets a quiet success and no fetch.
  if (clean(body.company_site, 200)) return NextResponse.json({ ok: true, report: null, leadCaptured: false });

  const business = clean(body.business, 120);
  const trade = clean(body.trade, 60);
  const town = clean(body.town, 80);
  const website = clean(body.website, 300);
  const contact = clean(body.contact, 120);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 40);

  if (!business || !trade || !town || !contact || !email) {
    return NextResponse.json({ error: 'Enter the business, trade, town, your name, and an email.' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const ipDecision = perIp(clientIp(request));
  if (!ipDecision.ok) return tooMany(ipDecision.retryAfterSeconds);
  const businessKey = `${business}|${town}`.toLowerCase();
  const businessDecision = perBusiness(businessKey);
  if (!businessDecision.ok) return tooMany(businessDecision.retryAfterSeconds);
  const globalDecision = globalLimit('citation-prospecting');
  if (!globalDecision.ok) return tooMany(globalDecision.retryAfterSeconds);

  let report;
  try {
    report = await runCitationCheck({ business, trade, town, website, contactName: contact });
  } catch (error) {
    if (error instanceof PublicFetchError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error('citation prospect error', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'We could not finish that check. Please try again.' }, { status: 502 });
  }

  const lead = await sendGapLead({
    business,
    contact,
    email,
    phone,
    industry: trade,
    serviceArea: town,
    interest: CITATION_INTEREST,
    notes: citationLeadNotes(report),
  });

  return NextResponse.json({
    ok: true,
    report,
    leadCaptured: lead.ok,
    emailFallback: lead.ok ? null : lead.emailFallback || GAP_LEAD_FALLBACK,
  });
}
