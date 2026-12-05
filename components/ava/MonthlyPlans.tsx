import Link from 'next/link';
import { TrackedCheckoutLink } from '@/components/analytics/TrackedCheckoutLink';
import { AVA_OFFER, AVA_PLAN_INCLUDES, AVA_PLANS, AVA_PUBLIC_PLAN_KEYS, type AvaPlanKey } from '@/lib/ava/pricing';
import { TalkToAvaButton } from '@/components/ava/TalkToAvaButton';
import styles from './monthly-plans.module.css';

function planTerms(plan: (typeof AVA_PLANS)[AvaPlanKey]) {
  if (!plan.purchasable) {
    return 'Not for sale yet. Join the waitlist. No checkout and no texts until carrier verification is approved.';
  }
  const setup = plan.setupLabel ? ` ${plan.setupLabel} setup is charged once today.` : '';
  const over = plan.overageLabel ? ` ${plan.overageLabel}, billed on your next invoice.` : '';
  if (plan.firstMonthLabel) {
    return `${plan.firstMonthLabel} today for your first month, then ${plan.monthlyLabel}/month. Renews automatically. Cancel anytime.`;
  }
  return `${plan.monthlyLabel} today.${setup} Then ${plan.monthlyLabel}/month.${over} Cancel anytime. ${AVA_OFFER.guaranteeShort}`;
}

export function PlanCheckoutButton({
  plan = 'core',
  className,
  children,
}: {
  plan?: AvaPlanKey;
  className?: string;
  children?: string;
}) {
  const p = AVA_PLANS[plan];
  const classNames = className ?? styles.cta;
  if (!p.purchasable) {
    return (
      <Link className={classNames} href="/missed-call">
        {children ?? 'Join the waitlist'}
      </Link>
    );
  }
  const label = children ?? (p.firstMonthLabel ? `Start ${p.label} for ${p.firstMonthLabel}` : `Get ${p.label}`);
  return (
    <TrackedCheckoutLink className={classNames} href={`/api/checkout?plan=${p.key}`} plan={p.key}>
      {label}
    </TrackedCheckoutLink>
  );
}

/** The public voice ladder: Core and Elite (checkout key `fullshop`). */
export function MonthlyPlans({ heading = true, includes = true }: { heading?: boolean; includes?: boolean }) {
  return (
    <div className={styles.wrap} id="plans">
      {heading ? (
        <div className={styles.head}>
          <p className={styles.kicker}>Pricing · month to month</p>
          <h2>Core or Elite. No setup fee.</h2>
          <p>
            {AVA_OFFER.voiceSummary} {AVA_OFFER.catchFive}
          </p>
        </div>
      ) : null}
      <div className={styles.grid}>
        {AVA_PUBLIC_PLAN_KEYS.map((key) => {
          const plan = AVA_PLANS[key];
          return (
            <article key={key} className={`${styles.plan} ${plan.featured ? styles.featured : ''}`}>
              {plan.badge ? <p className={plan.featured ? styles.badgeHot : styles.badge}>{plan.badge}</p> : null}
              <h3>{plan.label}</h3>
              <p className={styles.price}>
                <b>{plan.monthlyLabel}</b>
                <span>/month</span>
              </p>
              <p className={styles.minutes}>
                {plan.minutes > 0 ? (
                  <>
                    {plan.minutesLabel}/month <span>· about {plan.perMinuteLabel}</span>
                  </>
                ) : (
                  plan.minutesLabel
                )}
              </p>
              {plan.setupLabel ? <p className={styles.minutes}>{plan.setupLabel} one-time setup</p> : null}
              {plan.valueNote ? <p className={styles.value}>{plan.valueNote}</p> : null}
              <p className={styles.desc}>{plan.description}</p>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <PlanCheckoutButton plan={key} className={plan.featured ? styles.ctaHot : styles.cta} />
              <p className={styles.terms}>{planTerms(plan)}</p>
              {plan.voice ? <TalkToAvaButton plan={key} /> : null}
            </article>
          );
        })}
      </div>
      {includes ? (
        <div className={styles.includes}>
          <h3>Core and Elite include</h3>
          <ul>
            {AVA_PLAN_INCLUDES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className={styles.note}>{AVA_OFFER.overageNote}</p>
          <p className={styles.note}>
            Ava takes the details and emails them to you right after the call, so you can call the customer back and schedule the job.
          </p>
          <p className={styles.note}>
            Want the AI Answer work too? Core + Answer is $594 a month, and Elite already includes the AI Answer
            Guarantee. The standalone AI Answer Guarantee is $297 a month, with no receptionist.{' '}
            <Link href="/are-you-the-answer">Get the free “Are you the answer?” audit</Link>.
          </p>
        </div>
      ) : null}
    </div>
  );
}
