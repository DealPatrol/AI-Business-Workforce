import type { Metadata } from 'next';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import styles from '../pw.module.css';

export const metadata: Metadata = {
  title: 'Street Scout + Aerial Leads | White-label inquiries',
  description: 'Register your interest in offering Street Scout + Aerial Leads under your own brand.',
  robots: { index: false, follow: false },
};

const inquiry = 'mailto:' + FPG_PUBLIC_EMAIL + '?subject='
  + encodeURIComponent('White-label inquiry: Street Scout + Aerial Leads')
  + '&body=' + encodeURIComponent('Brand or business name:\nWebsite or X handle:\nWho you serve:\n');

export default function WhiteLabelPage() {
  return (
    <SuiteShell>
      <main className={styles.wrap}>
        <section className={styles.hero}>
          <div className={styles.inner}>
            <span className={styles.eyebrow}>Street Scout + Aerial Leads</span>
            <h1>Interested in offering it under your own brand?</h1>
            <p className={styles.lede}>We’re taking inquiries from agencies and founders who serve pressure-washing businesses. Reseller terms and availability aren’t confirmed yet.</p>
            <div className={styles.ctaRow}>
              <a className={styles.primary} href={inquiry}>Ask about white labeling →</a>
              <a className={styles.ghost} href="https://scout.frontporchgrowth.com/">See the bundle preview</a>
            </div>
            <p className={styles.fine}>No payment or property address needed to inquire.</p>
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
