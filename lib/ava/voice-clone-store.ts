import { createAdminClient } from '@/lib/supabase/admin';
import { VOICE_CLONE_CONSENT_TEXT } from '@/lib/ava/voice-clone-copy';

export type CustomVoiceRecord = {
  custom_voice_id: string | null;
  custom_voice_name: string | null;
  custom_voice_consent_at: string | null;
  custom_voice_pending_delete: string | null;
};

export async function loadCustomVoice(onboardingId: string): Promise<CustomVoiceRecord> {
  const { data, error } = await createAdminClient()
    .from('ava_onboardings')
    .select('custom_voice_id, custom_voice_name, custom_voice_consent_at, custom_voice_pending_delete')
    .eq('id', onboardingId)
    .maybeSingle();
  if (error) {
    console.error('Custom voice could not be loaded', error.message);
    throw new Error('The saved voice clone could not be read right now.');
  }
  const row = data as CustomVoiceRecord | null;
  return {
    custom_voice_id: row?.custom_voice_id?.trim() || null,
    custom_voice_name: row?.custom_voice_name?.trim() || null,
    custom_voice_consent_at: row?.custom_voice_consent_at || null,
    custom_voice_pending_delete: row?.custom_voice_pending_delete?.trim() || null,
  };
}

export async function saveCustomVoice(
  onboardingId: string,
  input: { voiceId: string; voiceName: string; consentIp?: string | null; expectedPreviousId?: string | null },
) {
  const now = new Date().toISOString();
  let query = createAdminClient()
    .from('ava_onboardings')
    .update({
      custom_voice_id: input.voiceId,
      custom_voice_name: input.voiceName,
      custom_voice_consent_at: now,
      custom_voice_consent_text: VOICE_CLONE_CONSENT_TEXT,
      custom_voice_consent_ip: input.consentIp?.trim() || null,
      updated_at: now,
    })
    .eq('id', onboardingId);
  const previous = input.expectedPreviousId?.trim() || '';
  query = previous ? query.eq('custom_voice_id', previous) : query.is('custom_voice_id', null);
  const { data, error } = await query.select('custom_voice_id').maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) {
    throw Object.assign(new Error('Another voice change finished first. Refresh and try again.'), { status: 409 });
  }
}

/** Puts the previously saved clone back after a failed apply, so the live voice id is not lost. */
export async function restoreSavedCustomVoice(
  onboardingId: string,
  previous: CustomVoiceRecord,
  expectedCurrentId: string,
) {
  if (!previous.custom_voice_id) {
    const { data, error } = await createAdminClient()
      .from('ava_onboardings')
      .update({
        custom_voice_id: null,
        custom_voice_name: null,
        custom_voice_consent_at: null,
        custom_voice_consent_text: null,
        custom_voice_consent_ip: null,
        custom_voice_pending_delete: previous.custom_voice_pending_delete,
        updated_at: new Date().toISOString(),
      })
      .eq('id', onboardingId)
      .eq('custom_voice_id', expectedCurrentId)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new Error('The previous voice could not be restored.');
    return;
  }
  await saveCustomVoice(onboardingId, {
    voiceId: previous.custom_voice_id,
    voiceName: previous.custom_voice_name || 'Customer voice',
    expectedPreviousId: expectedCurrentId,
  });
  await setCustomVoicePendingDelete(
    onboardingId,
    previous.custom_voice_pending_delete,
    previous.custom_voice_id,
  );
}

