'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import Link from 'next/link';
import fpg from '@/components/fpg/fpg.module.css';
import styles from '@/components/fpg/radar.module.css';
import { FPG_PLANS } from '@/lib/fpg/site';
import type { RadarFinding, RadarQuote, RadarReport } from '@/lib/fpg/radar';

type Teaser = {
  business: string;
  trade: string;
  town: string;
  website: string;
  generatedAt: string;
  source: RadarReport['source'];
  findings: RadarFinding[];
};

const BLOB_KEY = 'fpg-radar-blob';
const TEASER_KEY = 'fpg-radar-teaser';
const CHECKOUT_KEY = 'fpg-radar-checkout';

function Quotes({ quotes }: { quotes: RadarQuote[] }) {
  if (!quotes.length) return null;
  return (
    <>
      {quotes.map((quote) => (
        <blockquote className={styles.quote} key={`${quote.source}-${quote.text.slice(0, 24)}`}>
          “{quote.text}”
          <cite>{quote.source}</cite>
        </blockquote>
      ))}
    </>
  );
}

export function RadarApp() {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [teaser, setTeaser] = useState<Teaser | null>(null);
  const [report, setReport] = useState<RadarReport | null>(null);
  const [blob, setBlob] = useState('');
  const [checkoutConfigured, setCheckoutConfigured] = useState(false);
  const [unlockEmail, setUnlockEmail] = useState('');
  const [restoreEmail, setRestoreEmail] = useState('');
  const [canceled, setCanceled] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(BLOB_KEY) || '';
    const storedTeaser = sessionStorage.getItem(TEASER_KEY) || '';
    if (stored) setBlob(stored);
    if (storedTeaser) {
      try {
        setTeaser(JSON.parse(storedTeaser) as Teaser);
      } catch {
        sessionStorage.removeItem(TEASER_KEY);
      }
    }
    const search = new URLSearchParams(window.location.search);
    const sessionId = search.get('session_id') || '';
    const restoreToken = search.get('restore') || '';
    if (sessionStorage.getItem(CHECKOUT_KEY) === '1') setCheckoutConfigured(true);
    if (sessionId && stored) {
      void unlock({ blob: stored, sessionId });
    } else if (restoreToken) {
      void unlock({ blob: stored, restoreToken });
    } else if (stored) {
      void unlock({ blob: stored });
    } else if (sessionId && !stored) {
      setError('Payment returned, but this browser no longer has the report. Generate the teaser again, then restore with the checkout email if you bought monthly refresh.');
    }
    if (search.get('checkout') === 'unavailable') {
      setError('Stripe checkout is not configured on this site yet. Unlock with email, or add STRIPE_SECRET_KEY.');
    }
    if (search.get('radar_canceled')) setCanceled(true);
    document.body.classList.add('radar-print');
    return () => document.body.classList.remove('radar-print');
  }, []);

  async function unlock(payload: { blob: string; email?: string; sessionId?: string; restore?: boolean; restoreToken?: string }) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/radar/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string; report?: RadarReport; pendingRestore?: boolean; restored?: boolean; message?: string };
      if (data.pendingRestore || data.restored) {
        setError(data.message || 'If that email has an active monthly refresh, a restore link is on its way.');
        return;
      }
      if (!res.ok || !data.report) {
        if (!payload.email && !payload.sessionId && !payload.restoreToken && (res.status === 401 || res.status === 429)) return;
        setError(data.error || 'Could not unlock the full report.');
        return;
      }
      setReport(data.report);
      setTeaser((current) => current ?? {
        business: data.report!.business,
        trade: data.report!.trade,
        town: data.report!.town,
        website: data.report!.website,
        generatedAt: data.report!.generatedAt,
        source: data.report!.source,
        findings: data.report!.findings.slice(0, 3),
      });
    } catch {
      setError('Could not unlock the full report.');
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    setBusy(true);
    setError('');
    setReport(null);
    try {
      const res = await fetch('/api/radar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: value('business'),
          trade: value('trade'),
          town: value('town'),
          website: value('website'),
          competitors: value('competitors'),
          reviews: value('reviews'),
          competitorReviews: value('competitorReviews'),
          company_site: value('company_site'),
        }),
      });
      const payload = (await res.json()) as {
        error?: string;
        teaser?: Teaser;
        blob?: string;
        report?: RadarReport | null;
        checkoutConfigured?: boolean;
      };
      if (!res.ok || !payload.teaser) {
        setError(payload.error || 'Could not build that report.');
        return;
      }
      setTeaser(payload.teaser);
      sessionStorage.setItem(TEASER_KEY, JSON.stringify(payload.teaser));
      setCheckoutConfigured(Boolean(payload.checkoutConfigured));
      sessionStorage.setItem(CHECKOUT_KEY, payload.checkoutConfigured ? '1' : '0');
      if (payload.blob) {
        setBlob(payload.blob);
        sessionStorage.setItem(BLOB_KEY, payload.blob);
      } else {
        setError('The teaser loaded, but the full report could not be sealed for unlock. Try again.');
      }
      if (payload.report) setReport(payload.report);
    } catch {
      setError('Could not build that report.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form className={`${styles.form} ${styles.noPrint}`} onSubmit={onSubmit}>
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor={`${id}-company`}>Company website</label>
          <input id={`${id}-company`} name="company_site" tabIndex={-1} autoComplete="off" />
        </div>
        <div className={styles.row}>
          <label className={styles.field}>
            Business name
            <input name="business" required maxLength={120} autoComplete="organization" />
          </label>
          <label className={styles.field}>
            Trade or service
            <input name="trade" required maxLength={60} placeholder="HVAC, plumbing, roofing…" />
          </label>
        </div>
        <div className={styles.row}>
          <label className={styles.field}>
            Town or service area
            <input name="town" required maxLength={80} placeholder="Cullman, AL" />
          </label>
          <label className={styles.field}>
            Website (optional)
            <input name="website" maxLength={300} inputMode="url" placeholder="yourbusiness.com" />
          </label>
        </div>
        <label className={styles.field}>
          Competitor names (optional)
          <input name="competitors" maxLength={400} placeholder="Nearby shops, comma separated" />
        </label>
        <label className={styles.field}>
          Your public review snippets or customer feedback (optional, strongly recommended)
          <textarea
            name="reviews"
            maxLength={12000}
            placeholder="Paste your shop’s public Google reviews, one per paragraph. Do not paste private messages."
          />
        </label>
        <label className={styles.field}>
          Competitor review snippets (optional)
          <textarea
            name="competitorReviews"
            maxLength={12000}
            placeholder="Paste public competitor reviews here so gaps are not mixed into your own praise and complaints."
          />
        </label>
        <p className={styles.note}>
          The free teaser shows the top 3 findings. Quotes are copied from the text you paste, or from live Google reviews only when that lookup is configured. This tool never invents customer sentences.
        </p>
        <button className={fpg.primary} type="submit" disabled={busy}>
          {busy ? 'Reading the reviews…' : 'Build my free teaser'}
        </button>
        {error ? <p className={styles.error}>{error}</p> : null}
        {canceled ? <p className={styles.note}>Checkout was canceled. The teaser is still free.</p> : null}
      </form>

      {teaser || report ? (
        <article className={styles.report} id="radar-report">
          <p className={styles.printOnly}>
            Customer Voice & Competitor Radar · {(teaser || report)!.business} · {(teaser || report)!.town}
          </p>
          <section className={fpg.section}>
            <span className={fpg.kicker}>Source</span>
            <div className={styles.source}>
              <p>
                <strong>{(teaser || report)!.source.label}</strong>
              </p>
              <p className={styles.note}>{(teaser || report)!.source.liveLookupNote}</p>
              <p className={styles.note}>{(teaser || report)!.source.guidance}</p>
            </div>
          </section>

          <section className={fpg.section}>
            <span className={fpg.kicker}>Free teaser · top 3 findings</span>
            <h2 className={fpg.h2}>What the reviews say first</h2>
            <ul className={fpg.grid3}>
              {(teaser || report)!.findings.map((finding) => (
                <li className={fpg.card} key={finding.title}>
                  <h3>{finding.title}</h3>
                  <p>{finding.detail}</p>
                  <Quotes quotes={finding.quotes} />
                </li>
              ))}
            </ul>
          </section>

          {!report ? (
            <section className={`${fpg.section} ${styles.noPrint}`}>
              <div className={styles.lock}>
                <span className={fpg.kicker}>Full report</span>
                <h2 className={fpg.h2}>Unlock competitor gaps, 5 Google posts, and 5 AI-search FAQs</h2>
                <p className={fpg.body}>
                  Enter an email to open the full report on this page, or pay $29 once. Monthly refresh is $29 a month. Nothing is published for you.
                </p>
                <form
                  className={styles.form}
                  onSubmit={(event) => {
                    event.preventDefault();
                    void unlock({ blob, email: unlockEmail });
                  }}
                >
                  <label className={styles.field}>
                    Email to unlock
                    <input
                      type="email"
                      required
                      value={unlockEmail}
                      onChange={(event) => setUnlockEmail(event.target.value)}
                      autoComplete="email"
                    />
                  </label>
                  <button className={fpg.primary} type="submit" disabled={busy || !blob}>
                    Email me the full report
                  </button>
                </form>
                <div className={fpg.actions}>
                  {/* Checkout GET routes must stay plain anchors so Next.js does not prefetch a Stripe session. */}
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                  <a className={fpg.primary} href="/buy/radar/report">
                    Pay $29 for the full report
                  </a>
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                  <a className={fpg.secondary} href="/buy/radar/refresh">
                    Monthly refresh $29/mo
                  </a>
                </div>
                <form
                  className={styles.form}
                  onSubmit={(event) => {
                    event.preventDefault();
                    void unlock({ blob, email: restoreEmail, restore: true });
                  }}
                >
                  <label className={styles.field}>
                    Already paying for monthly refresh? Restore with the checkout email
                    <input
                      type="email"
                      value={restoreEmail}
                      onChange={(event) => setRestoreEmail(event.target.value)}
                      autoComplete="email"
                    />
                  </label>
                  <button className={fpg.secondary} type="submit" disabled={busy || !blob || !restoreEmail}>
                    Email a restore link
                  </button>
                </form>
                <p className={styles.note}>
                  {checkoutConfigured
                    ? 'Checkout opens Stripe and charges $29 for the full report, or $29 a month for refresh.'
                    : 'Stripe is not configured yet, so the pay buttons return here. Email unlock still opens the full report.'}
                </p>
              </div>
            </section>
          ) : (
            <FullReport report={report} />
          )}
        </article>
      ) : null}
    </div>
  );
}

