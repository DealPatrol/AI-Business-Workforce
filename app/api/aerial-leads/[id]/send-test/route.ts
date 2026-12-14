import { NextResponse } from 'next/server';
import { requireCampaignOwner } from '@/lib/imagery/auth';

export const dynamic = 'force-dynamic';

// Old scans have no verified enrollment/source provenance. Their imagery cannot
// be fetched again. Restore only after gated scan provenance is persisted.
export async function POST() {
  const auth = await requireCampaignOwner();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ error: 'Aerial postcard rendering is unavailable until verified source coverage is enabled.' }, { status: 403 });
}
