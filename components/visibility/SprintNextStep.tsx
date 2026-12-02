import styles from './visibility.module.css';
import { SPRINT_NEXT_STEP as copy } from '@/lib/fpg/aeo-offer';

/** Optional paid next step on the Gap Report / audit confirmation. Uses the existing live Stripe link. */
export function SprintNextStep() {
  return (
    <section aria-label="Optional next step: Citation Sprint" style={{ display: 'grid', gap: 10, marginTop: 6 }}>
      <h3 style={{ margin: 0, fontSize: 18 }}>{copy.heading}</h3>
      <p className={styles.formNote}>{copy.intro}</p>
      <p style={{ margin: 0, fontWeight: 700 }}>
        {copy.price} <span style={{ fontWeight: 400 }}>{copy.priceNote}</span>
      </p>
      <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 4, fontSize: 15 }}>
        {copy.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className={styles.formNote}>{copy.credit}</p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <a className={styles.primary} href={copy.ctaHref} data-sprint-cta="gap-report-confirmation">
          {copy.ctaLabel}
        </a>
        <a className={styles.secondary} href={copy.detailsHref}>
          {copy.detailsLabel}
        </a>
      </div>
    </section>
  );
}
