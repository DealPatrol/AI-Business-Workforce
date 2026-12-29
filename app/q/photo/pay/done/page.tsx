import { notFound } from 'next/navigation';
import { photoQuoteEnabled } from '@/lib/photo-quote/flag';
import styles from '../../photo-quote.module.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Deposit',
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<{ status?: string | string[] }> };

export default async function DepositDonePage({ searchParams }: PageProps) {
  if (!photoQuoteEnabled()) notFound();
  const params = await searchParams;
  const raw = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = raw === 'success' ? 'success' : raw === 'cancelled' ? 'cancelled' : 'open';
  const title = status === 'success' ? 'Deposit received.' : status === 'cancelled' ? 'Deposit not paid.' : 'Deposit checkout';
  const body = status === 'success'
    ? 'The deposit payment went through. The shop will follow up about the job.'
    : status === 'cancelled'
      ? 'No card was charged. You can use the deposit link again when you are ready.'
      : 'If you finished checkout, the shop has the payment. If you did not, no card was charged.';

  return (
    <main className={styles.page}>
      <nav className={styles.nav}>
        <div className={styles.brand}><span className={styles.mark}>A</span>Ava</div>
        <span>Deposit</span>
      </nav>
      <div className={styles.wrap}>
        <section className={styles.card}>
          <span className={styles.eyebrow}>STRIPE CHECKOUT</span>
          <h1>{title}</h1>
          <p className={styles.lede}>{body}</p>
        </section>
      </div>
    </main>
  );
}
