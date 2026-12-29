import { photoQuoteEnabled } from './flag';
import { createMissedCallQuote, photoQuotePaths } from './flow';
import type { PreparePhotoQuote } from '../twilio/missed-call';

/**
 * Missed-call hook. The voice handler calls this only when PHOTO_QUOTE_ENABLED is on.
 * It stores a quote and returns the upload link for the caller and the review link for the owner.
 * It does not send the text itself.
 */
export const preparePhotoQuoteForMissedCall: PreparePhotoQuote = async ({ caller, env }) => {
  if (!photoQuoteEnabled(env)) return null;
  const quoteEnv = env as Record<string, string | undefined>;
  const quote = createMissedCallQuote(caller, quoteEnv);
  const paths = photoQuotePaths(quote, quoteEnv);
  return {
    callerBody: `Sorry we missed your call. Upload photos of the job and we'll draft an estimate: ${paths.upload} Reply STOP to opt out.`,
    ownerNote: `Photo estimate to review: ${paths.owner}`,
  };
};
