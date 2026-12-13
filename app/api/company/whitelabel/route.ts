import { NextRequest, NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { hostnameOf, getSiteUrl } from '@/lib/site-url';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { WHITE_LABEL_PRODUCTS } from '@/lib/white-label/products';
import { dnsInstructions, getCompanyForOwner, upsertCompanyForOwner } from '@/lib/white-label/store';
import { cleanWhiteLabelInput } from '@/lib/white-label/validate';

export const dynamic = 'force-dynamic';

type Authed = { supabase: Awaited<ReturnType<typeof createClient>>; user: User };
type AuthResult = Authed | { error: NextResponse };

async function requireUser(): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return { error: NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 }) };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { error: NextResponse.json({ error: 'Sign in required.' }, { status: 401 }) };
  }
  return { supabase, user: data.user };
}

function isAuthed(auth: AuthResult): auth is Authed {
  return !('error' in auth);
}

/** Signed-in owner: load company white-label settings + product catalog. */
export async function GET() {
  const auth = await requireUser();
  if (!isAuthed(auth)) return auth.error;

  try {
    const company = await getCompanyForOwner(auth.supabase, auth.user.id);
    const platformHost = hostnameOf(getSiteUrl()) || 'cname.vercel-dns.com';
    return NextResponse.json({
      company,
      products: WHITE_LABEL_PRODUCTS,
      dns: company
        ? dnsInstructions(company.loginDomain, company.linkDomain, platformHost)
        : dnsInstructions('', '', platformHost),
      portalPath: company ? `/brand/${company.slug}` : null,
    });
  } catch (error) {
    console.error('Unable to load white-label company', error);
    return NextResponse.json({ error: 'Company settings could not be loaded.' }, { status: 503 });
  }
}

/** Create or update company white-label settings. */
export async function PUT(request: NextRequest) {
  const auth = await requireUser();
  if (!isAuthed(auth)) return auth.error;

  const parsed = cleanWhiteLabelInput(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const existing = await getCompanyForOwner(auth.supabase, auth.user.id).catch(() => null);
  if (!existing && !parsed.value.companyName) {
    return NextResponse.json({ error: 'Enter your company name.' }, { status: 400 });
  }

  try {
    const company = await upsertCompanyForOwner(auth.supabase, auth.user.id, parsed.value);
    const platformHost = hostnameOf(getSiteUrl()) || 'cname.vercel-dns.com';
    return NextResponse.json({
      company,
      products: WHITE_LABEL_PRODUCTS,
      dns: dnsInstructions(company.loginDomain, company.linkDomain, platformHost),
      portalPath: `/brand/${company.slug}`,
      note: 'White-label settings saved.',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not save.';
    const status = message.includes('already in use') ? 409 : 503;
    console.error('Unable to save white-label company', error);
    return NextResponse.json({ error: message }, { status });
  }
}
