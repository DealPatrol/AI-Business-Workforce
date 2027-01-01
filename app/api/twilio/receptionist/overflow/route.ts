import { after, NextRequest } from 'next/server';
import {
  finishOverflowIncoming,
  handleOverflowIncoming,
  OVERFLOW_COMPLETE_PATH,
  OVERFLOW_RECORDING_PATH,
  overflowEnvFromProcess,
} from '@/lib/twilio/receptionist-overflow';
import { publicUrl, readTwilioRequest, twimlResponse } from '@/lib/twilio/route-helpers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Twilio Voice Fallback URL for receptionist numbers imported into ElevenLabs.
 * Used when the primary ElevenLabs handler fails. Each call is independent.
 * Returns voicemail TwiML immediately; owner notify and lead save run after the response.
 */
export async function POST(req: NextRequest) {
  const twilioReq = await readTwilioRequest(req);
  const env = overflowEnvFromProcess();
  const result = handleOverflowIncoming(
    twilioReq,
    env,
    publicUrl(twilioReq, OVERFLOW_COMPLETE_PATH),
    publicUrl(twilioReq, OVERFLOW_RECORDING_PATH),
  );
  if (result.status === 200) {
    after(() => finishOverflowIncoming(twilioReq));
  }
  return twimlResponse(result);
}
