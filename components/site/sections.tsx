import Link from 'next/link';
import { ArrowRight, Check, Phone } from 'lucide-react';
import { TrackedCheckoutLink } from '@/components/analytics/TrackedCheckoutLink';
import { AVA_PLANS, type AvaPlanKey } from '@/lib/ava/pricing';
import { LIVE_DEMO_PHONE_DISPLAY, LIVE_DEMO_PHONE_HREF } from '@/lib/ava/demo-phone';
import { POSTCARD_SETUP_LABEL, POSTCARD_SIZES, postcardPackageRows } from '@/lib/postcards/pricing';
import { TRADES } from '@/lib/site-content';
import { TradeIcon } from './TradeIcon';
import { TrialNote } from './TrialNote';

/** Receptionist plan cards. Every checkout button posts the same plan keys the old site used. */
export function ReceptionistPlans() {
  const keys = Object.keys(AVA_PLANS) as AvaPlanKey[];
  return (
    <div className="plans">
      {keys.map((key) => {
        const plan = AVA_PLANS[key];
        return (
          <article key={key} className={plan.featured ? 'plan featured' : 'plan'}>
            {plan.featured ? <span className="flag">GREAT FOR BUSY SHOPS</span> : null}
            <h3>{plan.label}</h3>
            <p className="free-badge">7 DAYS FREE</p>
            <p className="amount">
              <small>then </small>
              {plan.monthlyLabel}
              <small> /month</small>
            </p>
            <p>{plan.description}</p>
            <ul>
              <li><Check size={20} aria-hidden="true" />{plan.minutes.toLocaleString('en-US')} minutes of calls a month</li>
              <li><Check size={20} aria-hidden="true" />Answers 24/7 and texts you the lead</li>
              <li><Check size={20} aria-hidden="true" />First 7 days free, $0 setup</li>
            </ul>
            <p className="f-fine">Need more minutes? Extra minutes are {plan.overageLabel.replace(' after included usage', '')}.</p>
            <TrackedCheckoutLink className={plan.featured ? 'btn block' : 'btn green block'} href={`/api/checkout?plan=${plan.key}`} plan={plan.key}>
              Start my free 7 days
            </TrackedCheckoutLink>
            <p className="fine">Card required. Not charged for 7 days. Cancel before then and pay nothing.</p>
          </article>
        );
      })}
    </div>
  );
}

export function PostcardPrice() {
  const rows = postcardPackageRows();
  return (
    <div className="mail-price">
      <div>
        <span className="f-eyebrow" style={{ color: 'var(--sun)' }}>YardMailer postcards</span>
        <h3>Pay once to set up, then only for the cards you send.</h3>
        <p className="amount">{POSTCARD_SETUP_LABEL} <span style={{ fontSize: 20, fontWeight: 700 }}>one-time setup</span></p>
        <p>
          Then {POSTCARD_SIZES['4x6'].unitLabel} per 4×6 card or {POSTCARD_SIZES['6x9'].unitLabel} per 6×9 card.
          Printing, postage, and mailing are included. The setup fee is charged once per customer.
        </p>
        <p style={{ marginTop: 22 }}>
          <Link className="btn btn-light" href="/postcards#packages">
            See postcard packages <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </p>
      </div>
      <div>
        <table>
          <caption className="sr">Total cost including the one-time setup</caption>
          <thead>
            <tr>
              <th scope="col">Cards</th>
              <th scope="col">4×6 total</th>
              <th scope="col">6×9 total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.quantity}>
                <td>{row.quantity} cards</td>
                <td>{row.fourBySixLabel}</td>
                <td>{row.sixByNineLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ fontSize: 15 }}>Totals include the {POSTCARD_SETUP_LABEL} setup. Want a different amount? Choose a custom quantity of 100 or more.</p>
      </div>
    </div>
  );
}

export function TradePicker() {
  return (
    <div className="trades">
      {TRADES.map((trade) => (
        <Link key={trade.slug} className="trade" href={`/trades/${trade.slug}`}>
          <span className="f-icon"><TradeIcon name={trade.icon} /></span>
          <strong>{trade.name}</strong>
          <span>{trade.moment}</span>
          <span className="go">See how it helps <ArrowRight size={18} aria-hidden="true" /></span>
        </Link>
      ))}
    </div>
  );
}

export function DemoCallLink() {
  return (
    <a className="demo-call" href={LIVE_DEMO_PHONE_HREF} aria-label={`Call the live demo at ${LIVE_DEMO_PHONE_DISPLAY}`}>
      <Phone size={28} aria-hidden="true" />
      <span>
        Call the live demo: {LIVE_DEMO_PHONE_DISPLAY}
        <small>It answers as a sample HVAC company. Ask for a tune-up and see what you get.</small>
      </span>
    </a>
  );
}

export function SampleLeadText({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <div className="bubble">
        <b>New lead from a missed call</b>
        <dl>
          <dt>Caller</dt>
          <dd>Dana · (555) 555-0142</dd>
          <dt>Needs</dt>
          <dd>Water heater leaking in the garage. Wants someone tomorrow morning.</dd>
        </dl>
        <time>7:42 PM · after hours</time>
      </div>
    </div>
  );
}
