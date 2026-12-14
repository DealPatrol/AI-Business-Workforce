import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { currentClaim } from '@/lib/pw-scout/account';
import { PW_CLAIM_COOKIE, setSubscriptionMetadata } from '@/lib/pw-scout/claim';
import { PW_SCOUT_START_PATH } from '@/lib/pw-scout/offer';
import { createRateLimiter } from '@/lib/rate-limit';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const take = createRateLimiter(8, 10 * 60 * 1000);
const LOGIN = '/login?next=' + encodeURIComponent(PW_SCOUT_START_PATH);

async function findUserIdByEmail(admin: SupabaseClient, email: string) {
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const hit = data.users.find((u) => (u.email || '').toLowerCase() === email);
    if (hit) return hit;
    if (data.users.length < 1000) return null;
  }
  return null;
}

/**
 * Creates (or links) the customer's account after a paid Street Scout + Aerial Leads checkout.
 * Needs the one-time httpOnly claim cookie set by /api/pw-scout/claim. The email always comes from
 * the paid Checkout Session. mode "password" signs them in; mode "link" emails a sign-in link.
 */
export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0]?.trim() || 'unknown';
  if (!take(ip).ok) return NextResponse.json({ error: 'Too many tries. Wait a few minutes and try again.' }, { status: 429 });

  const claim = await currentClaim();
  if (!claim.ok) {
    const msg = claim.reason === 'claimed' ? 'Your account is already set up. Sign in to continue.' : 'We could not confirm the payment for this sign-up. Sign in or contact us and we will connect your account.';
    return NextResponse.json({ error: msg, login: LOGIN }, { status: 403 });
  }
  const { email, customerId, subscriptionId } = claim.session;
  const body = (await req.json().catch(() => null)) as { password?: unknown; mode?: unknown } | null;
  const linkMode = body?.mode === 'link';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!linkMode && (password.length < 8 || password.length > 72)) {
    return NextResponse.json({ error: 'Use a password with 8 to 72 characters.' }, { status: 400 });
  }
  const entitlement = { customer: customerId, subscription: subscriptionId, plan: 'pressure-washing' };

  try {
    const admin = createAdminClient();
    let userId = '';
    let existed = false;
    const created = await admin.auth.admin.createUser({
      email,
      ...(linkMode ? {} : { password }),
      email_confirm: true,
      app_metadata: { pw_scout: entitlement },
      user_metadata: { signup_source: 'pw-scout-checkout' },
    });
    if (created.error) {
      if (!/already|registered|exists/i.test(created.error.message)) throw created.error;
      const existing = await findUserIdByEmail(admin, email);
      if (!existing) throw created.error;
      existed = true;
      userId = existing.id;
      await admin.auth.admin.updateUserById(userId, { app_metadata: { ...(existing.app_metadata || {}), pw_scout: entitlement } });
    } else {
      userId = created.data.user?.id || '';
    }
    if (userId) await setSubscriptionMetadata(subscriptionId, { pw_account_user: userId }).catch(() => false);

    const done = (payload: Record<string, string>, status = 200) => {
      const res = NextResponse.json(payload, { status });
      res.cookies.set(PW_CLAIM_COOKIE, '', { path: '/', maxAge: 0 });
      return res;
    };
    if (existed && !linkMode) return done({ error: 'You already have an account with ' + email + '. Your plan is linked to it. Sign in to continue.', login: LOGIN }, 409);
    const supabase = await createClient();
    if (linkMode) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: req.nextUrl.origin + '/auth/callback?next=' + encodeURIComponent(PW_SCOUT_START_PATH) },
      });
      if (error) console.error('pw-scout link send failed', error.message);
      return done({ message: 'Check ' + email + ' for your sign-in link. It opens your first step.' });
    }
    const signIn = await (supabase as SupabaseClient).auth.signInWithPassword({ email, password });
    return done({ next: signIn.error ? LOGIN : PW_SCOUT_START_PATH });
  } catch (error) {
    console.error('pw-scout sign-up failed', error);
    return NextResponse.json({ error: 'We could not create your account right now. Try again, or contact us.' }, { status: 502 });
  }
}
