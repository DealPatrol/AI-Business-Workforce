'use client';

import { useMemo, useState } from 'react';
import styles from '@/components/er/er-site.module.css';
import {
  APPLICANT_ROLES,
  SAMPLE_REPLY,
  afterHoursSmsDraft,
  defaultQuestions,
  protectedQuestionHits,
  summarizeApplicantReply,
  type ApplicantRole,
} from '@/lib/er/applicant-screening';

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={styles.btnLight}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1800);
        });
      }}
    >
      {done ? 'Copied' : 'Copy draft'}
    </button>
  );
}

export function ApplicantScreeningDemo() {
  const [role, setRole] = useState<ApplicantRole>('hvac');
  const [business, setBusiness] = useState('Porchlight Heating & Air');
  const [questions, setQuestions] = useState(() => defaultQuestions('hvac'));
  const [reply, setReply] = useState('');
  const roleLabel = APPLICANT_ROLES.find((item) => item.id === role)?.label ?? 'this role';
  const hits = protectedQuestionHits(questions);
  const safeQuestions = questions.filter((question) => protectedQuestionHits([question]).length === 0);
  const draft = useMemo(() => afterHoursSmsDraft({ business, roleLabel, questions: safeQuestions }), [business, roleLabel, safeQuestions]);
  const summary = reply.trim() ? summarizeApplicantReply(questions, reply) : null;

  function pickRole(next: ApplicantRole) {
    setRole(next);
    setQuestions(defaultQuestions(next));
    setReply('');
  }

  return (
    <div className={styles.tool}>
      <p className={styles.fine}>
        Demo only. Everything stays in this browser. Nothing is sent. This page is not wired to Twilio.
      </p>
      <div className={styles.fields}>
        <label className={styles.field}>
          Business name
          <input value={business} onChange={(event) => setBusiness(event.target.value)} />
        </label>
        <label className={styles.field}>
          Role
          <select value={role} onChange={(event) => pickRole(event.target.value as ApplicantRole)}>
            {APPLICANT_ROLES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <h3>Screening questions</h3>
      <p className={styles.fine}>Edit the job-related questions. Do not add age, religion, disability, family status, or similar traits.</p>
      {questions.map((question, index) => (
        <label className={styles.field} key={`${role}-${index}`}>
          Question {index + 1}
          <input
            value={question}
            onChange={(event) => setQuestions((current) => current.map((item, i) => (i === index ? event.target.value : item)))}
          />
        </label>
      ))}
      {hits.length ? (
        <p role="alert" style={{ background: '#f8e6d8', border: '1px solid #b8642f', borderRadius: 10, padding: '10px 12px' }}>
          Remove protected-topic wording: {hits.map((hit) => hit.label).join(', ')}. Keep questions on the work itself. Flagged questions are left out of the draft.
        </p>
      ) : null}

      <h3>Copy-only after-hours draft</h3>
      <p className={styles.fine}>Paste this into your own phone only for applicants who agreed to receive texts. This page cannot send it.</p>
      <textarea readOnly rows={8} value={draft} style={{ width: '100%', font: 'inherit', padding: 12 }} />
      <div style={{ marginTop: 10 }}>
        <CopyButton text={draft} />
      </div>

      <h3>Paste applicant replies</h3>
      <label className={styles.field}>
        Reply text
        <textarea rows={6} value={reply} onChange={(event) => setReply(event.target.value)} placeholder={SAMPLE_REPLY} />
      </label>
      <button type="button" className={styles.btnLight} onClick={() => setReply(SAMPLE_REPLY)}>
        Load SAMPLE reply
      </button>
      {summary ? (
        <div style={{ marginTop: 16 }}>
          <p>
            Answered {summary.answered} of {questions.length} questions.
          </p>
          {summary.caution ? <p role="alert">{summary.caution}</p> : null}
          <ul className={styles.list}>
            {summary.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          {summary.missing.length ? (
            <p>Missing: {summary.missing.join(' ')}</p>
          ) : null}
          <h3>Suggested interview questions</h3>
          <ol className={styles.list}>
            {summary.interviewQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
          <p className={styles.fine}>Final hiring decisions stay with the business.</p>
        </div>
      ) : null}

    </div>
  );
}
