import Link from 'next/link';
import type { ReactNode } from 'react';
import type { WhiteLabelBrand } from '@/lib/white-label/types';
import { brandCssVariables, brandCustomCss, brandDisplayName } from '@/lib/white-label/theme';
import styles from '@/app/brand/brand.module.css';

export function BrandShell({
  brand,
  children,
  showLogin = true,
}: {
  brand: WhiteLabelBrand;
  children: ReactNode;
  showLogin?: boolean;
}) {
  const name = brandDisplayName(brand);
  const css = brandCustomCss(brand);
  const initial = name.slice(0, 1).toUpperCase() || 'A';

  return (
    <div className={styles.page} style={brandCssVariables(brand)}>
      {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
      <header className={`${styles.top} wl-shell`}>
        <Link href={`/brand/${brand.slug}`} className={`${styles.brand} wl-brand`}>
          {brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt={name} />
          ) : (
            <>
              <span className={styles.icon}>{initial}</span>
              {name}
            </>
          )}
        </Link>
        {showLogin ? (
          <Link href={`/login?next=${encodeURIComponent(`/brand/${brand.slug}`)}&wl=${encodeURIComponent(brand.slug)}`} className={`${styles.login} wl-cta`}>
            Sign in
          </Link>
        ) : null}
      </header>
      {children}
    </div>
  );
}
