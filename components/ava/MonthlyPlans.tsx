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

/** The public ladder: Text-Back (waitlist), Core, Full Shop. */
export function MonthlyPlans({ heading = true, includes = true }: { heading?: boolean; includes?: boolean }) {
  return (
    <div className={styles.wrap} id="plans">
      {heading ? (
        <div className={styles.head}>
          <p className={styles.kicker}>Pricing · month to month</p>
          <h2>Text-Back, Core, or Full Shop.</h2>
          <p>
            Core is {AVA_PLANS.core.monthlyLabel}/month for {AVA_PLANS.core.minutesLabel} of AI voice, then {AVA_PLANS.core.overageLabel}, plus a {AVA_PLANS.core.setupLabel} setup. Full Shop is {AVA_PLANS.fullshop.monthlyLabel}/month for {AVA_PLANS.fullshop.minutesLabel}, then {AVA_PLANS.fullshop.overageLabel}, plus a {AVA_PLANS.fullshop.setupLabel} setup. Promo code FOUNDING waives the setup fee. Text-Back is {AVA_PLANS.textback.monthlyLabel}/month with no AI voice and is on the waitlist.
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
          <h3>Core and Full Shop include</h3>
          <ul>
            {AVA_PLAN_INCLUDES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className={styles.note}>{AVA_OFFER.overageNote}</p>
          <p className={styles.note}>
            Ava takes the details and emails them to you right after the call, so you can call the customer back and schedule the job.
          </p>
        </div>
      ) : null}
    </div>
  );
}
