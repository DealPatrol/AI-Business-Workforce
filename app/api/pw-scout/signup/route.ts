import { NextRequest, NextResponse } from 'next/server';
import { lookupPwScoutSession, PW_SCOUT_START_PATH } from '@/lib/pw-scout/offer';
import { createRateLimiter } from '@/lib/rate-limit';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const take = createRateLimiter(8, 10 * 60 * 1000);
const LOGIN = '/login?next=' + encodeURIComponent(PW_SCOUT_START_PATH);

/**
 * Creates the customer's account after a paid Street Scout + Aerial Leads checkout.
 * The email always comes from the verified Checkout Session, never from the form.
 * mode "password": create a confirmed user with that password and sign them in.
 * mode "link": email a one-time sign-in link for that email.
 */
export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0]?.trim() || 'unknown';
  const limit = take(ip);
  if (!limit.ok) return NextResponse.json({ error: 'Too many tries. Wait a few minutes and try again.' }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { sessionId?: unknown; password?: unknown; mode?: unknown } | null;
  const lookup = await lookupPwScoutSession(typeof body?.sessionId === 'string' ? body.sessionId : null);
  if (!lookup.ok) {
    return NextResponse.json({ error: 'We could not confirm the payment for this sign-up link. Sign in or contact us and we will sort it out.' }, { status: 403 });
  }
  const { email, customerId, subscriptionId } = lookup.session;

  if (body?.mode === 'link') {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true, emailRedirectTo: req.nextUrl.origin + '/auth/callback?next=' + encodeURIComponent(PW_SCOUT_START_PATH) },
      });
      if (error) throw error;
      return NextResponse.json({ message: 'Check ' + email + ' for your sign-in link. It opens your first step.' });
    } catch (error) {
      console.error('pw-scout link sign-up failed', error);
      return NextResponse.json({ error: 'We could not send the link right now. Try the password option.' }, { status: 502 });
    }
  }

  const password = typeof body?.password === 'string' ? body.password : '';
  if (password.length < 8 || password.length > 72) {
    return NextResponse.json({ error: 'Use a password with 8 to 72 characters.' }, { status: 400 });
  }
  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { pw_scout: { customer: customerId, subscription: subscriptionId, plan: 'pressure-washing' } },
      user_metadata: { signup_source: 'pw-scout-checkout' },
    });
    if (error) {
      if (/already|registered|exists/i.test(error.message)) {
        return NextResponse.json({ error: 'You already have an account with ' + email + '. Sign in to continue.', login: LOGIN }, { status: 409 });
      }
      throw error;
    }
    const supabase = await createClient();
    const signIn = await supabase.auth.signInWithPassword({ email, password });
    if (signIn.error) return NextResponse.json({ next: LOGIN });
    return NextResponse.json({ next: PW_SCOUT_START_PATH });
  } catch (error) {
    console.error('pw-scout sign-up failed', error);
    return NextResponse.json({ error: 'We could not create your account right now. Try the email-link option or contact us.' }, { status: 502 });
  }
}
