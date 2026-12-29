import { notFound } from 'next/navigation';
import { ownerPageModel } from '@/lib/photo-quote/flow';
import ReviewForm from './review-form';
import styles from '../../photo-quote.module.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Review photo estimate',
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ token: string }> };

export default async function OwnerReviewPage({ params }: PageProps) {
  const { token } = await params;
  const page = ownerPageModel(token);
  if (!page.ok) notFound();
  const quote = page.quote;

  return (
    <main className={styles.page}>
      <nav className={styles.nav}>
        <div className={styles.brand}>
          <span className={styles.mark}>A</span>
          {quote.businessName}
        </div>
        <span>Owner review</span>
      </nav>
      <div className={styles.wrap}>
        <span className={styles.eyebrow}>PHOTO ESTIMATE</span>
        <h1>{quote.title || 'Review the estimate'}</h1>
        <p className={styles.lede}>{quote.scope}</p>
        <div className={styles.meta}>
          <span>{quote.callerDisplay}</span>
          <span>{quote.photoCount} photo{quote.photoCount === 1 ? '' : 's'}</span>
          <span>{quote.draftSource === 'anthropic' ? 'Drafted from photos' : 'Drafted from notes and the price book'}</span>
        </div>
        <div className={styles.layout}>
          <section className={styles.card}>
            <ReviewForm token={token} quote={quote} />
          </section>
          <aside className={styles.card}>
            <h2>Before you send it</h2>
            <p className={styles.scope}>Prices come from your price book and labor rate. A line at $0 still needs your price. Approving creates the customer deposit link. Declining sends nothing to pay.</p>
            {quote.notes && <p className={styles.note}>Caller notes: {quote.notes}</p>}
            {quote.assumptions.length > 0 && (
              <ul className={styles.assumptions}>
                {quote.assumptions.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
