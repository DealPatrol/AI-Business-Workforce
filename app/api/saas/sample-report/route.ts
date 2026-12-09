import { NextResponse, type NextRequest } from 'next/server';
import { PublicFetchError } from '@/lib/prospector/errors';
import { sendGapLead } from '@/lib/fpg/gap-lead';
import { createRateLimiter } from '@/lib/rate-limit';
import { SAAS_SAMPLE_INTEREST } from '@/lib/saas/offer';
import { runSaasSample } from '@/lib/saas/run-sample';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const perIp = createRateLimiter(4, 10 * 60_000);
const perSite = createRateLimiter(3, 10 * 60_000);
const globalLimit = createRateLimiter(60, 60 * 60_000);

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

  // Same honeypot name the other public forms use. Filled field: quiet empty success, no fetch.
  if (clean(body.company_site, 200)) return NextResponse.json({ ok: true, report: null, leadCaptured: false });

  const website = clean(body.url, 300);
  const email = clean(body.email, 254).toLowerCase();
  if (!website || !email) {
    return NextResponse.json({ error: 'Enter the SaaS website and an email address.' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const ipDecision = perIp(clientIp(request));
  if (!ipDecision.ok) return tooMany(ipDecision.retryAfterSeconds);
  const siteKey = website.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
  const siteDecision = perSite(siteKey || website.toLowerCase());
  if (!siteDecision.ok) return tooMany(siteDecision.retryAfterSeconds);
  const globalDecision = globalLimit('saas-sample');
  if (!globalDecision.ok) return tooMany(globalDecision.retryAfterSeconds);

  let report;
  try {
    report = await runSaasSample(website);
  } catch (error) {
    if (error instanceof PublicFetchError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error('saas sample report error', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'We could not finish reading that site. Please try again.' }, { status: 502 });
  }

  let hostname = report.finalUrl;
  try {
    hostname = new URL(report.finalUrl).hostname.replace(/^www\./, '');
  } catch {
    hostname = report.finalUrl.slice(0, 120);
  }
  const topFixes = report.fixes
    .slice(0, 6)
    .map((fix, index) => `${index + 1}. ${fix.label}: ${fix.fix}`)
    .join('\n');
  const lead = await sendGapLead({
    business: hostname.slice(0, 120),
    contact: 'Sample report visitor',
    email,
    phone: '',
    industry: 'Software / SaaS',
    serviceArea: '',
    interest: SAAS_SAMPLE_INTEREST,
    notes: `Source: ${SAAS_SAMPLE_INTEREST}\nWebsite: ${report.finalUrl}\nScore: ${report.score}/100 (${report.grade})\nTop fixes:\n${topFixes || 'None.'}`.slice(0, 2000),
  });

  return NextResponse.json({ ok: true, report, leadCaptured: lead.ok });
}
