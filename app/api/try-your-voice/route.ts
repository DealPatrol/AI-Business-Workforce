import { NextRequest, NextResponse } from 'next/server';
import { clientIp } from '@/lib/analytics/request-context';
import { avaOwnerEmail, escapeHtml, sendResendEmail } from '@/lib/ava/mail';
import {
  cleanProspectLead,
  cloneVoiceSample,
  deleteCustomerVoice,
  findVoiceIdByName,
  parseConsent,
  previewVoiceName,
  previewPayload,
  readVoiceSample,
  synthesizeGreeting,
} from '@/lib/ava/voice-clone';
import {
  attachPreviewVoice,
  finishVoicePreview,
  reserveVoicePreview,
  sweepStalePreviewVoices,
} from '@/lib/ava/voice-clone-store';
import { createRateLimiter } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const perIpRequests = createRateLimiter(10, 10 * 60_000);

function jsonError(error: unknown, fallback: string) {
  const status = typeof error === 'object' && error && 'status' in error ? Number((error as { status: number }).status) : 503;
  const message = error instanceof Error ? error.message : fallback;
  const safeStatus = status === 409 || status === 429 || status === 400 ? status : 503;
  return NextResponse.json({ error: message || fallback }, { status: safeStatus });
}

/**
 * Prospect self-serve preview: clone, speak a greeting, then delete the temporary ElevenLabs voice
 * so anonymous tries do not burn the 30-voice Creator cap.
 */
export async function POST(request: NextRequest) {
  if (!process.env.ELEVENLABS_API_KEY?.trim()) {
    return NextResponse.json({ error: 'Voice preview is not available right now.' }, { status: 503 });
  }

  const ip = clientIp(request.headers.get('x-forwarded-for')) || 'unknown';
  const requestLimit = perIpRequests(ip);
  if (!requestLimit.ok) {
    return NextResponse.json(
      { error: 'Too many voice previews from this connection. Wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(requestLimit.retryAfterSeconds) } },
    );
  }

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Fill in your details and add a voice sample.' }, { status: 400 });

  if (String(form.get('companyWebsite') || '').trim()) {
    return NextResponse.json({ error: 'Could not create the preview.' }, { status: 400 });
  }

  const lead = cleanProspectLead({
    name: form.get('name'),
    businessName: form.get('businessName'),
    email: form.get('email'),
  });
  if (!lead.ok) return NextResponse.json({ error: lead.error }, { status: 400 });

  if (!parseConsent(form.get('consent'))) {
    return NextResponse.json(
      { error: 'Confirm you are recording your own voice, or that you have the speaker’s written permission.' },
      { status: 400 },
    );
  }

  const sample = await readVoiceSample(form.get('audio'));
  if (!sample.ok) return NextResponse.json({ error: sample.error }, { status: 400 });

  await sweepStalePreviewVoices(deleteCustomerVoice, findVoiceIdByName);
  const reserved = await reserveVoicePreview({
    name: lead.name,
    businessName: lead.businessName,
    email: lead.email,
    consentIp: ip,
  });
  if (!reserved.ok) {
    return NextResponse.json({ error: reserved.error }, { status: reserved.status });
  }

  let createdId = '';
  let deleted = false;
  try {
    createdId = await cloneVoiceSample(sample.sample, previewVoiceName(reserved.id));
    await attachPreviewVoice(reserved.id, createdId);
    const preview = await synthesizeGreeting(createdId, lead.businessName);
    void notifyOwner(lead).catch((error) => console.error('Voice preview owner email failed', error));
    return NextResponse.json({
      ok: true,
      preview: previewPayload(preview),
      note: 'Here is a sample greeting in your voice. This preview clone is deleted right after, so it does not stay on our voice list.',
    });
  } catch (error) {
    console.error('Unable to create prospect voice preview', error);
    return jsonError(error, 'The preview could not be created right now.');
  } finally {
    if (createdId) {
      deleted = (await deleteCustomerVoice(createdId)) || (await deleteCustomerVoice(createdId));
      if (!deleted) console.error('Temporary prospect voice clone was not deleted', createdId);
    }
    await finishVoicePreview(reserved.id, createdId && deleted ? 'done' : 'failed', deleted || !createdId);
  }
}

async function notifyOwner(lead: { name: string; businessName: string; email: string }) {
  if (!process.env.RESEND_API_KEY?.trim()) return;
  const to = avaOwnerEmail();
  await sendResendEmail({
    to,
    subject: `Voice preview: ${lead.businessName}`,
    html: `<p>${escapeHtml(lead.name)} (${escapeHtml(lead.email)}) tried the receptionist in their own voice for ${escapeHtml(lead.businessName)}.</p><p>The temporary ElevenLabs clone was deleted after the preview.</p>`,
    replyTo: lead.email,
  });
}

export async function GET() {
  return NextResponse.json({ error: 'Not found.' }, { status: 404 });
}
