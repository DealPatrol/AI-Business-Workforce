import { NextResponse } from 'next/server';
import { isUuid, requireCampaignOwner } from '@/lib/imagery/auth';
import { formatPageCode, landingUrl, pageCodeFor, pageSecret } from '@/lib/aerial-leads/landing';
import { ensurePageToken, getOwnedLead } from '@/lib/aerial-leads/store';
import { getSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Operator only: the personal page URL and printed code for one owned lead. Issues the token on first use. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCampaignOwner();
  if (!auth.ok) return auth.response;
  if (!pageSecret()) {
    return NextResponse.json({ error: 'Personal pages are off. Set AERIAL_PAGE_SECRET (32+ characters).', configured: false }, { status: 503 });
  }
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
  const row = await getOwnedLead(auth.ctx.admin, auth.ctx.userId, id);
  if (!row) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
  const token = await ensurePageToken(auth.ctx.admin, auth.ctx.userId, row);
  const code = pageCodeFor(token);
  return NextResponse.json(
    { url: landingUrl(getSiteUrl(), token), code: code ? formatPageCode(code) : null },
    { headers: { 'cache-control': 'no-store' } },
  );
}
