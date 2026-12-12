import { createClient as createBrowserless } from '@supabase/supabase-js';
import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { getBrandByHost, getBrandBySlug } from '@/lib/white-label/store';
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
