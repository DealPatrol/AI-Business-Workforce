import Link from 'next/link';
import fpg from '@/components/fpg/fpg.module.css';
import { fpgPriceRowsData } from '@/lib/fpg/prices';
import { ER_HOME, FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import {
  CITATION_SPRINT_PAYMENT_URL,
  FOUND_PAYMENT_URL,
  RECOMMENDED_PAYMENT_URL,
  ANNUAL_PREPAY,
  ANNUAL_PREPAY_LABELS,
  EXTRA_LOCATION,
  annualPaymentUrl,
} from '@/lib/fpg/aeo-offer';

export function FpgPricingTop({ planThanks }: { planThanks?: string | null } = {}) {
  const rows = fpgPriceRowsData();
  return (
    <div className={fpg.wrap}>
      {planThanks ? (
        <p className={fpg.fine} id="plan-thanks" role="status" style={{ fontWeight: 700 }}>
          {planThanks}
        </p>
      ) : null}
      <section className={fpg.hero}>
        <span className={fpg.eyebrow}>Pricing</span>
        <h1>Every Front Porch Growth price, on one page.</h1>
        <p className={fpg.lede}>
          No retainer quotes. Pick a service, see the price, and approve the work before anything is mailed or published. There is no monthly
          postcard plan, and the Google profile setup is a one-time fee.
        </p>
        <div className={fpg.actions}>
          <Link className={fpg.primary} href="/free-tools/postcard-cost-calculator">
            Price a postcard run
          </Link>
          <Link className={fpg.secondary} href="/compare">
            Compare with alternatives
          </Link>
        </div>
      </section>
      <section className={fpg.section} id="front-porch-growth-prices">
        <span className={fpg.kicker}>Front Porch Growth services</span>
        <div className={fpg.tableWrap}>
          <table className={fpg.table}>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">What you get</th>
                <th scope="col">Price</th>
                <th scope="col">Billing</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.product}>
                  <td>
                    <Link href={row.href}>{row.product}</Link>
                  </td>
                  <td>{row.what}</td>
                  <td>{row.price}</td>
                  <td>{row.billing}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={fpg.fine}>
          Not included anywhere on this site: ranking guarantees, review gating, or mail sent without your approval.
        </p>
        <div className={fpg.actions} style={{ marginTop: 20 }}>
          <a className={fpg.secondary} href={CITATION_SPRINT_PAYMENT_URL}>
            Pay $497 for the Citation Sprint
          </a>
          <a className={fpg.secondary} href={FOUND_PAYMENT_URL}>
            Start Found — $1,997/mo
          </a>
          <a className={fpg.primary} href={RECOMMENDED_PAYMENT_URL}>
            Start Recommended — $3,497/mo
          </a>
        </div>
        <p className={fpg.fine}>
          Found has no setup fee. Recommended includes a $1,250 setup fee, billed at checkout. Market Leader
          is set up by email at <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>. Or{' '}
          <Link href="/ai-search-visibility#gap-report">request a free Gap Report</Link>.
        </p>
      </section>
      <section className={fpg.section} id="annual-and-locations">
        <span className={fpg.kicker}>Prepay and add-ons</span>
        <h2 className={fpg.h2}>Pay for a year, get 2 months free.</h2>
        <p className={fpg.body}>
          Prepay 12 months of Found or Recommended and pay for 10. Recommended setup is waived when you prepay the first term.
        </p>
        <div className={fpg.tableWrap}>
          <table className={fpg.table}>
            <thead>
              <tr>
                <th scope="col">Plan</th>
                <th scope="col">Monthly</th>
                <th scope="col">Annual prepay</th>
                <th scope="col" />
              </tr>
            </thead>
            <tbody>
              {(['found', 'recommended'] as const).map((key) => {
                const plan = ANNUAL_PREPAY[key];
                const url = annualPaymentUrl(key);
                const saves = key === 'found' ? ANNUAL_PREPAY_LABELS.foundSaves : ANNUAL_PREPAY_LABELS.recommendedSaves;
                const annualLabel = key === 'found' ? ANNUAL_PREPAY_LABELS.found : ANNUAL_PREPAY_LABELS.recommended;
                return (
                  <tr key={key}>
                    <td>{plan.name}</td>
                    <td>${plan.monthly.toLocaleString('en-US')}/mo</td>
                    <td>
                      {annualLabel} once a year <span className={fpg.fine}>(you save {saves})</span>
                    </td>
                    <td>
                      {url ? (
                        <a className={fpg.secondary} href={url}>
                          Prepay {plan.name} for a year
                        </a>
                      ) : (
                        <a
                          className={fpg.secondary}
                          href={`mailto:${FPG_PUBLIC_EMAIL}?subject=${encodeURIComponent(`Annual prepay: ${plan.name}`)}`}
                        >
                          Email to prepay {plan.name}
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <h2 className={fpg.h2} style={{ marginTop: 28 }}>Need another location or service line?</h2>
        <p className={fpg.body}>
          Add an extra location or service line to Found or Recommended for {EXTRA_LOCATION.foundRecommendedLabel} a month each, including that
          location&rsquo;s Google Business Profile and listing work. Each extra Market Leader location is {EXTRA_LOCATION.marketLeaderLabel} a month.
          Extra locations are set up by email at <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>, not at checkout.
        </p>
      </section>
      <section className={fpg.section} id="receptionist-plans">
        <span className={fpg.kicker}>Sister brand</span>
        <h2 className={fpg.h2}>Executive Receptionist plans</h2>
        <p className={fpg.body}>
          The AI receptionist is a separate product with its own site, <a href={ER_HOME}>executivereceptionist.com</a>. Its plans are also listed
          below: Core $397/mo (300 AI minutes, then $0.35/min, no setup fee), Core + Answer $594/mo, Elite $789/mo (1,000 AI minutes, then $0.25/min, includes AI Answer Guarantee, no setup fee), and standalone AI Answer Guarantee $297/mo.
        </p>
      </section>
    </div>
  );
}
