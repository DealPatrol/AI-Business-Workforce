import { NextRequest, NextResponse } from 'next/server';
import { verifyElevenLabsSignature } from '@/lib/ava/elevenlabs-signature';
import { extractPostCallLead, savePostCallLead } from '@/lib/ava/post-call-lead';
import { fallbackLeadHtml, fallbackLeadSubject } from '@/lib/ava/lead-safety';
import { avaOwnerEmail, escapeHtml, sendResendEmail } from '@/lib/ava/mail';
import { handlePersonalCall, isPersonalAgent } from '@/lib/ava/personal-line';
import { runPersonalTextBack, type PersonalTextBackEnv } from '@/lib/ava/personal-textback';
import { isDemoAgent, runDemoAfterCallSms, type DemoAfterCallEnv } from '@/lib/ava/demo-aftercall-sms';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function readHeader(req: NextRequest, name: string) {
  return req.headers.get(name) || req.headers.get(name.toLowerCase()) || '';
}

export async function POST(req: NextRequest) {
  const secret = process.env.ELEVENLABS_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.error('ELEVENLABS_WEBHOOK_SECRET is not set; rejecting ElevenLabs webhook.');
    return NextResponse.json(
      { error: 'ElevenLabs webhook secret is not configured.' },
      { status: 503 },
    );
  }

  const rawBody = await req.text();
  const signature = readHeader(req, 'elevenlabs-signature');
  if (!verifyElevenLabsSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: 'Invalid ElevenLabs signature.' }, { status: 401 });
  }

  let event: { type?: string };
  try {
    event = JSON.parse(rawBody) as { type?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (event.type !== 'post_call_transcription') {
    return NextResponse.json({ received: true, skipped: event.type || 'unknown' });
  }

  const lead = extractPostCallLead(event);
  if (!lead) {
    return NextResponse.json({ received: true, skipped: 'unreadable' });
  }

  try {
    // Unknown agent ids (public demo, Executive Receptionist, canceled shops) return
    // { skipped: true, reason: 'ignored_agent' } with no lead, email, or SMS.
    // Cole's own phone line (AVA_PERSONAL_AGENT_ID) is not a customer: one email to him, nothing else.
    const result = isPersonalAgent(lead.agentId) ? await handlePersonalCall(event, lead) : await savePostCallLead(lead);
    // Public demo line only: optional after-call texts (off unless AVA_DEMO_AFTERCALL_SMS_ENABLED). Statuses only.
    const demoSms = isDemoAgent(lead.agentId) ? await runDemoAfterCallSms({ lead, event }, process.env as DemoAfterCallEnv) : undefined;
    // Personal line text-back: off unless PERSONAL_LINE_TEXTBACK_ENABLED, needs verbal consent, toll-free sender only.
    const personalTextBack = isPersonalAgent(lead.agentId) ? await runPersonalTextBack({ lead, event }, process.env as PersonalTextBackEnv) : undefined;
    return NextResponse.json({ received: true, ...result, ...(demoSms ? { demo_sms: demoSms } : {}), ...(personalTextBack ? { personal_textback: personalTextBack } : {}) });
  } catch (error) {
    console.error('ElevenLabs post-call webhook failed', error);
    // Keep the lead safe even if every retry fails: email the operator the details now.
    // The 500 below tells ElevenLabs to retry; saving is idempotent, so the owner gets one email.
    const reason = error instanceof Error ? error.message : 'unknown error';
    if (lead.callerPhone || lead.callerName) {
      await sendResendEmail({
        to: avaOwnerEmail(),
        subject: fallbackLeadSubject(lead),
        html: fallbackLeadHtml(lead, reason, escapeHtml),
      }).catch((mailError) => console.error('Fallback lead email failed', mailError instanceof Error ? mailError.message : mailError));
    }
    return NextResponse.json({ error: 'Webhook handling failed.' }, { status: 500 });
  }
}
