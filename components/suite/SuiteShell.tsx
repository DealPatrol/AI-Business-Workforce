import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './suite.module.css';
import fpg from '@/components/fpg/fpg.module.css';
import { SuiteMobileMenu } from './SuiteMobileMenu';
import { SisterSites } from '@/components/seo/SisterSites';
import { FPG_NAV, FPG_PUBLIC_EMAIL, FPG_PUBLIC_PHONE, FPG_PUBLIC_PHONE_HREF, fpgFooterColumns } from '@/lib/fpg/site';

const SIGN_IN = { href: '/login?next=/desk', label: 'Sign in' };

export function SuiteShell({
  children,
  footerMeta,
  showSisterSites = true,
  executive = false,
  onPricingPage = false,
}: {
  children: ReactNode;
  footerMeta?: ReactNode;
  showSisterSites?: boolean;
  executive?: boolean;
  onPricingPage?: boolean;
}) {
  const columns = fpgFooterColumns();
  return (
    <div className={styles.page} data-fpg-shell={executive ? undefined : ''}>
      <nav className={executive ? styles.nav : [styles.nav, styles.compactNav].join(" ")} aria-label="Primary">
        <Link className={executive ? styles.brand : [styles.brand, styles.brandCompact].join(" ")} href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand-header.png"
            alt="Front Porch Growth"
            width={275}
            height={36}
            style={executive ? { display: 'block', height: 36, width: 'auto', maxWidth: '62vw', objectFit: 'contain', objectPosition: 'left center' } : undefined}
          />
        </Link>
        <div className={styles.navLinks}>
          {FPG_NAV.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <Link href={SIGN_IN.href}>{SIGN_IN.label}</Link>
        </div>
        {executive ? (
          <Link className={styles.navCta} href="/ai-visibility">
            Grade my site free
          </Link>
        ) : (
          <>
            <Link className={styles.navCta} href="/#gap-report">
              Get My Free Report
            </Link>
            <SuiteMobileMenu />
          </>
        )}
      </nav>
      {children}
      <footer className={styles.footer}>
        {!executive ? (
          <div className={styles.footerCta}>
            <Link className={fpg.primary} href="/#gap-report">
              Get My Free Report
            </Link>
            {onPricingPage ? (
              <a className={fpg.secondary} href="#front-porch-growth-prices">
                View All Prices
              </a>
            ) : (
              <Link className={fpg.secondary} href="/pricing">
                See Services and Prices
              </Link>
            )}
          </div>
        ) : null}
        <div className={fpg.footCols}>
          {columns.map((column) => (
            <div key={column.title}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.href}`}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className={fpg.footMeta}>
          {footerMeta ?? (
            <>
              Front Porch Growth · Hanceville, Alabama · <a href={FPG_PUBLIC_PHONE_HREF}>{FPG_PUBLIC_PHONE}</a> ·{' '}
              <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>
            </>
          )}
        </p>
        {showSisterSites ? (
          <SisterSites selfUrl="https://frontporchgrowth.com" clusters={['home-services', 'reviews']} className={styles.sisterSites} />
        ) : null}
      </footer>
    </div>
  );
}
