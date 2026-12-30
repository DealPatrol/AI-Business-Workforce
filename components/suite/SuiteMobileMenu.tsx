import Link from 'next/link';
import { FPG_NAV } from '@/lib/fpg/site';
import { MobileMenuDetails } from './MobileMenuDetails';
import styles from './suite.module.css';

export function SuiteMobileMenu() {
  return (
    <MobileMenuDetails>
      <summary className={styles.menuButton}>Menu</summary>
      <div className={styles.menuPanel}>
        {FPG_NAV.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
        <Link href="/login?next=/desk">Sign in</Link>
      </div>
    </MobileMenuDetails>
  );
}
