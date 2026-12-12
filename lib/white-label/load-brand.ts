import { createClient as createBrowserless } from '@supabase/supabase-js';
import { createAdminClient, isSupabaseConfigured } from '@/lib/supabase/admin';
import { getBrandByHost, getBrandByOwnerId, getBrandBySlug } from '@/lib/white-label/store';
import type { WhiteLabelBrand } from '@/lib/white-label/types';

/** Public brand lookup (anon key + RLS public read). */
function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createBrowserless(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function loadBrandBySlug(slug: string): Promise<WhiteLabelBrand | null> {
  if (!isSupabaseConfigured()) return null;
  const client = publicClient();
  if (!client) return null;
  try {
    return await getBrandBySlug(client, slug);
  } catch {
    return null;
  }
}

export async function loadBrandByHost(host: string): Promise<WhiteLabelBrand | null> {
  if (!isSupabaseConfigured()) return null;
  const client = publicClient();
  if (!client) return null;
  try {
    return await getBrandByHost(client, host);
  } catch {
    return null;
  }
}

/** Owner-scoped lookup for product pages (uses service role; owner_id is not public). */
export async function loadBrandByOwnerId(ownerId: string): Promise<WhiteLabelBrand | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    return await getBrandByOwnerId(createAdminClient(), ownerId);
  } catch {
    return null;
  }
}
