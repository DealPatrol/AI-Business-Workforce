import { createAdminClient } from '@/lib/supabase/admin';
import { VOICE_CLONE_CONSENT_TEXT } from '@/lib/ava/voice-clone-copy';

export type CustomVoiceRecord = {
  custom_voice_id: string | null;
  custom_voice_name: string | null;
  custom_voice_consent_at: string | null;
};

export async function loadCustomVoice(onboardingId: string): Promise<CustomVoiceRecord> {
  const { data, error } = await createAdminClient()
    .from('ava_onboardings')
    .select('custom_voice_id, custom_voice_name, custom_voice_consent_at')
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

export async function clearCustomVoice(onboardingId: string) {
  const { error } = await createAdminClient()
    .from('ava_onboardings')
    .update({
      custom_voice_id: null,
      custom_voice_name: null,
      custom_voice_consent_at: null,
      custom_voice_consent_text: null,
      custom_voice_consent_ip: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', onboardingId);
  if (error) throw new Error(error.message);
}

export async function saveVoicePreviewLead(input: {
  name: string;
  businessName: string;
  email: string;
  consentIp?: string | null;
}) {
  try {
    const { error } = await createAdminClient().from('ava_voice_preview_leads').insert({
      name: input.name,
      business_name: input.businessName,
      email: input.email,
      consent_at: new Date().toISOString(),
      consent_text: VOICE_CLONE_CONSENT_TEXT,
      consent_ip: input.consentIp?.trim() || null,
    });
    if (error) console.error('Voice preview lead was not saved', error.message);
  } catch (error) {
    console.error('Voice preview lead was not saved', error);
  }
}
