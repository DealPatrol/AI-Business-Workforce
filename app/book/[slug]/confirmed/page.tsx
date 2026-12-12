import Link from 'next/link';
import { BrandMark, brandFinePrint } from '@/components/white-label/BrandMark';
import { getBusinessBySlug } from '@/lib/bookings/store';
import { brandCssVariables } from '@/lib/white-label/theme';
import { resolveProductBrand } from '@/lib/white-label/resolve-request';
import styles from '../../book.module.css';

export const metadata = {
  title: 'Booking confirmed',
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ wl?: string }>;
};

export default async function BookingConfirmedPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const business = await getBusinessBySlug(slug).catch(() => null);
  const brand = await resolveProductBrand({
    wl: query.wl,
    ownerId: business?.owner_id,
    productKey: 'bookings',
  });
  const fine = brandFinePrint(brand, '');
  const home = brand ? `/brand/${brand.slug}` : '/';

  return (
    <main className={styles.page} style={brand ? brandCssVariables(brand) : undefined}>
      <div className={styles.wrap}>
        <BrandMark brand={brand} className={styles.brand} fallback="Front Porch Growth" />
        <div className={styles.card}>
          <h1 className={styles.title}>You are booked</h1>
          <p className={styles.lede}>
            If your deposit payment went through, this time is yours. A confirmation email is sent when email is set up.
          </p>
          <Link className={styles.button} href={home} style={{ display: 'grid', placeItems: 'center', textDecoration: 'none' }}>
            {brand ? 'Back to portal' : 'Back home'}
          </Link>
          {fine ? <p className={styles.lede}>{fine}</p> : null}
        </div>
      </div>
    </main>
  );
}