function FullReport({ report }: { report: RadarReport }) {
  return (
    <>
      <section className={fpg.section}>
        <span className={fpg.kicker}>Praise</span>
        <h2 className={fpg.h2}>What customers thank you for</h2>
        {report.praise.length ? (
          report.praise.map((theme) => (
            <div className={fpg.card} key={theme.theme} style={{ marginBottom: 12 }}>
              <h3>{theme.theme}</h3>
              <Quotes quotes={theme.quotes} />
            </div>
          ))
        ) : (
          <p className={fpg.body}>No praise quotes were in the source text.</p>
        )}
      </section>
      <section className={fpg.section}>
        <span className={fpg.kicker}>Complaints</span>
        <h2 className={fpg.h2}>What customers say went wrong</h2>
        {report.complaints.length ? (
          report.complaints.map((theme) => (
            <div className={fpg.card} key={theme.theme} style={{ marginBottom: 12 }}>
              <h3>{theme.theme}</h3>
              <Quotes quotes={theme.quotes} />
            </div>
          ))
        ) : (
          <p className={fpg.body}>No complaint quotes were in the source text.</p>
        )}
      </section>
      <section className={fpg.section}>
        <span className={fpg.kicker}>Competitor gaps</span>
        <h2 className={fpg.h2}>Where nearby shops lose the job</h2>
        {report.competitorGaps.map((gap) => (
          <div className={fpg.card} key={gap.gap} style={{ marginBottom: 12 }}>
            <h3>{gap.gap}</h3>
            <p>{gap.evidence}</p>
            <Quotes quotes={gap.quotes} />
          </div>
        ))}
      </section>
      <section className={fpg.section}>
        <span className={fpg.kicker}>Google Business Profile</span>
        <h2 className={fpg.h2}>Five posts written from the source language</h2>
        {report.gbpPosts.map((post) => (
          <div className={fpg.card} key={post.title} style={{ marginBottom: 12 }}>
            <h3>{post.title}</h3>
            <p>{post.body}</p>
            <p className={fpg.fine}>Based on: {post.basedOn}</p>
          </div>
        ))}
      </section>
      <section className={fpg.section}>
        <span className={fpg.kicker}>AI search FAQs</span>
        <h2 className={fpg.h2}>Five Q&A blocks Google and AI answers can quote</h2>
        <div className={fpg.faq}>
          {report.geoFaqs.map((faq) => (
            <details key={faq.q} open>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className={`${fpg.section} ${styles.noPrint}`}>
        <div className={fpg.actions}>
          <button className={fpg.primary} type="button" onClick={() => window.print()}>
            Print or save PDF
          </button>
        </div>
      </section>
      <section className={fpg.section}>
        <span className={fpg.kicker}>Keep the profile busy</span>
        <h2 className={fpg.h2}>Put these posts on a monthly plan</h2>
        <p className={fpg.body}>
          Front Porch Growth can publish Google posts, ask for reviews, and keep the profile current. Month to month. You approve the work.
        </p>
        <ul className={fpg.grid3}>
          {FPG_PLANS.map((plan) => (
            <li className={fpg.card} key={plan.key}>
              <h3>{plan.name}</h3>
              <p>{plan.blurb}</p>
              <span className={fpg.price}>
                {plan.price}
                {plan.period}
              </span>
              <p>
                <a className={fpg.primary} href={plan.href}>
                  Choose {plan.name}
                </a>
              </p>
            </li>
          ))}
        </ul>
        <p className={fpg.fine}>
          Want the done-for-you AI search work instead? <Link href="/ai-search-visibility">See AI Search Visibility</Link>.
        </p>
      </section>
    </>
  );
}
