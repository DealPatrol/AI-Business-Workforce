import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { hostnameOf, getSiteUrl } from '@/lib/site-url';
import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { WHITE_LABEL_PRODUCTS } from '@/lib/white-label/products';
import { dnsInstructions, getCompanyForOwner } from '@/lib/white-label/store';
import { metadataTitle, pageSeo } from '@/lib/seo/pages';
import { CompanyForm } from './company-form';
import styles from './company.module.css';

export const dynamic = 'force-dynamic';

const seo = pageSeo('/dashboard/company');

export const metadata: Metadata = {
  title: metadataTitle(seo),
  description: seo.description,
  robots: { index: false, follow: false },
};

export default async function CompanyWhiteLabelPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className={styles.page}>
        <div className={styles.wrap}>
          <p className={styles.kicker}>Company</p>
          <h1>White-label</h1>
          <p className={styles.lead}>Supabase is not configured, so company branding cannot be saved yet.</p>
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login?next=/dashboard/company');

  let company = null;
  let loadError = '';
  try {
    company = await getCompanyForOwner(supabase, data.user.id);
  } catch {
    loadError =
      'Could not load company settings. Apply supabase/migrations/20261212010000_white_label_companies.sql in the Supabase SQL editor, then refresh.';
  }

  const platformHost = hostnameOf(getSiteUrl()) || 'cname.vercel-dns.com';
  const dns = company
    ? dnsInstructions(company.loginDomain, company.linkDomain, platformHost)
    : dnsInstructions('', '', platformHost);

  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <Link href="/desk" className={styles.brand}>
          <span>A</span>
          Front Porch Growth
        </Link>
        <Link href="/desk" className={styles.back}>
          Back to desk
        </Link>
      </header>

      <div className={styles.wrap}>
        <p className={styles.kicker}>Settings → Company</p>
        <h1>White-label</h1>
        <p className={styles.lead}>
          Rebrand login, the client portal, and any product on this site — logos, colors, custom domains, and policy
          links — the same way agencies configure HighLevel under Company → Whitelabel.
        </p>
        {loadError ? <p className={styles.alert}>{loadError}</p> : null}
        {!loadError ? (
          <CompanyForm
            initial={company}
            products={WHITE_LABEL_PRODUCTS}
            dns={dns}
            portalPath={company ? `/brand/${company.slug}` : null}
          />
        ) : null}
      </div>
    </main>
  );
}
