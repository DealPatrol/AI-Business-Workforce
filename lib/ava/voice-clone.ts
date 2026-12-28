/**
 * Instant Voice Clone helpers for Executive Receptionist.
 * Server-only: the ElevenLabs API key never leaves this module.
 */
import { AVA_VOICE, PREVIOUS_AVA_VOICE_ID } from '@/lib/ava/voice';
export { OWN_VOICE_KEY, VOICE_CLONE_CONSENT_TEXT, VOICE_SAMPLE_SCRIPT } from '@/lib/ava/voice-clone-copy';

const API = 'https://api.elevenlabs.io/v1';

/** Creator plan custom-voice cap. Hitting it returns a clear error instead of a generic failure. */
export const ELEVENLABS_VOICE_SLOT_CAP = 30;

export const VOICE_SAMPLE_MAX_BYTES = 4 * 1024 * 1024;
export const VOICE_SAMPLE_MIN_BYTES = 8_000;
export const VOICE_NAME_MAX = 80;

const VOICE_ID = /^[A-Za-z0-9]{10,40}$/;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i;

const ALLOWED_EXT = new Set(['mp3', 'wav', 'm4a', 'webm', 'mp4', 'mpeg', 'ogg']);
const ALLOWED_MIME = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/webm',
  'audio/ogg',
  'video/webm',
  'application/ogg',
]);

export type VoiceSample = {
  bytes: Uint8Array;
  filename: string;
  mime: string;
};

export type VoiceCloneError = {
  status: number;
  error: string;
};

function apiKey() {
  return process.env.ELEVENLABS_API_KEY?.trim() || '';
}

export function isElevenLabsVoiceId(value: string | null | undefined) {
  return VOICE_ID.test(String(value || '').trim());
}

/** Stock voices that must never be deleted when a customer clone is removed. */
export function isProtectedVoiceId(voiceId: string | null | undefined) {
  const id = String(voiceId || '').trim();
  return !id || id === AVA_VOICE.id || id === PREVIOUS_AVA_VOICE_ID;
}

/** Voice the customer agent should speak with. Custom clone wins; otherwise Jen. */
export function customerAgentVoiceId(customVoiceId?: string | null) {
  const id = String(customVoiceId || '').trim();
  return isElevenLabsVoiceId(id) ? id : AVA_VOICE.id;
}

export function receptionistGreeting(businessName: string) {
  const name = businessName.trim() || 'our office';
  return `Thank you for calling ${name}, this is Ava, the AI receptionist. How can I help you today?`;
}

function extensionOf(filename: string) {
  const leaf = filename.split(/[/\\]/).pop() || '';
  const dot = leaf.lastIndexOf('.');
  return dot >= 0 ? leaf.slice(dot + 1).toLowerCase() : '';
}

function sniffAudio(bytes: Uint8Array) {
  if (bytes.length >= 12) {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const wave = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (riff === 'RIFF' && wave === 'WAVE') return 'wav';
    const ftyp = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
    if (ftyp === 'ftyp') return 'm4a';
  }
  if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return 'webm';
  }
  if (bytes.length >= 3 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return 'mp3';
  if (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) return 'mp3';
  if (bytes.length >= 4 && bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
    return 'ogg';
  }
  return '';
}

export function cleanVoiceName(value: unknown, fallback: string) {
  const cleaned = String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, VOICE_NAME_MAX);
  return cleaned || fallback;
}

export function parseConsent(value: unknown) {
  if (value === true) return true;
  if (typeof value !== 'string') return false;
  return ['on', 'true', '1', 'yes'].includes(value.trim().toLowerCase());
}

