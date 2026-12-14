import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { lookupPwScoutSession, PW_SCOUT_START_PATH } from '@/lib/pw-scout/offer';
import { createRateLimiter } from '@/lib/rate-limit';
import { STRIPE_API_VERSION } from '@/lib/stripe-checkout';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const take = createRateLimiter(6, 10 * 60 * 1000);

async function findUserByEmail(admin: SupabaseClient, email: string): Promise<User | null> {
  const perPage = 1000;
  for (let page = 1; page <= 200; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const hit = data.users.find((u) => (u.email || '').toLowerCase() === email);
    if (hit) return hit;
    if (data.users.length < perPage) return null;
  }
  throw new Error('User lookup exceeded page limit');
}

/**
 * Sets up the account after a paid Street Scout + Aerial Leads checkout.
 * The email comes from the paid Checkout Session and is never marked confirmed here, and no
 * password is set: the buyer proves they own the mailbox by opening the sign-in link we email,
 * which lands on /pressure-washing/start, where they can set a password. An existing user keeps
 * their account; the plan is linked to it. Safe to retry: every call re-sends the link.
 */
export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0]?.trim() || 'unknown';
  if (!take(ip).ok) return NextResponse.json({ error: 'Too many tries. Wait a few minutes and try again.' }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { sessionId?: unknown } | null;
  const lookup = await lookupPwScoutSession(typeof body?.sessionId === 'string' ? body.sessionId : null, { apiVersion: STRIPE_API_VERSION });
  if (!lookup.ok) {
    return NextResponse.json({ error: 'We could not confirm the payment for this sign-up. Contact us and we will connect your account.' }, { status: 403 });
  }
  const { email, customerId, subscriptionId } = lookup.session;
  const entitlement = { customer: customerId, subscription: subscriptionId, plan: 'pressure-washing' };

  try {
    const admin = createAdminClient();
    const existing = await findUserByEmail(admin, email);
    if (existing) {
      const { error } = await admin.auth.admin.updateUserById(existing.id, { app_metadata: { ...(existing.app_metadata || {}), pw_scout: entitlement } });
      if (error) throw error;
    } else {
      const { error } = await admin.auth.admin.createUser({
        email,
        email_confirm: false,
        app_metadata: { pw_scout: entitlement },
        user_metadata: { signup_source: 'pw-scout-checkout' },
      });
      if (error) throw error;
    }
    const supabase = await createClient();
    const { error: sendError } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: req.nextUrl.origin + '/auth/callback?next=' + encodeURIComponent(PW_SCOUT_START_PATH) },
    });
    if (sendError) {
      console.error('pw-scout sign-in link failed', sendError.message);
      return NextResponse.json({ error: 'Your account is ready, but the email did not send. Try again in a minute.' }, { status: 502 });
    }
    const note = existing ? ' You already had an account, so your plan is linked to it.' : ' You can set a password on the next page.';
    return NextResponse.json({ message: 'Check ' + email + ' and open the link to confirm your email. It takes you to Start finding leads.' + note });
  } catch (error) {
    console.error('pw-scout sign-up failed', error);
    return NextResponse.json({ error: 'We could not set up your account right now. Try again, or contact us.' }, { status: 502 });
  }
}
