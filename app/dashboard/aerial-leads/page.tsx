import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { listLeads, type AerialLeadRow } from '@/lib/aerial-leads/store';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import styles from './aerial-leads.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Aerial lead enrollment',
  description: 'Private service address enrollment and saved aerial lead history.',
  robots: { index: false, follow: false },
};

const statusLabel = {
  flagged: 'Needs review',
  approved: 'Approved',
  rejected: 'Rejected',
  test_mailed: 'Test sent',
} satisfies Record<AerialLeadRow['status'], string>;

export default async function AerialLeadsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  let leads: AerialLeadRow[] = [];
  let historyUnavailable = false;
  if (configured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) redirect('/login?next=%2Fdashboard%2Faerial-leads');
    try {
      leads = await listLeads(createAdminClient(), data.user.id);
    } catch {
      historyUnavailable = true;
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Front Porch Growth</p>
          <h1>Aerial lead enrollment</h1>
          <p className={styles.lede}>Submit a US service street address for pending enrollment. Saving an address does not charge you, start a scan, or confirm coverage.</p>
          {configured && <Link href="/dashboard/aerial-leads/enrollment">Submit your service address</Link>}
        </div>
        <nav className={styles.nav}><Link href="/desk">Desk</Link><Link href="/dashboard/leads">Leads</Link></nav>
      </header>
      {!configured && <p className={styles.alert}>Enrollment is not available in this environment.</p>}
      <p>Scans, postcard previews, and test sends are unavailable until paid enrollment, the service address, and licensed coverage can be verified.</p>
      <section aria-labelledby="aerial-history">
        <h2 id="aerial-history">Saved lead history</h2>
        {historyUnavailable ? <p role="status">History is temporarily unavailable.</p> : leads.length ? (
          <ul>{leads.map((lead) => <li key={lead.id}>
            {lead.situs_address || 'Saved property'} · {statusLabel[lead.status]}
          </li>)}</ul>
        ) : <p>No saved leads.</p>}
      </section>
    </main>
  );
}
