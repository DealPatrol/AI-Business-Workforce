import { after, NextRequest } from 'next/server';
import {
  finishOverflowRecording,
  handleOverflowRecording,
  overflowEnvFromProcess,
} from '@/lib/twilio/receptionist-overflow';
import { readTwilioRequest, twimlResponse } from '@/lib/twilio/route-helpers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Twilio recordingStatusCallback for overflow voicemail.
 * Fires when the recording is ready, including when the caller hangs up.
 */
export async function POST(req: NextRequest) {
  const twilioReq = await readTwilioRequest(req);
  const result = handleOverflowRecording(twilioReq, overflowEnvFromProcess());
  if (result.status === 200) {
    after(() => finishOverflowRecording(twilioReq));
  }
  return twimlResponse(result);
}
