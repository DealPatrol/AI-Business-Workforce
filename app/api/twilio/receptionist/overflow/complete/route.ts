import { after, NextRequest } from 'next/server';
import {
  finishOverflowComplete,
  handleOverflowComplete,
  overflowEnvFromProcess,
} from '@/lib/twilio/receptionist-overflow';
import { readTwilioRequest, twimlResponse } from '@/lib/twilio/route-helpers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Twilio <Record action> callback after an overflow voicemail. */
export async function POST(req: NextRequest) {
  const twilioReq = await readTwilioRequest(req);
  const result = handleOverflowComplete(twilioReq, overflowEnvFromProcess());
  if (result.status === 200) {
    after(() => finishOverflowComplete(twilioReq));
  }
  return twimlResponse(result);
}
