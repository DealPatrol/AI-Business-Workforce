import { NextResponse } from 'next/server';
import { createAdminClient, isSupabaseConfigured } from '@/lib/supabase/admin';
import { checkoutMode, createTestCheckout } from '@/lib/crew-service/checkout';
import { parseCrewSignup } from '@/lib/crew-service/signup';
import { createRateLimiter } from '@/lib/rate-limit';
import { getSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const limiter = createRateLimiter(5, 60 * 60_000);

/**
 * Records a crew's interest in the monthly scan-and-postcard service.
 * Checkout is a placeholder: it only creates a Stripe session when CREW_SERVICE_STRIPE_TEST_KEY (sk_test_...) is set.
 * No live Stripe key is ever read, and nothing is charged.
 */
export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!limiter(ip).ok) return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });

  let input;
  try {
    input = parseCrewSignup(await request.json().catch(() => ({})));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Signups are not open yet.' }, { status: 503 });

  const mode = checkoutMode();
  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from('crew_service_signups')
      .insert({
        business_name: input.businessName,
        contact_name: input.contactName,
        email: input.email,
        phone: input.phone,
        town: input.town,
        tier: input.tier,
        notes: input.notes || null,
        checkout_mode: mode,
      })
      .select('id')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'insert failed');

    if (mode === 'stripe_test') {
      const session = await createTestCheckout({ tier: input.tier, email: input.email, origin: getSiteUrl(), signupId: data.id });
      await db.from('crew_service_signups').update({ checkout_session_id: session.id }).eq('id', data.id);
      return NextResponse.json({ ok: true, mode, checkoutUrl: session.url });
    }
    return NextResponse.json({ ok: true, mode });
  } catch (error) {
    console.error('crew signup failed', (error as Error).message);
    return NextResponse.json({ error: 'Could not save your request. Please try again.' }, { status: 502 });
  }
}
