import { NextRequest, NextResponse } from 'next/server';
import { onboardingForOwnerEmail } from '@/lib/ava/booking/owner';
import { AVA_VOICE } from '@/lib/ava/voice';
import {
  applyVoiceToAgent,
  cleanVoiceName,
  cloneVoiceSample,
  customerAgentVoiceId,
  deleteCustomerVoice,
  deskCloneVoiceName,
  findVoiceIdByName,
  parseConsent,
  previewPayload,
  readVoiceSample,
  synthesizeGreeting,
} from '@/lib/ava/voice-clone';
import { withVoiceCloneLock } from '@/lib/ava/voice-clone-lock';
import {
  attachDeskCloneVoice,
  clearCustomVoice,
  finishDeskVoiceClone,
  loadCustomVoice,
  markCustomVoicePendingDelete,
  reserveDeskVoiceClone,
  restoreSavedCustomVoice,
  saveCustomVoice,
  setCustomVoicePendingDelete,
  sweepStaleDeskClones,
} from '@/lib/ava/voice-clone-store';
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
  if (editable) {
    if (!hasKey) return NextResponse.json({ error: 'Voice changes are not available right now.' }, { status: 503 });
    await applyVoiceToAgent(agentId, AVA_VOICE.id);
  }
  const cloneIds = [...new Set([voice.custom_voice_id, voice.custom_voice_pending_delete].filter(Boolean))] as string[];
  const undeleted: string[] = [];
  for (const cloneId of cloneIds) {
    const deleted = (await deleteCustomerVoice(cloneId)) || (await deleteCustomerVoice(cloneId));
    if (!deleted) undeleted.push(cloneId);
  }
  if (undeleted.length) {
    await markCustomVoicePendingDelete(onboarding.id, undeleted[0]);
    if (undeleted[1]) console.error('Additional Desk voice clone was not deleted', undeleted[1]);
    return NextResponse.json(
      {
        error: editable
          ? 'Jen is back on the receptionist, but the clone could not be deleted yet. Try restore again so the voice slot is freed.'
          : 'The clone could not be deleted yet. Try again so the voice slot is freed.',
        pendingDelete: true,
      },
      { status: 503 },
    );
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
      pendingDelete: Boolean(voice.custom_voice_pending_delete),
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

  await sweepStaleDeskClones(deleteCustomerVoice, findVoiceIdByName);
  const reserved = await reserveDeskVoiceClone(onboarding.id);
  if (!reserved.ok) {
    return NextResponse.json({ error: reserved.error }, { status: reserved.status });
  }

  try {
    return await withVoiceCloneLock(onboarding.id, async () => {
      const previous = await loadCustomVoice(onboarding.id);
      let createdId = '';
      let saved = false;
      try {
        createdId = await cloneVoiceSample(sample.sample, deskCloneVoiceName(reserved.id));
        await attachDeskCloneVoice(reserved.id, createdId);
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
            try {
              await restoreSavedCustomVoice(onboarding.id, previous, createdId);
            } catch (restoreError) {
              console.error('Could not roll back the saved voice after a failed apply', restoreError);
            }
            const current = await loadCustomVoice(onboarding.id).catch(() => null);
            if (current && current.custom_voice_id !== createdId) {
              const deleted = (await deleteCustomerVoice(createdId)) || (await deleteCustomerVoice(createdId));
              if (!deleted) console.error('Unused replacement voice clone was not deleted', createdId);
              await finishDeskVoiceClone(reserved.id, 'failed', deleted);
            } else if (current?.custom_voice_id === createdId) {
              await finishDeskVoiceClone(reserved.id, 'done', false);
            } else {
              await finishDeskVoiceClone(reserved.id, 'failed', false);
            }
            throw error;
          }
        }
        const staleIds = [...new Set([previous.custom_voice_id, previous.custom_voice_pending_delete].filter(
          (id): id is string => Boolean(id && id !== createdId),
        ))];
        const undeleted: string[] = [];
        for (const staleId of staleIds) {
          const deleted = (await deleteCustomerVoice(staleId)) || (await deleteCustomerVoice(staleId));
          if (!deleted) {
            undeleted.push(staleId);
            console.error('Previous Desk voice clone was not deleted', staleId);
          }
        }
        await finishDeskVoiceClone(reserved.id, 'done', false);
        try {
          await setCustomVoicePendingDelete(onboarding.id, undeleted[0] || null, createdId);
        } catch (pendingError) {
          console.error('Pending Desk voice cleanup could not be saved', pendingError);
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
        if (createdId && !saved) {
          const deleted = await deleteCustomerVoice(createdId);
          await finishDeskVoiceClone(reserved.id, 'failed', deleted);
        } else if (!createdId) {
          // The request ended, so release the in-flight slot. Sweep still looks up desk-<id> while voice_deleted_at is null.
          await finishDeskVoiceClone(reserved.id, 'failed', false);
        }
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
