import { NextRequest, NextResponse } from 'next/server';
import { onboardingForOwnerEmail } from '@/lib/ava/booking/owner';
import { AVA_VOICE } from '@/lib/ava/voice';
import {
  applyVoiceToAgent,
  cleanVoiceName,
  cloneVoiceSample,
  customerAgentVoiceId,
  deleteCustomerVoice,
  parseConsent,
  previewPayload,
  readVoiceSample,
  synthesizeGreeting,
} from '@/lib/ava/voice-clone';
import { withVoiceCloneLock } from '@/lib/ava/voice-clone-lock';
import { clearCustomVoice, loadCustomVoice, restoreSavedCustomVoice, saveCustomVoice } from '@/lib/ava/voice-clone-store';
import { clientIp } from '@/lib/analytics/request-context';
import { isEditableAgent } from '@/lib/desk/settings';
import { createRateLimiter } from '@/lib/rate-limit';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const takeClone = createRateLimiter(6, 10 * 60_000);
const takePreview = createRateLimiter(12, 10 * 60_000);

function jsonError(error: unknown, fallback: string) {
  const status = typeof error === 'object' && error && 'status' in error ? Number((error as { status: number }).status) : 503;
  const message = error instanceof Error ? error.message : fallback;
  const safeStatus = status === 409 || status === 429 || status === 400 ? status : 503;
  return NextResponse.json({ error: message || fallback }, { status: safeStatus });
}

async function ownerContext() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;
  if (!user) return { error: NextResponse.json({ error: 'Sign in required.' }, { status: 401 }) };
  const onboarding = await onboardingForOwnerEmail(user.email ?? '');
  if (!onboarding) {
    return { error: NextResponse.json({ error: 'Finish setup before cloning your voice.' }, { status: 404 }) };
  }
  return { user, onboarding };
}

async function restoreDefaultVoice(onboarding: { id: string; elevenlabs_agent_id: string | null }) {
  const agentId = onboarding.elevenlabs_agent_id?.trim() || '';
  const editable = isEditableAgent(agentId);
  const hasKey = Boolean(process.env.ELEVENLABS_API_KEY?.trim());
  const voice = await loadCustomVoice(onboarding.id);
  if (voice.custom_voice_id) {
    const deleted =
      (await deleteCustomerVoice(voice.custom_voice_id)) || (await deleteCustomerVoice(voice.custom_voice_id));
    if (!deleted) {
      return NextResponse.json(
        {
          error: editable
            ? 'The clone could not be deleted yet, so the receptionist was left unchanged. Try restore again.'
            : 'The clone could not be deleted yet. Try again so the voice slot is freed.',
        },
        { status: 503 },
      );
    }
  }
  if (editable) {
    if (!hasKey) return NextResponse.json({ error: 'Voice changes are not available right now.' }, { status: 503 });
    await applyVoiceToAgent(agentId, AVA_VOICE.id);
  }
  await clearCustomVoice(onboarding.id);
  return NextResponse.json({
    ok: true,
    voiceId: null,
    note: editable
      ? 'Your receptionist is back on Jen, the default voice. Your clone was deleted.'
      : 'Clone deleted. Jen stays on the shared demo receptionist until your own Ava goes live.',
  });
}

/** Current custom voice on this owner's receptionist, if any. */
export async function GET() {
  const ctx = await ownerContext();
  if ('error' in ctx && ctx.error) return ctx.error;
  const { onboarding } = ctx as Exclude<typeof ctx, { error: NextResponse }>;
  try {
    const voice = await loadCustomVoice(onboarding.id);
    const agentId = onboarding.elevenlabs_agent_id?.trim() || '';
    return NextResponse.json({
      voiceId: voice.custom_voice_id,
      voiceName: voice.custom_voice_name,
      consentedAt: voice.custom_voice_consent_at,
      defaultVoiceName: 'Jen',
      editable: isEditableAgent(agentId),
      liveVoiceId: customerAgentVoiceId(voice.custom_voice_id),
    });
  } catch (error) {
    console.error('Unable to read Desk voice', error);
    return jsonError(error, 'The saved voice clone could not be read right now.');
  }
}

/**
 * Clones the owner's sample, stores the voice id, and returns a short greeting preview.
 * Shared demo agents are never patched. Previous clones are deleted after the new one is saved.
 */
