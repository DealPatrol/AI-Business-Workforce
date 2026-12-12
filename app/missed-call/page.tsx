import { permanentRedirect } from 'next/navigation';

/**
 * The missed-call text-back waitlist page is retired. next.config.ts sends
 * /missed-call to /ai-receptionist-alabama with a 308; this is the fallback.
 */
export default function MissedCallWaitlistPage() {
  permanentRedirect('/ai-receptionist-alabama');
}
