import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { CheckCircle2, Leaf, MapPin, Phone } from 'lucide-react';
import { BrandMark } from '@/components/white-label/BrandMark';
import {
  formatRecipientAddress,
  hashRequestSource,
  PUBLIC_TOKEN_PATTERN,
  PublicRecipient,
} from '@/lib/campaigns';
import { createAdminClient } from '@/lib/supabase/admin';
import { imageryBucket } from '@/lib/imagery/auth';
import { getPublicRecipientImagery } from '@/lib/imagery/public-imagery';
import { brandCssVariables } from '@/lib/white-label/theme';
import { resolveProductBrand } from '@/lib/white-label/resolve-request';
import EstimateRequestForm from './estimate-request-form';
import styles from './qr-page.module.css';

export const dynamic = 'force-dynamic';

const BASE_COLUMNS = `
  id,
  public_token,
  homeowner_name,
  address_line_1,
  address_line_2,
  city,
  state,
  postal_code,
  concept_image_url,
  concept_summary,
  campaigns!inner (
    owner_id,
    business_name,
    business_phone,
    business_email,
    status
  )
`;

// Added by supabase/migrations/20260924120000_postcard_recipient_imagery.sql.
const IMAGERY_COLUMNS = `
  current_image_url,
  current_image_source,
  after_image_url,
  review_status,
  concept_json,
`;

/** Postgres "undefined_column" — imagery migration not applied yet. */
const UNDEFINED_COLUMN = '42703';

/**
 * Load the public recipient. If the imagery migration has not been applied,
 * selecting the new columns fails with 42703 — previously that error was
 * treated as "not found" and every QR link 404'd. Fall back to the legacy
 * column set so the page still renders (legacy concept image only).
 */
async function loadPublicRecipient(
  supabase: ReturnType<typeof createAdminClient>,
  token: string,
): Promise<PublicRecipient | null> {
  const query = (columns: string) =>
    supabase
      .from('campaign_recipients')
      .select(columns)
      .eq('public_token', token)
      .in('campaigns.status', ['active', 'ready_to_mail'])
      .single();

  const full = await query(`${IMAGERY_COLUMNS}${BASE_COLUMNS}`);
  if (full.data && !full.error) return full.data as unknown as PublicRecipient;

  if (full.error?.code === UNDEFINED_COLUMN) {
    console.warn(
      'QR page: imagery columns missing (apply migration 20260924120000_postcard_recipient_imagery.sql); using legacy columns.',
    );
    const legacy = await query(BASE_COLUMNS);
    if (legacy.data && !legacy.error) {
      return {
        ...(legacy.data as unknown as PublicRecipient),
        current_image_url: null,
        current_image_source: null,
        after_image_url: null,
        review_status: null,
        concept_json: null,
      };
    }
    if (legacy.error?.code !== 'PGRST116') console.error('Unable to load QR recipient', legacy.error);
    return null;
  }

  if (full.error?.code !== 'PGRST116') console.error('Unable to load QR recipient', full.error);
  return null;
}

type PageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ wl?: string }>;
};

export default async function RecipientPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { wl } = await searchParams;
  if (!PUBLIC_TOKEN_PATTERN.test(token)) notFound();

  const supabase = createAdminClient();
  const data = await loadPublicRecipient(supabase, token);
  if (!data) notFound();

  const recipient = data;
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get('user-agent')?.slice(0, 500) ?? null;
  const { error: scanError } = await supabase.from('recipient_scans').insert({
    recipient_id: recipient.id,
    source_hash: hashRequestSource(requestHeaders),
    user_agent: userAgent,
  });
  if (scanError && !['23505', 'P0001'].includes(scanError.code)) {
    console.error('Unable to record QR page view', scanError);
  }

  const address = formatRecipientAddress(recipient);
  const business = recipient.campaigns;
  // Only human-approved Current/After, via fresh short-lived signed URLs from the private bucket.
  const imagery = await getPublicRecipientImagery(supabase, recipient, imageryBucket());
  const brand = await resolveProductBrand({
    wl,
    ownerId: business.owner_id,
    productKey: 'postcards',
  });

  return (
    <main className={styles.page} style={brand ? brandCssVariables(brand) : undefined}>
      <nav className={styles.nav}>
        <BrandMark
          brand={brand}
          className={styles.brand}
          keepFallbackLabel
          fallback={
            <>
              <span>
                <Leaf size={18} />
              </span>
              {business.business_name}
            </>
          }
        />
        {business.business_phone && (
          <a className={styles.phone} href={`tel:${business.business_phone}`}>
            <Phone size={15} /> {business.business_phone}
          </a>
        )}
      </nav>

      <section className={styles.hero}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>A PROJECT IDEA FOR YOUR HOME</span>
          <h1>
            {recipient.homeowner_name
              ? `${recipient.homeowner_name}, imagine what’s possible here.`
              : 'Imagine what’s possible here.'}
          </h1>
          <div className={styles.address}>
            <MapPin size={19} />
            <span>{address.map((line) => <span key={line}>{line}</span>)}</span>
          </div>
          <p>
            {recipient.concept_summary ??
              `${business.business_name} prepared this campaign page to make it easy to explore a project and request a no-pressure estimate.`}
          </p>
          <div className={styles.proof}>
            <span><CheckCircle2 /> Local project consultation</span>
            <span><CheckCircle2 /> Estimate request sent directly to the contractor</span>
          </div>
        </div>

        <aside className={styles.card}>
          {imagery.kind === 'approved' && (
            <div className={styles.beforeAfter}>
              <div className={styles.beforeAfterPair}>
                <div
                  className={styles.conceptHalf}
                  style={{ backgroundImage: `url("${imagery.currentUrl.replaceAll('"', '%22')}")` }}
                  role="img"
                  aria-label={`Current photo for ${recipient.address_line_1}`}
                >
                  <span>CURRENT</span>
                </div>
                <div
                  className={styles.conceptHalf}
                  style={{ backgroundImage: `url("${imagery.afterUrl.replaceAll('"', '%22')}")` }}
                  role="img"
                  aria-label={`After concept for ${recipient.address_line_1}`}
                >
                  <span>AFTER · CONCEPT</span>
                </div>
              </div>
              <p className={styles.imageryNote}>
                Illustrative After concept based on contractor-reviewed scope and curated references.
              </p>
            </div>
          )}
          {imagery.kind === 'concept' && (
            <div
              className={styles.concept}
              style={{ backgroundImage: `url("${imagery.conceptUrl.replaceAll('"', '%22')}")` }}
              role="img"
              aria-label={`Project concept for ${recipient.address_line_1}`}
            />
          )}
          <EstimateRequestForm token={recipient.public_token} businessName={business.business_name} />
        </aside>
      </section>

      <footer className={styles.footer}>
        <span>Campaign page prepared by {business.business_name}</span>
        <span>Your details are shared only to follow up on this estimate request.</span>
      </footer>
    </main>
  );
}
