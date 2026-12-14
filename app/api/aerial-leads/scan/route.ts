import { NextRequest, NextResponse } from 'next/server';
import { isUuid, parseJsonBody, requireCampaignOwner } from '@/lib/imagery/auth';
import { parseBusiness, parseThresholds } from '@/lib/aerial-leads/input';
import { parsePriceConfig } from '@/lib/aerial-leads/pricing';
import { approvedScan } from '@/lib/aerial-leads/enrollment';
import { scanArea } from '@/lib/aerial-leads/pipeline';
import { maskOwnerName } from '@/lib/aerial-leads/parcels';
import { saveScan } from '@/lib/aerial-leads/store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Scan one neighborhood with free public imagery + parcel data and save the
 * flagged homes for review. Nothing is mailed here.
 */
export async function POST(request: NextRequest) {
  const auth = await requireCampaignOwner();
  if (!auth.ok) return auth.response;

  const body = (await parseJsonBody(request)) || {};
  if (typeof body !== 'object' || typeof body.enrollmentId !== 'string' || !isUuid(body.enrollmentId) ||
      'bbox' in body || 'areaId' in body) {
    return NextResponse.json({ error: 'An enrollment ID is required. Scan coverage is assigned by the server.' }, { status: 400 });
  }
  const { data: enrollment, error: enrollmentError } = await auth.ctx.admin
    .from('aerial_lead_enrollments').select('*').eq('id', body.enrollmentId)
    .eq('owner_id', auth.ctx.userId).maybeSingle();
  if (enrollmentError) return NextResponse.json({ error: 'Unable to verify scan eligibility.' }, { status: 503 });
  const approved = approvedScan(enrollment, auth.ctx.userId);
  if (!approved) return NextResponse.json({ error: 'Scan unavailable. Verified paid signup, address and licensed coverage are required.' }, { status: 403 });
  let business;
  try { business = parseBusiness(body.business); }
  catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 400 }); }

  try {
    const result = await scanArea({ ...approved, thresholds: parseThresholds(body.thresholds),
      price: parsePriceConfig((body.price ?? {}) as Record<string, unknown>) });
    const saved = await saveScan(auth.ctx.admin, auth.ctx.userId, result, business);
    return NextResponse.json({
      scanId: saved.scanId,
      scannedParcels: result.scannedParcels,
      mailableParcels: result.mailableParcels,
      flaggedCount: result.flaggedCount,
      imagery: result.imagery,
      // Closest non-flagged homes, so the operator can see why nothing passed.
      nearMisses: result.leads
        .filter((l) => !l.flagged && l.driveway.sqft >= result.thresholds.minDrivewaySqft)
        .slice(0, 5)
        .map((l) => ({ owner: maskOwnerName(l.ownerName), situs: l.situsAddress, stainedPct: l.driveway.stainedPct, darkerPct: l.driveway.darkerPct, reasons: l.reasons })),
      leadIds: saved.leads.map((l) => l.id),
    });
  } catch (error) {
    console.error('aerial-leads scan failed', error);
    return NextResponse.json({ error: (error as Error).message || 'Scan failed.' }, { status: 502 });
  }
}
