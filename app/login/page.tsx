import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { Leaf } from 'lucide-react';
import { metadataTitle, pageSeo } from '@/lib/seo/pages';
import { safeReturnPath } from '@/lib/auth/return-path';
import { WHITE_LABEL_COOKIE } from '@/lib/white-label/cookie';
import { loadBrandBySlug } from '@/lib/white-label/load-brand';
import { brandCssVariables, brandDisplayName } from '@/lib/white-label/theme';
import LoginForm from './login-form';
import styles from './login.module.css';

const seo = pageSeo('/login');

export const metadata: Metadata = {
  title: metadataTitle(seo),
  description: seo.description,
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string; error?: string; wl?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, error, wl } = await searchParams;
  const returnTo = safeReturnPath(next);
  const cookieStore = await cookies();
  const brandSlug = (wl || cookieStore.get(WHITE_LABEL_COOKIE)?.value || '').trim().toLowerCase();
  const brand = brandSlug ? await loadBrandBySlug(brandSlug) : null;
  const branded = Boolean(brand?.companyName);
  const name = branded && brand ? brandDisplayName(brand) : 'Front Porch Growth';

  return (
    <main className={styles.page} style={branded && brand ? brandCssVariables(brand) : undefined}>
      <section className={styles.card}>
        <Link href={branded && brand ? `/brand/${brand.slug}` : '/'} className={styles.brand}>
          {branded && brand?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt={name} style={{ maxHeight: 34, maxWidth: 160, objectFit: 'contain' }} />
          ) : (
            <>
              <span>
                {branded ? name.slice(0, 1).toUpperCase() : <Leaf size={18} />}
              </span>
              {branded ? (
                name
              ) : (
                <>
                  Front Porch<b>Growth</b>
                </>
              )}
            </>
          )}
        </Link>
        <span className={styles.eyebrow}>CUSTOMER SIGN IN</span>
        <h1>{branded ? 'Sign in' : 'Your desk'}</h1>
        <p>
          {branded
            ? `Use the email ${name} gave you. We can email a sign-in link, or use your password if you set one.`
            : 'Use the email you checked out with. We can email you a sign-in link, or use your password if you set one.'}
        </p>
        {error ? (
          <p className={styles.error} role="alert">
            That sign-in link expired or was already used. Request a new one.
          </p>
        ) : null}
        <LoginForm returnTo={returnTo} />
        <p className={styles.after}>
          {branded && brand ? (
            <>
              Looking for tools?{' '}
              <Link href={`/brand/${brand.slug}`}>Open {name} portal</Link>
              {brand.privacyPolicyUrl || brand.termsUrl ? (
                <>
                  {' · '}
                  {brand.privacyPolicyUrl ? (
                    <a href={brand.privacyPolicyUrl} rel="noreferrer">
                      Privacy
                    </a>
                  ) : null}
                  {brand.privacyPolicyUrl && brand.termsUrl ? ' · ' : null}
                  {brand.termsUrl ? (
                    <a href={brand.termsUrl} rel="noreferrer">
                      Terms
                    </a>
                  ) : null}
                </>
              ) : null}
            </>
          ) : (
            <>
              Not a customer yet? You do not need an account to buy.{' '}
              <Link href="/#pricing">See plans</Link> (Core is $397 a month, no setup fee).
            </>
          )}
        </p>
      </section>
    </main>
  );
}