export function cleanProspectLead(input: { name?: unknown; businessName?: unknown; email?: unknown }) {
  const name = String(input.name ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const businessName = String(input.businessName ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const email = String(input.email ?? '')
    .trim()
    .toLowerCase();
  if (name.length < 2 || name.length > 80) return { ok: false as const, error: 'Enter your name.' };
  if (businessName.length < 2 || businessName.length > 120) {
    return { ok: false as const, error: 'Enter your business name.' };
  }
  if (!EMAIL.test(email) || email.length > 200) return { ok: false as const, error: 'Enter a valid email.' };
  return { ok: true as const, name, businessName, email };
}

export async function readVoiceSample(file: unknown): Promise<{ ok: true; sample: VoiceSample } | { ok: false; error: string }> {
  if (!file || typeof file !== 'object' || !('arrayBuffer' in file) || !('size' in file)) {
    return { ok: false, error: 'Record a short sample or upload an mp3, wav, m4a, or webm file.' };
  }
  const blob = file as File;
  const size = Number(blob.size) || 0;
  if (size < VOICE_SAMPLE_MIN_BYTES) {
    return { ok: false, error: 'That sample is too short. Read the script for about 30 seconds.' };
  }
  if (size > VOICE_SAMPLE_MAX_BYTES) {
    return { ok: false, error: 'Keep the sample under 4 MB. A 30–60 second clip is enough.' };
  }

  const filename = String(blob.name || 'voice-sample.webm');
  const mime = String(blob.type || '').toLowerCase();
  const ext = extensionOf(filename);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const sniffed = sniffAudio(bytes);
  const typeOk = (mime && ALLOWED_MIME.has(mime)) || (ext && ALLOWED_EXT.has(ext)) || Boolean(sniffed);
  if (!typeOk) {
    return { ok: false, error: 'Upload an mp3, wav, m4a, or webm audio file.' };
  }

  const safeExt = sniffed || (ALLOWED_EXT.has(ext) ? ext : 'webm');
  return {
    ok: true,
    sample: {
      bytes,
      filename: `voice-sample.${safeExt === 'mpeg' ? 'mp3' : safeExt}`,
      mime: mime && ALLOWED_MIME.has(mime) ? mime : `audio/${safeExt === 'mp3' ? 'mpeg' : safeExt}`,
    },
  };
}

function detailText(data: Record<string, unknown>) {
  if (typeof data.detail === 'string') return data.detail;
  if (data.detail && typeof data.detail === 'object') {
    const detail = data.detail as Record<string, unknown>;
    if (typeof detail.message === 'string') return detail.message;
    if (typeof detail.status === 'string') return detail.status;
  }
  if (typeof data.message === 'string') return data.message;
  return '';
}

export function voiceCloneFailure(status: number, data: Record<string, unknown>): VoiceCloneError {
  const detail = detailText(data);
  const haystack = `${detail} ${JSON.stringify(data)}`.toLowerCase();
  if (
    /voice.?limit|maximum.?voice|too many voices|voice.?slot|custom.?voice.?limit|maximum.?number of voices|can(?:no)?t add more voices|reached the limit/.test(
      haystack,
    )
  ) {
    return {
      status: 409,
      error: `Voice slots are full on the ElevenLabs plan (${ELEVENLABS_VOICE_SLOT_CAP} custom voices). Delete an unused clone, or call Cole and we will free a slot, then try again.`,
    };
  }
  if (status === 401 || status === 403) {
    return { status: 503, error: 'Voice cloning is not available right now.' };
  }
  if (status === 429) {
    return { status: 429, error: 'Too many voice requests just now. Wait a minute and try again.' };
  }
  return { status: 503, error: 'The voice sample could not be cloned right now. Try a clearer 30–60 second recording.' };
}

async function elevenJson(path: string, init: RequestInit = {}) {
  const key = apiKey();
  if (!key) throw Object.assign(new Error('ELEVENLABS_API_KEY is not configured.'), { status: 503 });
  const headers = new Headers(init.headers);
  headers.set('xi-api-key', key);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(`${API}${path}`, { ...init, headers, cache: 'no-store' });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const failure = voiceCloneFailure(res.status, data);
    throw Object.assign(new Error(failure.error), failure);
  }
  return data;
}

export function previewVoiceName(leadId: string) {
  return `preview-${leadId}`.slice(0, VOICE_NAME_MAX);
}

export function deskCloneVoiceName(reservationId: string) {
  return `desk-${reservationId}`.slice(0, VOICE_NAME_MAX);
}

/** Returns the voice id, '' when the list loaded and the name is absent, or null when the lookup failed. */
export async function findVoiceIdByName(name: string): Promise<string | null> {
  const key = apiKey();
  if (!key || !name) return null;
  try {
    const res = await fetch(`${API}/voices`, {
      headers: { 'xi-api-key': key },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { voices?: Array<{ voice_id?: string; name?: string }> } | null;
    if (!data || !Array.isArray(data.voices)) return null;
    const match = data.voices.find((voice) => voice.name === name);
    return typeof match?.voice_id === 'string' ? match.voice_id.trim() : '';
  } catch (error) {
    console.error('ElevenLabs voice list could not be read', error);
    return null;
  }
}

export async function cloneVoiceSample(sample: VoiceSample, name: string) {
  const form = new FormData();
  form.set('name', name.slice(0, VOICE_NAME_MAX));
  form.set('description', 'Executive Receptionist customer voice clone');
  form.set('remove_background_noise', 'true');
  const copy = new ArrayBuffer(sample.bytes.byteLength);
  new Uint8Array(copy).set(sample.bytes);
  form.append('files', new Blob([copy], { type: sample.mime }), sample.filename);

  const data = await elevenJson('/voices/add', { method: 'POST', body: form });
  const voiceId = typeof data.voice_id === 'string' ? data.voice_id.trim() : '';
  if (!isElevenLabsVoiceId(voiceId)) {
    throw Object.assign(new Error('ElevenLabs did not return a voice ID.'), { status: 503 });
  }
  if (data.requires_verification === true) {
    await deleteCustomerVoice(voiceId).catch(() => undefined);
    throw Object.assign(
      new Error('This sample needs extra verification before it can be used. Record your own voice and try again.'),
      { status: 409 },
    );
  }
  return voiceId;
}

export async function synthesizeGreeting(voiceId: string, businessName: string) {
  const key = apiKey();
  if (!key) throw Object.assign(new Error('ELEVENLABS_API_KEY is not configured.'), { status: 503 });
  const res = await fetch(`${API}/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: {
      'xi-api-key': key,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: receptionistGreeting(businessName),
      model_id: 'eleven_multilingual_v2',
    }),
    cache: 'no-store',
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const failure = voiceCloneFailure(res.status, data);
    throw Object.assign(new Error(failure.error), failure);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length < 500) {
    throw Object.assign(new Error('The preview greeting could not be generated.'), { status: 503 });
  }
  return buffer;
}

export async function applyVoiceToAgent(agentId: string, voiceId: string) {
  await elevenJson(`/convai/agents/${encodeURIComponent(agentId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ conversation_config: { tts: { voice_id: voiceId } } }),
  });
}

/**
 * Deletes a customer clone. Stock voices (Jen and the previous Sarah) are never deleted.
 * Returns false when ElevenLabs still has the voice, so callers can keep the stored id and retry.
 */
export async function deleteCustomerVoice(voiceId: string | null | undefined) {
  const id = String(voiceId || '').trim();
  if (!isElevenLabsVoiceId(id) || isProtectedVoiceId(id)) return true;
  const key = apiKey();
  if (!key) return false;
  try {
    const res = await fetch(`${API}/voices/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'xi-api-key': key },
      cache: 'no-store',
    });
    if (res.ok || res.status === 404) return true;
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    console.error('Unable to delete ElevenLabs voice clone', res.status, detailText(data));
    return false;
  } catch (error) {
    console.error('Unable to delete ElevenLabs voice clone', error);
    return false;
  }
}

export function previewPayload(audio: Buffer) {
  return {
    mime: 'audio/mpeg',
    audioBase64: audio.toString('base64'),
  };
}
