'use client';

import { FormEvent, useMemo, useState } from 'react';
import styles from '../../photo-quote.module.css';

type ReviewLine = {
  id: string;
  kind: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  priceSource: string;
};

type ReviewQuote = {
  status: string;
  lines: ReviewLine[];
  taxRate: number;
  depositPercent: number;
  depositUrl: string | null;
  depositMessage: string | null;
  declineReason: string | null;
};

function money(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

type ReviewFormProps = { token: string; quote: ReviewQuote };

export default function ReviewForm({ token, quote }: ReviewFormProps) {
  const [lines, setLines] = useState(quote.lines);
  const [status, setStatus] = useState(quote.status);
  const [depositUrl, setDepositUrl] = useState(quote.depositUrl);
  const [message, setMessage] = useState(quote.depositMessage);
  const [declineReason, setDeclineReason] = useState(quote.declineReason || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const subtotal = useMemo(
    () => Math.round(lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0) * 100) / 100,
    [lines],
  );
  const tax = Math.round(subtotal * (quote.taxRate / 100) * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const deposit = Math.round(total * (quote.depositPercent / 100) * 100) / 100;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = submitter?.value === 'decline' ? 'decline' : 'approve';
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/estimate-review/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          reason: declineReason,
          items: lines.map((line) => ({
            id: line.id,
            description: line.description,
            quantity: line.quantity,
            unit: line.unit,
            unitPrice: line.unitPrice,
          })),
        }),
      });
      const result = await response.json() as { error?: string; estimate?: ReviewQuote };
      if (!response.ok || !result.estimate) {
        setError(result.error || 'Could not save the review.');
        setBusy(false);
        return;
      }
      setStatus(result.estimate.status);
      setDepositUrl(result.estimate.depositUrl);
      setMessage(result.estimate.depositMessage);
      setDeclineReason(result.estimate.declineReason || '');
      setLines(result.estimate.lines);
    } catch {
      setError('Could not save the review.');
    } finally {
      setBusy(false);
    }
  }

  if (status === 'approved' || status === 'declined') {
    return (
      <div className={styles.success}>
        <span className={styles.eyebrow}>{status === 'approved' ? 'APPROVED' : 'DECLINED'}</span>
        <h2>{status === 'approved' ? 'Estimate approved.' : 'Estimate declined.'}</h2>
        <p className={styles.lede}>{message || declineReason || 'Saved.'}</p>
        {depositUrl && <a className={styles.link} href={depositUrl}>{depositUrl}</a>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div className={styles.lines}>
        {lines.map((line, index) => (
          <div className={styles.line} key={line.id}>
            <div>
              <span className={styles.kind}>{line.kind}</span>
              <strong>{line.description}</strong>
              {line.unitPrice <= 0 && <div className={styles.needs}>Needs your price</div>}
            </div>
            <label>
              Qty ({line.unit})
              <input
                aria-label={`Quantity for ${line.description}`}
                inputMode="decimal"
                min="0"
                step="0.01"
                type="number"
                value={line.quantity}
                onChange={(event) => {
                  const quantity = Number(event.target.value);
                  setLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity } : item));
                }}
              />
            </label>
            <label>
              Unit price
              <input
                aria-label={`Unit price for ${line.description}`}
                inputMode="decimal"
                min="0"
                step="0.01"
                type="number"
                value={line.unitPrice}
                onChange={(event) => {
                  const unitPrice = Number(event.target.value);
                  setLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unitPrice, priceSource: 'edited' } : item));
                }}
              />
            </label>
            <div className={styles.lineTotal}>{money(line.quantity * line.unitPrice)}</div>
          </div>
        ))}
      </div>
      <div className={styles.summary} style={{ marginTop: 18 }}>
        <p><span>Subtotal</span><span>{money(subtotal)}</span></p>
        {quote.taxRate > 0 && <p><span>Tax ({quote.taxRate}%)</span><span>{money(tax)}</span></p>}
        <p className={styles.total}><span>Total</span><span>{money(total)}</span></p>
        <p><span>Customer deposit ({quote.depositPercent}%)</span><span>{money(deposit)}</span></p>
      </div>
      <label style={{ marginTop: 16 }}>
        Note if you decline
        <textarea value={declineReason} maxLength={500} onChange={(event) => setDeclineReason(event.target.value)} />
      </label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.actions}>
        <button disabled={busy} type="submit" value="approve">{busy ? 'Saving…' : 'Approve and create deposit link'}</button>
        <button className={styles.secondary} disabled={busy} type="submit" value="decline">Decline</button>
      </div>
    </form>
  );
}
