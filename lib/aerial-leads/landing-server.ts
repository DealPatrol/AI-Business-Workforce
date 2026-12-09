/** Server-side loading for the personal QR landing page. Reads with the service role; nothing here is exposed raw. */

import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';
import { cardCallRouting, phoneForCard } from './call-routing';
import { isPageToken, landingQuote } from './landing';
import { LEAD_COLUMNS, type AerialLeadRow } from './store';

/** What the page may show. No owner name, no mailing address, no parcel id. */
export type LandingView = {
  leadId: string;
  ownerId: string;
  businessName: string;
  tagline: string | null;
  phone: string;
  street: string;
  drivewaySqft: number;
  quoteDollars: number;
  ratePerSqft: number;
  previewBadge: 'AI preview' | 'Digital preview';
  imageryLabel: string;
  bookingRequested: boolean;
  routedToReceptionist: boolean;
};

/** Dev-only sample so the page can be rendered without a database. Never active in production. */
export const DEV_FIXTURE_TOKEN = 'DEVFIXTURE0000000000AB';

export function devFixtureEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.AERIAL_PAGE_DEV_FIXTURE === '1';
}

function streetOf(situs: string): string {
  return situs.split(',')[0]?.trim() ?? '';
}

export function viewFromRow(row: AerialLeadRow, ownerId: string): LandingView {
  const business = row.metrics.business;
  const sqft = row.driveway_sqft;
  const rate = row.metrics.ratePerSqft;
  return {
    leadId: row.id,
    ownerId,
    businessName: business.name,
    tagline: business.tagline ?? null,
    phone: phoneForCard(business.phone),
    street: streetOf(row.situs_address),
    drivewaySqft: sqft,
    // Printed on the card at scan time with the crew's own rate; the default rule is max($150, sqft x $0.30, nearest $5).
    quoteDollars: row.price_dollars > 0 ? row.price_dollars : landingQuote(sqft),
    ratePerSqft: rate,
    previewBadge: (row as AerialLeadRow & { cleaned_preview_model?: string | null }).cleaned_preview_model ? 'AI preview' : 'Digital preview',
    imageryLabel: row.metrics.imagery?.current ?? 'public aerial imagery',
    bookingRequested: Boolean((row as AerialLeadRow & { booking_requested_at?: string | null }).booking_requested_at),
    routedToReceptionist: cardCallRouting().configured,
  };
}

export function fixtureView(): LandingView {
  return {
    leadId: '00000000-0000-4000-8000-000000000000',
    ownerId: '00000000-0000-4000-8000-000000000001',
    businessName: 'Sample Pressure Washing Co.',
    tagline: 'Sample crew for page testing',
    phone: phoneForCard('(256) 555-0100'),
    street: '100 Sample St',
    drivewaySqft: 620,
    quoteDollars: landingQuote(620),
    ratePerSqft: 0.3,
    previewBadge: 'Digital preview',
    imageryLabel: 'sample imagery',
    bookingRequested: false,
    routedToReceptionist: cardCallRouting().configured,
  };
}

const LANDING_COLUMNS = `${LEAD_COLUMNS}, owner_id, booking_requested_at, cleaned_preview_model`;

export async function loadLandingRow(token: string, db: SupabaseClient = createAdminClient()): Promise<{ row: AerialLeadRow; ownerId: string } | null> {
  if (!isPageToken(token)) return null;
  const { data, error } = await db.from('aerial_leads').select(LANDING_COLUMNS).eq('page_token', token).maybeSingle();
  if (error) {
    console.error('aerial landing load failed', error.message);
    return null;
  }
  if (!data) return null;
  const row = data as unknown as AerialLeadRow & { owner_id: string };
  return { row, ownerId: row.owner_id };
}

export async function loadLandingView(token: string): Promise<LandingView | null> {
  if (devFixtureEnabled() && token === DEV_FIXTURE_TOKEN) return fixtureView();
  try {
    const hit = await loadLandingRow(token);
    return hit ? viewFromRow(hit.row, hit.ownerId) : null;
  } catch (error) {
    console.error('aerial landing unavailable', (error as Error).message);
    return null;
  }
}