/** Remembers a clone that still needs deletion, only while this request's saved voice is still current. */
export async function setCustomVoicePendingDelete(
  onboardingId: string,
  voiceId: string | null,
  expectedCustomVoiceId: string | null,
) {
  let query = createAdminClient()
    .from('ava_onboardings')
    .update({
      custom_voice_pending_delete: voiceId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', onboardingId);
  query = expectedCustomVoiceId
    ? query.eq('custom_voice_id', expectedCustomVoiceId)
    : query.is('custom_voice_id', null);
  const { data, error } = await query.select('id').maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error('The pending voice cleanup could not be saved.');
}

export async function clearCustomVoice(onboardingId: string) {
  const { error } = await createAdminClient()
    .from('ava_onboardings')
    .update({
      custom_voice_id: null,
      custom_voice_name: null,
      custom_voice_consent_at: null,
      custom_voice_consent_text: null,
      custom_voice_consent_ip: null,
      custom_voice_pending_delete: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', onboardingId);
  if (error) throw new Error(error.message);
}

/** Agent is already on Jen; keep the undeleted clone id so restore can retry without reprovisioning it. */
export async function markCustomVoicePendingDelete(onboardingId: string, voiceId: string) {
  const { error } = await createAdminClient()
    .from('ava_onboardings')
    .update({
      custom_voice_id: null,
      custom_voice_name: null,
      custom_voice_consent_at: null,
      custom_voice_consent_text: null,
      custom_voice_consent_ip: null,
      custom_voice_pending_delete: voiceId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', onboardingId);
  if (error) throw new Error(error.message);
}

export const DESK_CLONE_OWNER_HOUR_LIMIT = 6;
export const DESK_CLONE_INFLIGHT_LIMIT = 2;

export async function reserveDeskVoiceClone(
  onboardingId: string,
): Promise<{ ok: true; id: string } | { ok: false; error: string; status: number }> {
  const { data, error } = await createAdminClient().rpc('reserve_ava_desk_voice_clone', {
    p_onboarding_id: onboardingId,
    p_owner_limit: DESK_CLONE_OWNER_HOUR_LIMIT,
    p_inflight_limit: DESK_CLONE_INFLIGHT_LIMIT,
  });
  if (error) {
    console.error('Desk voice clone reservation failed', error.message);
    return { ok: false, status: 503, error: 'Voice cloning is not available right now.' };
  }
  if (!data || typeof data !== 'string') {
    return { ok: false, status: 429, error: 'A voice clone is already in progress. Wait a moment and try again.' };
  }
  return { ok: true, id: data };
}

export async function attachDeskCloneVoice(reservationId: string, voiceId: string) {
  const { error } = await createAdminClient()
    .from('ava_desk_voice_clones')
    .update({ temp_voice_id: voiceId })
    .eq('id', reservationId);
  if (error) throw new Error(error.message);
}

export async function finishDeskVoiceClone(reservationId: string, status: 'done' | 'failed', deleted: boolean) {
  const patch: Record<string, string | null> = { status };
  if (deleted) patch.voice_deleted_at = new Date().toISOString();
  const { error } = await createAdminClient().from('ava_desk_voice_clones').update(patch).eq('id', reservationId);
  if (error) console.error('Desk voice clone status was not saved', error.message);
}

/** Deletes Desk clones left behind when a request dies before save or cleanup. */
export async function sweepStaleDeskClones(
  deleteVoice: (voiceId: string) => Promise<boolean>,
  findVoiceId: (name: string) => Promise<string | null>,
) {
  const cutoff = new Date(Date.now() - 2 * 60_000).toISOString();
  const supabase = createAdminClient();
  const [{ data: reserved, error: reservedError }, { data: failed, error: failedError }] = await Promise.all([
    supabase
      .from('ava_desk_voice_clones')
      .select('id, onboarding_id, temp_voice_id, status')
      .eq('status', 'reserved')
      .is('voice_deleted_at', null)
      .lt('created_at', cutoff)
      .limit(10),
    supabase
      .from('ava_desk_voice_clones')
      .select('id, onboarding_id, temp_voice_id, status')
      .eq('status', 'failed')
      .is('voice_deleted_at', null)
      .limit(10),
  ]);
  if (reservedError || failedError) {
    console.error('Stale Desk voice cleanup could not load', reservedError?.message || failedError?.message);
    return;
  }
  for (const row of [...(reserved ?? []), ...(failed ?? [])]) {
    const reservationId = String((row as { id: string }).id);
    const onboardingId = String((row as { onboarding_id: string }).onboarding_id);
    let voiceId = String((row as { temp_voice_id?: string | null }).temp_voice_id || '');
    if (!voiceId) {
      const found = await findVoiceId(`desk-${reservationId}`);
      if (found === null) continue;
      voiceId = found;
    }
    if (voiceId) {
      const { data: saved, error: savedError } = await supabase
        .from('ava_onboardings')
        .select('custom_voice_id')
        .eq('id', onboardingId)
        .maybeSingle();
      if (savedError) {
        console.error('Stale Desk voice cleanup could not read the saved clone', savedError.message);
        continue;
      }
      const liveId = String((saved as { custom_voice_id?: string | null } | null)?.custom_voice_id || '');
      if (liveId && liveId === voiceId) {
        await finishDeskVoiceClone(reservationId, 'done', false);
        continue;
      }
      const deleted = await deleteVoice(voiceId);
      if (deleted) await finishDeskVoiceClone(reservationId, 'failed', true);
      continue;
    }
    await finishDeskVoiceClone(reservationId, 'failed', true);
  }
}

export const PREVIEW_EMAIL_HOUR_LIMIT = 2;
export const PREVIEW_IP_WINDOW_LIMIT = 3;
export const PREVIEW_GLOBAL_HOUR_LIMIT = 20;
export const PREVIEW_INFLIGHT_LIMIT = 2;

export async function reserveVoicePreview(input: {
  name: string;
  businessName: string;
  email: string;
  consentIp?: string | null;
}): Promise<{ ok: true; id: string } | { ok: false; error: string; status: number }> {
  const { data, error } = await createAdminClient().rpc('reserve_ava_voice_preview', {
    p_name: input.name,
    p_business_name: input.businessName,
    p_email: input.email,
    p_consent_text: VOICE_CLONE_CONSENT_TEXT,
    p_consent_ip: input.consentIp?.trim() || '',
    p_email_limit: PREVIEW_EMAIL_HOUR_LIMIT,
    p_ip_limit: PREVIEW_IP_WINDOW_LIMIT,
    p_hour_limit: PREVIEW_GLOBAL_HOUR_LIMIT,
    p_inflight_limit: PREVIEW_INFLIGHT_LIMIT,
  });
  if (error) {
    console.error('Voice preview reservation failed', error.message);
    return { ok: false, status: 503, error: 'Voice preview is not available right now.' };
  }
  if (!data || typeof data !== 'string') {
    return { ok: false, status: 429, error: 'Voice preview is busy right now. Try again in a little while.' };
  }
  return { ok: true, id: data };
}

export async function attachPreviewVoice(leadId: string, voiceId: string) {
  const { error } = await createAdminClient()
    .from('ava_voice_preview_leads')
    .update({ temp_voice_id: voiceId })
    .eq('id', leadId);
  if (error) throw new Error(error.message);
}

export async function finishVoicePreview(leadId: string, status: 'done' | 'failed', deleted: boolean) {
  const patch: Record<string, string | null> = { status };
  if (deleted) patch.voice_deleted_at = new Date().toISOString();
  const { error } = await createAdminClient().from('ava_voice_preview_leads').update(patch).eq('id', leadId);
  if (error) console.error('Voice preview status was not saved', error.message);
}

/** Deletes leftover prospect clones from timed-out or failed requests. */
export async function sweepStalePreviewVoices(
  deleteVoice: (voiceId: string) => Promise<boolean>,
  findVoiceId: (name: string) => Promise<string | null>,
) {
  const cutoff = new Date(Date.now() - 2 * 60_000).toISOString();
  const { data, error } = await createAdminClient()
    .from('ava_voice_preview_leads')
    .select('id, temp_voice_id')
    .is('voice_deleted_at', null)
    .lt('created_at', cutoff)
    .limit(10);
  if (error) {
    console.error('Stale voice preview cleanup could not load', error.message);
    return;
  }
  for (const row of data ?? []) {
    const leadId = String((row as { id: string }).id);
    let voiceId = String((row as { temp_voice_id?: string | null }).temp_voice_id || '');
    if (!voiceId) {
      const found = await findVoiceId(`preview-${leadId}`);
      if (found === null) continue;
      voiceId = found;
    }
    if (!voiceId) {
      await finishVoicePreview(leadId, 'failed', true);
      continue;
    }
    const deleted = await deleteVoice(voiceId);
    if (deleted) await finishVoicePreview(leadId, 'failed', true);
  }
}
