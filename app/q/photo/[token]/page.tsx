import { notFound } from 'next/navigation';
import { uploadPageModel } from '@/lib/photo-quote/flow';
import UploadForm from './upload-form';
import styles from '../photo-quote.module.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Send job photos',
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ token: string }> };

export default async function PhotoUploadPage({ params }: PageProps) {
  const { token } = await params;
  const page = uploadPageModel(token);
  if (!page.ok) notFound();

  return (
    <main className={styles.page}>
      <nav className={styles.nav}>
        <div className={styles.brand}>
          <span className={styles.mark}>A</span>
          {page.businessName}
        </div>
        <span>Photo estimate</span>
      </nav>
      <div className={styles.wrap}>
        <span className={styles.eyebrow}>AFTER A MISSED CALL</span>
        <h1>Send photos of the job.</h1>
        <p className={styles.lede}>
          {page.businessName} missed your call. Upload a few photos and a note. Ava drafts an estimate from the price book, and the owner approves it before you are asked for a deposit.
        </p>
        <div className={styles.layout}>
          <section className={styles.card}>
            {page.state === 'received' ? (
              <div className={styles.success}>
                <span className={styles.eyebrow}>RECEIVED</span>
                <h2>Photos received.</h2>
                <p className={styles.lede}>
                  {page.title ? `${page.title} is with the owner.` : 'The owner has the photos.'} You will get a deposit link after they approve the estimate.
                </p>
              </div>
            ) : (
              <UploadForm token={token} businessName={page.businessName} />
            )}
          </section>
          <aside className={styles.card}>
            <h2>What happens next</h2>
            <ol className={styles.assumptions}>
              <li>Ava drafts lines from your photos and the shop price book.</li>
              <li>The owner edits anything that needs a price and approves it.</li>
              <li>You get a link to pay the deposit. The card is charged only if you open that link and pay.</li>
            </ol>
          </aside>
        </div>
      </div>
    </main>
  );
}
