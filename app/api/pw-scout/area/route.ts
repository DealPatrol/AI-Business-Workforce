import { NextRequest, NextResponse } from 'next/server';
import { isLiveCounty } from '@/lib/pw-scout/offer';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);

/** Saves the signed-in customer's service area and first route (Start finding leads, step 1). */
export async function POST(req: NextRequest) {
  const supabase = await createClient().catch(() => null);
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!data.user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const area = {
    city: clean(body?.city, 60),
    county: clean(body?.county, 60),
    state: clean(body?.state, 2).toUpperCase(),
    zips: clean(body?.zips, 80),
    route: clean(body?.route, 120),
    savedAt: new Date().toISOString(),
  };
  if (!area.city || !/^[A-Z]{2}$/.test(area.state)) {
    return NextResponse.json({ error: 'Add your city and two-letter state.' }, { status: 400 });
  }
  const live = Boolean(area.county) && isLiveCounty(area.county, area.state);
  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.updateUserById(data.user.id, {
      user_metadata: { ...(data.user.user_metadata || {}), pw_scout_area: { ...area, live } },
    });
    if (error) throw error;
  } catch (error) {
    console.error('pw-scout area save failed', error);
    return NextResponse.json({ error: 'Could not save your area. Try again.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, live, area });
}
