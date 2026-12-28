import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { AVA_VOICE, PREVIOUS_AVA_VOICE_ID } from '@/lib/ava/voice';
import {
  VOICE_CLONE_CONSENT_TEXT,
  cleanProspectLead,
  customerAgentVoiceId,
  isElevenLabsVoiceId,
  isProtectedVoiceId,
  parseConsent,
  receptionistGreeting,
  voiceCloneFailure,
} from '@/lib/ava/voice-clone';
import { OWN_VOICE_KEY, isPreferredVoiceKey } from '@/lib/ava/voice-options';
import { isEditableAgent, SHARED_AGENT_IDS } from '@/lib/desk/settings';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p: string) => readFileSync(path.join(root, p), 'utf8');

describe('customer voice clone helpers', () => {
  it('keeps Jen unless a real clone id is saved', () => {
    assert.equal(customerAgentVoiceId(null), AVA_VOICE.id);
    assert.equal(customerAgentVoiceId(''), AVA_VOICE.id);
    assert.equal(customerAgentVoiceId('not a voice'), AVA_VOICE.id);
    assert.equal(customerAgentVoiceId('abcdEFGH1234ijklMNOP'), 'abcdEFGH1234ijklMNOP');
  });

  it('never treats stock voices as deletable clones', () => {
    assert.equal(isProtectedVoiceId(AVA_VOICE.id), true);
    assert.equal(isProtectedVoiceId(PREVIOUS_AVA_VOICE_ID), true);
    assert.equal(isProtectedVoiceId('abcdEFGH1234ijklMNOP'), false);
    assert.equal(isElevenLabsVoiceId(AVA_VOICE.id), true);
  });

  it('requires explicit consent and a usable prospect lead', () => {
    assert.equal(parseConsent('true'), true);
    assert.equal(parseConsent('on'), true);
    assert.equal(parseConsent(''), false);
    assert.equal(parseConsent(false), false);
    assert.match(VOICE_CLONE_CONSENT_TEXT, /own voice/);
    assert.equal(cleanProspectLead({ name: 'A', businessName: 'Shop', email: 'a@b.co' }).ok, false);
    const lead = cleanProspectLead({ name: 'Cole', businessName: 'Porchlight', email: 'Cole@Example.com' });
    assert.equal(lead.ok, true);
    if (lead.ok) assert.equal(lead.email, 'cole@example.com');
  });

  it('returns a clear error when ElevenLabs voice slots are full', () => {
    const failure = voiceCloneFailure(400, { detail: { message: 'You have reached the voice limit for your subscription.' } });
    assert.equal(failure.status, 409);
    assert.match(failure.error, /Voice slots are full/);
    assert.match(failure.error, /30/);
  });

  it('builds a short receptionist greeting', () => {
    assert.match(receptionistGreeting('Porchlight Heating'), /Porchlight Heating/);
    assert.match(receptionistGreeting('Porchlight Heating'), /AI receptionist/);
  });

  it('accepts the onboarding own-voice preference', () => {
    assert.equal(OWN_VOICE_KEY, 'own-voice');
    assert.equal(isPreferredVoiceKey('own-voice'), true);
    assert.equal(isPreferredVoiceKey('southern-man'), true);
    assert.equal(isPreferredVoiceKey('celebrity'), false);
  });
});

describe('voice clone safety rails', () => {
  it('never patches shared demo agents from the Desk voice route', () => {
    const route = read('app/api/desk/voice/route.ts');
    assert.match(route, /isEditableAgent/);
    assert.match(route, /onboardingForOwnerEmail/);
    assert.match(route, /deleteCustomerVoice/);
    assert.match(route, /expectedPreviousId/);
    assert.match(route, /withVoiceCloneLock/);
    assert.match(route, /reserveDeskVoiceClone/);
    assert.match(route, /deskCloneVoiceName/);
    assert.match(read('supabase/migrations/20261228210000_ava_desk_voice_clone_guard.sql'), /reserve_ava_desk_voice_clone/);
    for (const id of SHARED_AGENT_IDS) assert.equal(isEditableAgent(id), false, id);
  });

  it('deletes the temporary prospect clone after the preview', () => {
    const route = read('app/api/try-your-voice/route.ts');
    assert.match(route, /finally/);
    assert.match(route, /deleteCustomerVoice\(createdId\)/);
    assert.match(route, /createRateLimiter/);
    assert.match(route, /perIpRequests/);
    assert.match(route, /reserveVoicePreview/);
    assert.match(route, /sweepStalePreviewVoices/);
    assert.match(read('supabase/migrations/20261228190000_ava_voice_preview_guard.sql'), /reserve_ava_voice_preview/);
    assert.match(route, /VOICE_SAMPLE|readVoiceSample/);
    assert.doesNotMatch(route, /ELEVENLABS_API_KEY\s*=/);
  });

  it('preserves a saved clone when provisioning runs again', () => {
    const provisioning = read('lib/ava/provisioning.ts');
    assert.match(provisioning, /customerAgentVoiceId\(details\.customVoiceId\)/);
    assert.match(read('lib/ava/onboarding-store.ts'), /customVoiceId: row\.custom_voice_id/);
    assert.match(read('supabase/migrations/20261228180000_ava_custom_voice.sql'), /custom_voice_id/);
  });

  it('keeps the stored clone id when a voice read or delete fails', () => {
    assert.match(read('lib/ava/voice-clone-store.ts'), /throw new Error\('The saved voice clone could not be read right now.'\)/);
    assert.match(read('lib/ava/voice-clone.ts'), /return false/);
    assert.match(read('app/api/desk/voice/route.ts'), /The clone could not be deleted yet/);
    assert.match(read('lib/ava/booking/owner.ts'), /%\$\{emailPattern\}%/);
    assert.match(read('app/api/desk/voice/route.ts'), /markCustomVoicePendingDelete/);
    assert.match(read('lib/ava/voice-clone.ts'), /return null/);
    assert.match(read('app/api/desk/voice/route.ts'), /restoreSavedCustomVoice/);
    assert.match(read('lib/ava/voice-clone-store.ts'), /preview-\$\{leadId\}/);
    assert.match(read('lib/ava/voice-clone-store.ts'), /found === null/);
    assert.match(read('app/api/desk/voice/route.ts'), /applyVoiceToAgent\(agentId, AVA_VOICE.id\)/);
    assert.match(read('lib/ava/voice-clone-store.ts'), /if \(savedError\)/);
    assert.match(read('lib/ava/voice-clone-store.ts'), /\.eq\('status', 'failed'\)/);
    assert.match(read('app/api/desk/voice/route.ts'), /current && current\.custom_voice_id !== createdId/);
    assert.match(read('lib/ava/voice-clone-store.ts'), /setCustomVoicePendingDelete/);
    assert.match(read('lib/ava/voice-clone-store.ts'), /expectedCustomVoiceId/);
    assert.match(read('app/api/desk/voice/route.ts'), /finishDeskVoiceClone\(reserved\.id, 'failed', false\)/);
  });
});
