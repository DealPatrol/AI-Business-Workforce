import { NextRequest, NextResponse } from 'next/server';
import { parseJsonBody, requireCampaignOwner } from '@/lib/imagery/auth';
import { serviceAddress } from '@/lib/aerial-leads/enrollment';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const auth = await requireCampaignOwner();
  if (!auth.ok) return auth.response;
  let address;
  try {
    address = serviceAddress((await parseJsonBody(request)) || {});
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
  const { data, error } = await auth.ctx.admin.from('aerial_lead_enrollments')
    .insert({ owner_id: auth.ctx.userId, ...address }).select('id').single();
  if (error || !data) return NextResponse.json({ error: 'Could not save enrollment.' }, { status: 503 });
  return NextResponse.json({ enrollmentId: data.id, status: 'pending' }, { status: 201 });
}