export async function POST(request: NextRequest) {
  const ctx = await ownerContext();
  if ('error' in ctx && ctx.error) return ctx.error;
  const { user, onboarding } = ctx as Exclude<typeof ctx, { error: NextResponse }>;

  if (!process.env.ELEVENLABS_API_KEY?.trim()) {
    return NextResponse.json({ error: 'Voice cloning is not available right now.' }, { status: 503 });
  }

  const limited = takeClone(user.id || user.email || 'desk');
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Too many voice clones just now. Wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSeconds) } },
    );
  }

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Record a sample or upload an audio file.' }, { status: 400 });
  if (!parseConsent(form.get('consent'))) {
    return NextResponse.json(
      { error: 'Confirm you are recording your own voice, or that you have the speaker’s written permission.' },
      { status: 400 },
    );
  }

  const sample = await readVoiceSample(form.get('audio'));
  if (!sample.ok) return NextResponse.json({ error: sample.error }, { status: 400 });

  const voiceName = cleanVoiceName(form.get('voiceName'), `${onboarding.business_name || 'Customer'} voice`);

  try {
    return await withVoiceCloneLock(onboarding.id, async () => {
      const previous = await loadCustomVoice(onboarding.id);
      let createdId = '';
      let saved = false;
      try {
        createdId = await cloneVoiceSample(sample.sample, voiceName);
        const preview = await synthesizeGreeting(createdId, onboarding.business_name || 'our office');
        await saveCustomVoice(onboarding.id, {
          voiceId: createdId,
          voiceName,
          consentIp: clientIp(request.headers.get('x-forwarded-for')),
          expectedPreviousId: previous.custom_voice_id,
        });
        saved = true;
        const agentId = onboarding.elevenlabs_agent_id?.trim() || '';
        const editable = isEditableAgent(agentId);
        if (editable) {
          try {
            await applyVoiceToAgent(agentId, createdId);
          } catch (error) {
            await restoreSavedCustomVoice(onboarding.id, previous, createdId);
            await deleteCustomerVoice(createdId);
            throw error;
          }
        }
        if (previous.custom_voice_id && previous.custom_voice_id !== createdId) {
          const deleted =
            (await deleteCustomerVoice(previous.custom_voice_id)) ||
            (await deleteCustomerVoice(previous.custom_voice_id));
          if (!deleted) console.error('Previous Desk voice clone was not deleted', previous.custom_voice_id);
        }
        return NextResponse.json({
          ok: true,
          voiceId: createdId,
          voiceName,
          applied: editable,
          preview: previewPayload(preview),
          note: editable
            ? 'Preview ready. Callers will hear this voice on the next call. Restore Jen any time.'
            : 'Preview ready. The clone is saved and goes live on your own receptionist after that agent is ready.',
        });
      } catch (error) {
        if (createdId && !saved) await deleteCustomerVoice(createdId);
        throw error;
      }
    });
  } catch (error) {
    console.error('Unable to clone Desk voice', error);
    return jsonError(error, 'The voice sample could not be cloned right now.');
  }
}

/** Applies the saved clone to this owner's agent, or restores Jen. Shared demo agents stay untouched. */
export async function PUT(request: NextRequest) {
  const ctx = await ownerContext();
  if ('error' in ctx && ctx.error) return ctx.error;
  const { onboarding } = ctx as Exclude<typeof ctx, { error: NextResponse }>;

  const body = (await request.json().catch(() => null)) as { action?: unknown } | null;
  const action = String(body?.action || 'apply');
  const agentId = onboarding.elevenlabs_agent_id?.trim() || '';
  const editable = isEditableAgent(agentId);
  const hasKey = Boolean(process.env.ELEVENLABS_API_KEY?.trim());
  let voice;
  try {
    voice = await loadCustomVoice(onboarding.id);
  } catch (error) {
    console.error('Unable to read Desk voice', error);
    return jsonError(error, 'The saved voice clone could not be read right now.');
  }

  if (action === 'restore') {
    try {
      return await withVoiceCloneLock(onboarding.id, () => restoreDefaultVoice(onboarding));
    } catch (error) {
      console.error('Unable to restore default Desk voice', error);
      return jsonError(error, 'The default voice could not be restored right now.');
    }
  }

  if (!voice.custom_voice_id) {
    return NextResponse.json({ error: 'Clone a voice sample first, then apply it.' }, { status: 400 });
  }
  if (!editable) {
    return NextResponse.json(
      {
        error:
          'Your clone is saved. It goes live on your own receptionist once that agent is ready. Shared demo agents are never changed.',
      },
      { status: 409 },
    );
  }
  if (!hasKey) return NextResponse.json({ error: 'Voice changes are not available right now.' }, { status: 503 });

  try {
    await applyVoiceToAgent(agentId, voice.custom_voice_id);
    return NextResponse.json({
      ok: true,
      voiceId: voice.custom_voice_id,
      note: 'Callers will hear your cloned voice on the next call.',
    });
  } catch (error) {
    console.error('Unable to apply Desk voice', error);
    return jsonError(error, 'The cloned voice could not be applied right now.');
  }
}

/** Regenerates a greeting preview in the saved clone, without using another voice slot. */
export async function PATCH(request: NextRequest) {
  const ctx = await ownerContext();
  if ('error' in ctx && ctx.error) return ctx.error;
  const { user, onboarding } = ctx as Exclude<typeof ctx, { error: NextResponse }>;

  const limited = takePreview(user.id || user.email || 'desk');
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Too many previews just now. Wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSeconds) } },
    );
  }

  let voice;
  try {
    voice = await loadCustomVoice(onboarding.id);
  } catch (error) {
    console.error('Unable to read Desk voice', error);
    return jsonError(error, 'The saved voice clone could not be read right now.');
  }
  if (!voice.custom_voice_id) {
    return NextResponse.json({ error: 'Clone a voice sample first.' }, { status: 400 });
  }
  if (!process.env.ELEVENLABS_API_KEY?.trim()) {
    return NextResponse.json({ error: 'Voice preview is not available right now.' }, { status: 503 });
  }

  try {
    const preview = await synthesizeGreeting(voice.custom_voice_id, onboarding.business_name || 'our office');
    return NextResponse.json({ ok: true, preview: previewPayload(preview) });
  } catch (error) {
    console.error('Unable to preview Desk voice', error);
    return jsonError(error, 'The preview could not be generated right now.');
  }
}

/** Same as restore: delete the clone and put Jen back on an editable agent. */
export async function DELETE() {
  const ctx = await ownerContext();
  if ('error' in ctx && ctx.error) return ctx.error;
  const { onboarding } = ctx as Exclude<typeof ctx, { error: NextResponse }>;
  try {
    return await withVoiceCloneLock(onboarding.id, () => restoreDefaultVoice(onboarding));
  } catch (error) {
    console.error('Unable to delete Desk voice clone', error);
    return jsonError(error, 'The cloned voice could not be deleted right now.');
  }
}
