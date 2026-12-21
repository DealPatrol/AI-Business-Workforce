import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/rate-limit';
import { sendGapLead } from '@/lib/fpg/gap-lead';
import { radarCheckoutSessionPaid, radarRefreshActiveForEmail } from '@/lib/fpg/radar-checkout';
import {
  openRadarReport,
  radarUnlockCookieName,
  radarUnlockExpiry,
  radarUnlockSecret,
  readRadarUnlock,
  signRadarUnlock,
} from '@/lib/fpg/radar-unlock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const perIp = createRateLimiter(10, 10 * 60_000);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clientIp(request: NextRequest) {
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
}

async function sendRadarRestoreEmail(email: string, token: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || 'https://frontporchgrowth.com').replace(/\/$/, '');
  const link = `${origin}/radar?restore=${encodeURIComponent(token)}`;
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Front Porch Growth <onboarding@resend.dev>',
      to: [email],
      subject: 'Restore your Customer Voice Radar monthly access',
      html: `<p>Use this link within 30 minutes to restore monthly Radar access on this browser:</p><p><a href="${link}">${link}</a></p>`,
    }),
  });
}

function unlockResponse(report: unknown, token: string, maxAgeSeconds: number) {
  const response = NextResponse.json({ ok: true, report });
  if (token) {
    response.cookies.set(radarUnlockCookieName(), token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: maxAgeSeconds,
    });
  }
  return response;
}

export async function POST(request: NextRequest) {
  const ipDecision = perIp(clientIp(request));
  if (!ipDecision.ok) {
    return NextResponse.json({ error: 'Too many unlock attempts. Try again in a few minutes.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Send the form as JSON.' }, { status: 400 });
  }

  const blob = String(body.blob ?? '');
  const secret = radarUnlockSecret();
  const report = openRadarReport(blob, secret);
  if (!report) return NextResponse.json({ error: 'That report expired. Generate it again.' }, { status: 400 });

  const existing = readRadarUnlock(request.cookies.get(radarUnlockCookieName())?.value || '', secret);
  if (existing) return NextResponse.json({ ok: true, report });

  const sessionId = String(body.sessionId ?? '').trim();
  const restoreToken = String(body.restoreToken ?? '').trim();
  const rawEmail = String(body.email ?? '').trim();
  if (!sessionId && !rawEmail && !restoreToken) {
    return NextResponse.json({ error: 'Unlock this report with email or a paid checkout session.' }, { status: 401 });
  }
  if (sessionId) {
    const paid = await radarCheckoutSessionPaid(sessionId);
    if (!paid) return NextResponse.json({ error: 'That checkout session is not paid yet.' }, { status: 402 });
    const exp = radarUnlockExpiry('paid', paid.offer);
    const token = signRadarUnlock({ kind: 'paid', offer: paid.offer, email: paid.email, exp }, secret);
    return unlockResponse(report, token, Math.floor((exp - Date.now()) / 1000));
  }

  if (restoreToken) {
    const restored = readRadarUnlock(restoreToken, secret);
    if (!restored || restored.kind !== 'paid' || restored.offer !== 'refresh') {
      return NextResponse.json({ error: 'That restore link is invalid or expired.' }, { status: 402 });
    }
    const exp = radarUnlockExpiry('paid', 'refresh');
    const token = signRadarUnlock({ kind: 'paid', offer: 'refresh', email: restored.email, exp }, secret);
    return unlockResponse(report, token, Math.floor((exp - Date.now()) / 1000));
  }

  const email = rawEmail.toLowerCase();
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });

  if (body.restore === true) {
    const active = await radarRefreshActiveForEmail(rawEmail);
    if (active) {
      const restoreExp = Date.now() + 30 * 60_000;
      const mailed = signRadarUnlock({ kind: 'paid', offer: 'refresh', email, exp: restoreExp }, secret);
      await sendRadarRestoreEmail(email, mailed).catch((error) => {
        console.error('Radar restore email failed', error);
      });
    }
    return NextResponse.json({
      ok: true,
      pendingRestore: true,
      message: 'If that email has an active monthly refresh, a restore link is on its way. The full report stays locked until that link is used.',
    });
  }

  await sendGapLead({
    business: report.business,
    contact: String(body.contact ?? '').trim().slice(0, 120) || 'Radar visitor',
    email,
    phone: '',
    industry: report.trade,
    serviceArea: report.town,
    interest: 'Customer Voice Radar email unlock',
    notes: `Website: ${report.website || 'not given'}. Source: ${report.source.label}`,
  }).catch((error) => {
    console.error('Radar unlock lead email failed', error);
  });

  const exp = radarUnlockExpiry('email');
  const token = signRadarUnlock({ kind: 'email', exp }, secret);
  return unlockResponse(report, token, Math.floor((exp - Date.now()) / 1000));
}
