import { createAdminClient, isSupabaseConfigured } from '@/lib/supabase/admin';
import { getBrandByHost, getBrandByOwnerId, getBrandBySlug } from '@/lib/white-label/store';
import type { WhiteLabelBrand } from '@/lib/white-label/types';

/**
 * Public brand lookups use the service role and select only PUBLIC_BRAND_COLUMNS.
 * There is no anon SELECT policy on white_label_companies (owner PII stays private).
 */
function adminOrNull() {
  if (!isSupabaseConfigured()) return null;
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

export async function loadBrandBySlug(slug: string): Promise<WhiteLabelBrand | null> {
  const client = adminOrNull();
  if (!client) return null;
  try {
    return await getBrandBySlug(client, slug);
  } catch {
    return null;
  }
}

export async function loadBrandByHost(host: string): Promise<WhiteLabelBrand | null> {
  const client = adminOrNull();
  if (!client) return null;
  try {
    return await getBrandByHost(client, host);
  } catch {
    return null;
  }
}

export async function loadBrandByOwnerId(ownerId: string): Promise<WhiteLabelBrand | null> {
  const client = adminOrNull();
  if (!client) return null;
  try {
    return await getBrandByOwnerId(client, ownerId);
  } catch {
    return null;
  }
}
