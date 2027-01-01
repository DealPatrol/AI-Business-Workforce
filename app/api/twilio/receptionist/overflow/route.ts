import { NextRequest } from 'next/server';
import {
  handleOverflowIncoming,
  OVERFLOW_COMPLETE_PATH,
  overflowEnvFromProcess,
} from '@/lib/twilio/receptionist-overflow';
import { publicUrl, readTwilioRequest, twimlResponse } from '@/lib/twilio/route-helpers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Twilio Voice Fallback URL for receptionist numbers imported into ElevenLabs.
 * Used when the primary ElevenLabs handler fails. Each call is independent.
 */
export async function POST(req: NextRequest) {
  const twilioReq = await readTwilioRequest(req);
  return twimlResponse(
    await handleOverflowIncoming(
      twilioReq,
      overflowEnvFromProcess(),
      publicUrl(twilioReq, OVERFLOW_COMPLETE_PATH),
    ),
  );
}
