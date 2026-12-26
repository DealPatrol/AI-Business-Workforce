import { NextRequest, NextResponse } from 'next/server';
import { CALL_COLUMNS, loadDeskAccount, loadDeskLeads } from '@/lib/desk/data';
import { callsToCsv, exportRange, outcomesFor, type ExportCall } from '@/lib/desk/export';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const TZ = 'America/Chicago';

/**
 * GET /api/desk/calls/export?days=30 → the signed-in owner's call log as CSV.
 * Every read goes through the owner's own Supabase session, so row-level security limits it to their rows.
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });

  const days = exportRange(request.nextUrl.searchParams.get('days'));
  const since = new Date(Date.now() - days * 86_400_000).toISOString();

  try {
    const { onboarding } = await loadDeskAccount(supabase);
    if (!onboarding) return NextResponse.json({ error: 'No receptionist is set up on this account yet.' }, { status: 404 });

    const [callsRes, calendarRes, leads] = await Promise.all([
      supabase
        .from('ava_call_leads')
        .select(CALL_COLUMNS)
        .eq('onboarding_id', onboarding.id)
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .limit(5000),
      supabase.from('ava_calendars').select('id').eq('onboarding_id', onboarding.id).maybeSingle(),
      loadDeskLeads(supabase, 1000).catch(() => []),
    ]);
    if (callsRes.error) throw new Error(callsRes.error.message);

    let bookings: Array<{ conversation_id: string | null; status: string | null; kind?: string | null; is_demo?: boolean | null }> = [];
    const calendarId = (calendarRes.data as { id: string } | null)?.id;
    if (calendarId) {
      const query = (columns: string) =>
        supabase.from('ava_bookings').select(columns).eq('calendar_id', calendarId).gte('created_at', since).limit(5000);
      let res = await query('conversation_id, status, kind, is_demo');
      if (res.error) res = await query('conversation_id, status, is_demo');
      if (!res.error) bookings = (res.data ?? []) as unknown as typeof bookings;
    }

    const csv = callsToCsv((callsRes.data ?? []) as unknown as ExportCall[], outcomesFor(bookings, leads), TZ);
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="ava-calls-last-${days}-days-${stamp}.csv"`,
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (error) {
    console.error('Desk call export failed', error);
    return NextResponse.json({ error: 'Could not build the export. Try again in a minute.' }, { status: 500 });
  }
}
