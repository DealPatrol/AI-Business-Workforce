import { NextRequest } from 'next/server';
import { handleOverflowComplete, overflowEnvFromProcess } from '@/lib/twilio/receptionist-overflow';
import { readTwilioRequest, twimlResponse } from '@/lib/twilio/route-helpers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Twilio <Record action> callback after an overflow voicemail. */
export async function POST(req: NextRequest) {
  const twilioReq = await readTwilioRequest(req);
  return twimlResponse(await handleOverflowComplete(twilioReq, overflowEnvFromProcess()));
}
