'use client';

import { useState } from 'react';
import {
  BUSY_LINE_SUMMARY,
  CARRIERS,
  RING_SECONDS,
  forwardingSteps,
  formatUs,
  genericStarCodes,
  pbxOverflowSteps,
  ringsLabel,
  type CarrierKey,
  type ForwardMode,
} from '@/lib/ava/onboarding/forwarding';
import styles from './onboarding-tools.module.css';

/**
 * Per-carrier forwarding instructions. "Ring me first" sends only unanswered/busy calls to Ava,
 * after the ring time the owner picks (GSM carriers).
 */
export function CarrierForwarding({ avaNumber }: { avaNumber?: string | null }) {
  const [carrier, setCarrier] = useState<CarrierKey>('att');
  const [mode, setMode] = useState<ForwardMode>('missed');
  const [seconds, setSeconds] = useState(20);
  const steps = forwardingSteps(carrier, mode, avaNumber || '', seconds);
  const generic = genericStarCodes(avaNumber || '');
  const pbx = pbxOverflowSteps(avaNumber || '');
  const hasNumber = Boolean(avaNumber && avaNumber.replace(/\D/g, '').length >= 10);

  return (
    <section className={styles.box} aria-label="Forward your line to Ava">
      <h3>Forward your line to Ava</h3>
      <p>
        {hasNumber
          ? `Your Ava number is ${formatUs(avaNumber!)}. Dial the code from your business phone, then call your number from another phone to test.`
          : 'Your Ava number is assigned during setup. These are the codes you will dial; AVANUMBER becomes your Ava number.'}
      </p>
      <p>{BUSY_LINE_SUMMARY}</p>
      <p className={styles.small}>
        You can also give callers the Ava number as a dedicated receptionist line. Forwarding is only needed if you want
        to keep your current cell, office, or published number.
      </p>
      <div className={styles.row}>
        <select value={carrier} onChange={(e) => setCarrier(e.target.value as CarrierKey)} aria-label="Your phone carrier">
          {CARRIERS.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.modes} role="radiogroup" aria-label="Which calls go to Ava">
        <label>
          <input type="radio" name="fwd-mode" checked={mode === 'missed'} onChange={() => setMode('missed')} /> Ring me first, then Ava
        </label>
        <label>
          <input type="radio" name="fwd-mode" checked={mode === 'all'} onChange={() => setMode('all')} /> Ava answers every call
        </label>
      </div>
      {mode === 'missed' && (carrier === 'att' || carrier === 'tmobile') ? (
        <div className={styles.row}>
          <select value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} aria-label="How long your phone rings first">
            {RING_SECONDS.map((s) => (
              <option key={s} value={s}>
                Ring {s} seconds first ({ringsLabel(s)})
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {steps.dial.length ? (
        <>
          <p className={styles.small}>Dial, press call, and wait for the confirmation:</p>
          <ul className={styles.codes}>
            {steps.dial.map((code) => (
              <li key={code}>
                <code>{code}</code>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {steps.notes.map((note) => (
        <p key={note} className={styles.small}>
          {note}
        </p>
      ))}
      {steps.undo.length ? (
        <p className={styles.small}>
          To turn it off, dial {steps.undo.map((c, i) => (
            <span key={c}>
              {i ? ', ' : ''}
              <code>{c}</code>
            </span>
          ))}
          .
        </p>
      ) : null}

      {carrier !== 'other' ? (
        <>
          <h3>If a star code does not work</h3>
          <p className={styles.small}>
            Many US carriers use *71 to forward when busy or unanswered, *72 to forward every call, and *73 to turn
            forwarding off. Confirm with your carrier before you rely on these.
          </p>
          <ul className={styles.codes}>
            {generic.dial.map((code) => (
              <li key={code}>
                <code>{code}</code>
              </li>
            ))}
          </ul>
          <p className={styles.small}>
            To turn generic forwarding off, dial <code>*73</code>.
          </p>
        </>
      ) : null}

      <h3>Multi-line office phones, PBX, and VoIP</h3>
      <ol className={styles.small}>
        {pbx.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className={styles.small}>
        Ava can take more than one forwarded call at the same time, up to the voice platform’s concurrent-call limit.
        Your phone system still has to send the second caller to the receptionist number.
      </p>
    </section>
  );
}
