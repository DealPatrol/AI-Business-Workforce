'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Loader2, Mail, Sparkles } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { AVA_VOICE_OPTIONS, OWN_VOICE_KEY } from '@/lib/ava/voice-options';
import { AVA_STORE_OFFER } from '@/lib/ava/store-pricing';
import { buildWebChatEmbedSnippet } from '@/lib/ava/channels';
import {
  AVA_PLANS,
  avaPlanBillingLine,
  avaPlanPriceLine,
  isAvaPlanKey,
  type AvaPlanKey,
} from '@/lib/ava/pricing';
import styles from './onboarding.module.css';
import { WebsiteImport, type WebsiteDraft } from '@/components/ava/onboarding/WebsiteImport';
import { CarrierForwarding } from '@/components/ava/onboarding/CarrierForwarding';
import toolStyles from '@/components/ava/onboarding/onboarding-tools.module.css';
import { AVA_PLAN_KEYS } from '@/lib/ava/pricing';
import { readAttribution, readBrowserIds } from '@/lib/analytics/attribution';
import { CheckoutSuccessTracking } from '@/components/analytics/CheckoutSuccessTracking';
import { splitContact } from '@/lib/analytics/contact';
import { TrackedCheckoutLink } from '@/components/analytics/TrackedCheckoutLink';
import { trackOnboardingSubmitted } from '@/lib/analytics/events';
import { trackVercelEvent } from '@/lib/analytics/vercel-events';

const CONTACT_EMAIL = 'colecollins763@gmail.com';

type SubmissionStatus = 'idle' | 'sending' | 'sent' | 'email';

type OnboardingResponse = {
  onboardingId?: string | null;
  provisioning?: {
    status?: string;
    message?: string;
    agentId?: string | null;
  };
  channels?: {
    channelVoice?: boolean;
    channelSms?: boolean;
    channelWebChat?: boolean;
  };
  webChatEmbed?: string | null;
};

type Prefill = {
  businessName: string;
  businessHours: string;
  services: string;
  callHandlingRules: string;
  calendarPreference: string;
  urgentCallRules: string;
  staffName: string;
  staffContact: string;
  plan: string;
};

const emptyPrefill: Prefill = {
  businessName: '',
  businessHours: '',
  services: '',
  callHandlingRules: '',
  calendarPreference: '',
  urgentCallRules: '',
  staffName: '',
  staffContact: '',
  plan: '',
};

function buildEmailFallback(
  form: HTMLFormElement,
  result: OnboardingResponse,
  attribution: Record<string, string>,
) {
  const data = new FormData(form);
  const subject = encodeURIComponent(
    `Executive Receptionist setup — ${String(data.get('businessName') || 'New business')}`,
  );
  const body = encodeURIComponent(
    [
      `Business: ${data.get('businessName') || ''}`,
      `Business hours: ${data.get('businessHours') || ''}`,
      `Services offered: ${data.get('services') || ''}`,
      '',
      `Call-handling rules:\n${data.get('callHandlingRules') || ''}`,
      '',
      `Staff contact: ${data.get('staffName') || ''}`,
      `Phone: ${data.get('staffPhone') || ''}`,
      `Email: ${data.get('staffEmail') || ''}`,
      `Lead handoff: ${data.get('leadHandoff') || ''}`,
      '',
      `Urgent-call rules:\n${data.get('urgentCallRules') || ''}`,
      `Preferred Executive Receptionist voice: ${data.get('preferredVoice') || 'No preference'}`,
      '',
      `Stripe Checkout session: ${data.get('sessionId') || ''}`,
      `Selected plan: ${data.get('plan') || ''}`,
      `Qualification: ${data.get('qualificationId') || ''}`,
      `Onboarding record: ${result.onboardingId || 'Not persisted'}`,
      `Agent status: ${result.provisioning?.status || 'pending_manual'}`,
      `Next provisioning step: ${result.provisioning?.message || 'Cole must complete setup.'}`,
      ...Object.entries(attribution).map(([key, value]) => `${key}: ${value}`),
    ].join('\n'),
  );

  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

function AvaOnboardingForm() {
  const searchParams = useSearchParams();
  const qualificationId = searchParams.get('qualificationId') || '';
  const prefillToken = searchParams.get('prefillToken') || searchParams.get('token') || '';
  const [provisionNote, setProvisionNote] = useState('');
  const [webChatEmbed, setWebChatEmbed] = useState('');
  const [webChatAgentId, setWebChatAgentId] = useState('');
  const [status, setStatus] = useState<SubmissionStatus>('idle');
  const [error, setError] = useState('');
  const [emailFallback, setEmailFallback] = useState('');
  const [prefill, setPrefill] = useState<Prefill>({
    ...emptyPrefill,
    plan: searchParams.get('plan') || '',
  });
  const [prefillNote, setPrefillNote] = useState('');
  const [formKey, setFormKey] = useState(0);
  const [wantedOwnVoice, setWantedOwnVoice] = useState(false);

  function applyWebsiteDraft(draft: WebsiteDraft) {
    const { profile } = draft;
    setPrefill((current) => ({
      ...current,
      businessName: profile.businessName || current.businessName,
      businessHours: profile.hours || current.businessHours,
      services: draft.servicesDraft || current.services,
    }));
    setFormKey((k) => k + 1);
  }
  const [prefillReady, setPrefillReady] = useState(!qualificationId);
  const [linkState, setLinkState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [linkMessage, setLinkMessage] = useState('');
  const [linkError, setLinkError] = useState('');
  const sessionId = searchParams.get('session_id') || '';
  const [editToken, setEditToken] = useState(searchParams.get('edit_token') || '');

  useEffect(() => {
    if (!document.getElementById('elevenlabs-convai-embed')) {
      const script = document.createElement('script');
      script.id = 'elevenlabs-convai-embed';
      script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
      script.async = true;
      script.type = 'text/javascript';
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!sessionId) {
      setEditToken('');
      return;
    }
    const storageKey = `ava-destination-edit:${sessionId}`;
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('edit_token') || '';
    const fromStorage = window.sessionStorage.getItem(storageKey) || '';
    const token = fromUrl || fromStorage;
    setEditToken(token);
    if (fromUrl) window.sessionStorage.setItem(storageKey, fromUrl);
    if (!fromUrl) return;
    params.delete('edit_token');
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
    );
  }, [sessionId]);

  useEffect(() => {
    if (!qualificationId) {
      setPrefillReady(true);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const qs = new URLSearchParams({ id: qualificationId });
        if (prefillToken) qs.set('token', prefillToken);
        const res = await fetch(`/api/ava/sales/qualify?${qs.toString()}`, {
          cache: 'no-store',
        });
        const data = await res.json();
        if (!res.ok || !data.qualification) {
          if (!cancelled) {
            setPrefillNote('Could not load Executive Receptionist answers — fill the form manually.');
            setPrefillReady(true);
          }
          return;
        }
        const q = data.qualification;
        if (cancelled) return;
        setPrefill({
          businessName: q.businessName || '',
          businessHours: q.businessHours || '',
          services: q.services || '',
          callHandlingRules: q.callHandlingRules || '',
          calendarPreference: q.calendarPreference || '',
          urgentCallRules: q.urgentCallRules || '',
          staffName: q.staffName || '',
          staffContact: q.staffContact || '',
          plan: searchParams.get('plan') || q.planInterest || '',
        });
        setPrefillNote(
          data.access === 'full'
            ? 'Prefilling from your Executive Receptionist conversation.'
            : 'Prefilling business answers. Re-enter staff contact if blank (token expired or missing).',
        );
        setPrefillReady(true);
      } catch {
        if (!cancelled) {
          setPrefillNote('Could not load Executive Receptionist answers — fill the form manually.');
          setPrefillReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [qualificationId, prefillToken, searchParams]);

  async function requestDestinationLink() {
    setLinkState('sending');
    setLinkMessage('');
    setLinkError('');
    try {
      const response = await fetch('/api/ava/onboarding/destination-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Could not send the change link.');
      }
      setLinkMessage(
        typeof result.message === 'string'
          ? result.message
          : 'We sent a change link to the email on your Stripe checkout.',
      );
      setLinkState('sent');
    } catch (linkRequestError) {
      setLinkError(
        linkRequestError instanceof Error
          ? linkRequestError.message
          : 'Could not send the change link.',
      );
      setLinkState('idle');
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    setError('');
    setEmailFallback('');

    const form = event.currentTarget;
    const formPayload = Object.fromEntries(new FormData(form).entries()) as Record<
      string,
      FormDataEntryValue
    >;
    const payload: Record<string, FormDataEntryValue | string | boolean> = {
      ...formPayload,
      calendarPreference: String(
        formPayload.leadHandoff || 'The owner gets the details and follows up with the caller.',
      ),
      // Explicit booleans so unchecked boxes are not treated as defaults.
      channelVoice: formPayload.channelVoice === 'true' || formPayload.channelVoice === 'on',
      channelSms: formPayload.channelSms === 'true' || formPayload.channelSms === 'on',
      channelWebChat: formPayload.channelWebChat === 'true' || formPayload.channelWebChat === 'on',
    };
    const eventId = crypto.randomUUID();
    const attribution = readAttribution();
    const { fbp, fbc } = readBrowserIds();
    const contact = {
      email: String(payload.staffEmail || splitContact(String(payload.staffContact || '')).email),
      phone: String(payload.staffPhone || splitContact(String(payload.staffContact || '')).phone),
    };

    try {
      const response = await fetch('/api/ava/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          eventId,
          fbp,
          fbc,
          pageUrl: window.location.href,
          attribution,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        if (result.code === 'destination_locked') {
          setError(
            typeof result.error === 'string'
              ? result.error
              : 'Lead phone and email are locked. Request a change link below.',
          );
          setStatus('idle');
          return;
        }
        if (result.emailFallback) {
          const fallback = buildEmailFallback(form, result, attribution);
          setEmailFallback(fallback);
          setStatus('email');
          window.location.href = fallback;
          return;
        }
        throw new Error(result.error || 'Could not send your setup details.');
      }

      setProvisionNote(
        typeof result.provisioning?.message === 'string' ? result.provisioning.message : '',
      );
      const agentId =
        typeof result.provisioning?.agentId === 'string' ? result.provisioning.agentId : '';
      setWebChatAgentId(agentId);
      if (result.channels?.channelWebChat) {
        setWebChatEmbed(
          typeof result.webChatEmbed === 'string' && result.webChatEmbed
            ? result.webChatEmbed
            : buildWebChatEmbedSnippet(agentId),
        );
      } else {
        setWebChatEmbed('');
      }
      trackOnboardingSubmitted({
        eventId: typeof result.eventId === 'string' ? result.eventId : eventId,
        email: contact.email,
        phone: contact.phone,
      });
      setWantedOwnVoice(String(payload.preferredVoice || '') === OWN_VOICE_KEY);
      setStatus('sent');
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Could not send your setup details.',
      );
      setStatus('idle');
    }
  }

  const selectedPlanRaw = (prefill.plan || searchParams.get('plan') || 'starter').toLowerCase();
  const selectedPlanKey: AvaPlanKey = isAvaPlanKey(selectedPlanRaw) ? selectedPlanRaw : 'starter';
  // Text-Back is not offered publicly, so an old textback link falls back to Core.
  const selectedPlan: AvaPlanKey = AVA_PLANS[selectedPlanKey].purchasable ? selectedPlanKey : 'core';
  const isStoreOnboarding = selectedPlanRaw === 'store';

  return (
    <main className={styles.page}>
      <CheckoutSuccessTracking sessionId={sessionId} plan={searchParams.get('plan') || undefined} />
      <nav className={styles.nav}>
        <Link href="/ava">
          <ArrowLeft /> Executive Receptionist
        </Link>
        <b>
          <Sparkles /> Executive Receptionist
        </b>
        <Link href="/privacy">Privacy</Link>
      </nav>

      <div className={styles.content}>
        <header className={styles.intro}>
          <span className={styles.eyebrow}>
            {searchParams.get('session_id') ? 'Executive Receptionist SETUP' : 'CHECKOUT STARTS YOUR PLAN'}
          </span>
          <h1>
            {searchParams.get('session_id')
              ? "You're in. Let's get Executive Receptionist ready."
              : 'Start your plan in Stripe, then send setup notes.'}
          </h1>
          <p>
              {searchParams.get('session_id')
              ? 'Checkout is confirmed and your plan is active. Submit this form and Executive Receptionist’s agent is created from your answers. The phone number stays pending until Cole attaches it.'
              : `${avaPlanPriceLine(selectedPlan)}. ${avaPlanBillingLine(selectedPlan)} $0 setup. This form emails Cole. It does not start billing by itself.`}
          </p>
          {prefillNote ? <p className={styles.notice}>{prefillNote}</p> : null}
        </header>

        <section className={styles.steps} aria-label="What happens next">
          <article className={styles.step}>
            <span>1</span>
            <b>Fill this out</b>
            <p>Tell us how your calls work.</p>
          </article>
          <article className={styles.step}>
            <span>2</span>
            <b>We set up Executive Receptionist</b>
            <p>Cole builds your call flow.</p>
          </article>
          <article className={styles.step}>
            <span>3</span>
            <b>Test one live call</b>
            <p>Check the flow with Cole.</p>
          </article>
          <article className={styles.step}>
            <span>4</span>
            <b>Launch</b>
            <p>Go live after the test passes.</p>
          </article>
        </section>

        <section className={styles.sample}>
          <div className={styles.sampleHeader}>
            <div>
              <span className={styles.eyebrow}>HEAR Executive Receptionist ON A CALL</span>
              <h2>Hear Executive Receptionist on a call</h2>
              <p>Sample landscaping receptionist call · about 54 seconds</p>
            </div>
            <Link href="/ava#talk-to-ava">Or talk to Executive Receptionist</Link>
          </div>
          <video
            className={styles.sampleVideo}
            controls
            playsInline
            preload="metadata"
            onPlay={() => trackVercelEvent('demo-play', { surface: 'onboarding-sample' })}
          >
            <source src="/ava-sample-call.mp4" type="video/mp4" />
            Your browser does not support HTML5 video.
          </video>
        </section>

        {status === 'sent' ? (
          <section className={styles.success} aria-live="polite">
            <CheckCircle2 />
            <h2>Cole has your setup details.</h2>
            <p>
              {provisionNote ||
                'If automatic setup is on, Executive Receptionist’s agent is created from this form. The phone number stays pending until Cole attaches it and you pass one live test call.'}
            </p>
            {webChatEmbed ? (
              <div className={styles.embedBox}>
                <h3>Website chat embed</h3>
                <p>
                  Paste this snippet before the closing <code>&lt;/body&gt;</code> on your site.
                  Visitors can talk or type. Voice answering still needs Cole to attach your phone
                  number.
                  {webChatAgentId
                    ? null
                    : ' Your agent ID is filled in after Cole finishes provisioning — he also has this snippet in the setup email.'}
                </p>
                <pre className={styles.embedCode}>{webChatEmbed}</pre>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => {
                    void navigator.clipboard?.writeText(webChatEmbed);
                  }}
                >
                  Copy embed code
                </button>
                {webChatAgentId ? (
                  <div className={styles.demoWidget}>
                    <p className={styles.notice}>Preview (same agent):</p>
                    <elevenlabs-convai agent-id={webChatAgentId}></elevenlabs-convai>
                  </div>
                ) : null}
              </div>
            ) : null}
            <p>
              Ava’s leads will show up on your desk. Sign in with the email you used at checkout and we will email you a
              link.
            </p>
            {wantedOwnVoice ? (
              <p className={styles.notice}>
                You asked to use your own voice. After you sign in, open Desk → Your voice, record a short sample, and
                preview the clone. Until then Ava uses Jen, the default voice.
              </p>
            ) : (
              <p className={styles.notice}>
                Want callers to hear you? After setup, open Desk → Your voice to clone your own voice.
              </p>
            )}
            <CarrierForwarding />
            <Link href="/login?next=/desk">
              {wantedOwnVoice ? 'Sign in and set up your voice' : 'Sign in to your desk'}
            </Link>{' '}
            <Link href="/ava">Return to Executive Receptionist</Link>
          </section>
        ) : !prefillReady ? (
            <p className={styles.notice}><Loader2 className={styles.spin} /> Loading your Executive Receptionist answers…</p>
          ) : (
          <>
          {!sessionId ? (
            <section className={styles.paywall}>
              <h2>Your plan starts at Stripe.</h2>
              <p>
                {`${avaPlanPriceLine(selectedPlan)}. ${avaPlanBillingLine(selectedPlan)}`}{' '}
                Checkout returns you here with the session attached.
              </p>
              {!isStoreOnboarding ? (
                <div className={toolStyles.plans} role="radiogroup" aria-label="Pick your plan">
                  {AVA_PLAN_KEYS.filter((key) => AVA_PLANS[key].purchasable).map((key) => (
                    <label key={key}>
                      <input
                        type="radio"
                        name="plan-pick"
                        checked={selectedPlan === key}
                        onChange={() => setPrefill((current) => ({ ...current, plan: key }))}
                      />
                      <b>{AVA_PLANS[key].label}</b>
                      <span>{AVA_PLANS[key].monthlyLabel}/mo · {AVA_PLANS[key].minutesLabel}</span>
                    </label>
                  ))}
                </div>
              ) : null}
              <TrackedCheckoutLink
                className={styles.checkout}
                href={`/api/checkout?plan=${selectedPlan}${
                  qualificationId ? `&qualificationId=${encodeURIComponent(qualificationId)}` : ''
                }${prefillToken ? `&prefillToken=${encodeURIComponent(prefillToken)}` : ''}`}
                plan={selectedPlan}
              >
                {AVA_PLANS[selectedPlan].firstMonthLabel ? `Start ${AVA_PLANS[selectedPlan].label} for ${AVA_PLANS[selectedPlan].firstMonthLabel}` : `Get ${AVA_PLANS[selectedPlan].label}`}
              </TrackedCheckoutLink>
            </section>
          ) : null}
          <WebsiteImport onDraft={applyWebsiteDraft} />
          <form key={formKey} className={styles.form} onSubmit={submit}>
            <header className={styles.formHeader}>
              <h2>How should Executive Receptionist handle your calls?</h2>
              <p>Short answers are fine. Cole will confirm the details during your live test.</p>
            </header>

            <fieldset className={styles.section}>
              <legend>Business</legend>
              <div className={styles.two}>
                <label>
                  Business name
                  <input
                    name="businessName"
                    required
                    autoComplete="organization"
                    defaultValue={prefill.businessName}
                  />
                </label>
                <label>
                  Hours
                  <input
                    name="businessHours"
                    required
                    placeholder="Mon–Fri, 7am–5pm CT"
                    autoComplete="off"
                    defaultValue={prefill.businessHours}
                  />
                </label>
              </div>
              <label>
                {isStoreOnboarding ? 'What you sell, plus your shipping, return, exchange and sizing policies' : 'Services'}
                <textarea
                  name="services"
                  required
                  rows={isStoreOnboarding ? 6 : 3}
                  placeholder={
                    isStoreOnboarding
                      ? 'Outdoor apparel. Ships in 1–2 business days; standard 3–5 days, free over $75. Returns within 30 days, unworn with tags; refunds in 5–7 days. Sizes run true to size.'
                      : 'HVAC repair and installation in Birmingham'
                  }
                  defaultValue={prefill.services}
                />
              </label>
            </fieldset>

            <fieldset className={styles.section}>
              <legend>Call flow</legend>
              <label>
                What should Executive Receptionist do?
                <textarea
                  name="callHandlingRules"
                  required
                  rows={4}
                  placeholder="Ask what they need, collect their name and number, and send you the lead."
                  defaultValue={prefill.callHandlingRules}
                />
              </label>
              <label>
                What counts as urgent?
                <textarea
                  name="urgentCallRules"
                  required
                  rows={3}
                  placeholder={
                    isStoreOnboarding
                      ? 'Damaged items, missing packages, double charges, and anyone asking for a manager go to Sam.'
                      : 'No heat is urgent. Call Sam; if no answer, text him and tell the caller we will respond in 15 minutes.'
                  }
                  defaultValue={prefill.urgentCallRules}
                />
              </label>
            </fieldset>


            <fieldset className={styles.section}>
              <legend>How customers reach you</legend>
              <p className={styles.notice}>
                Pick any combination. Same greeting and rules on every channel you turn on. Texting
                is available after setup — we will not send customer texts until then.
              </p>
              <label className={styles.consent}>
                <input type="checkbox" name="channelVoice" value="true" defaultChecked />
                <span>
                  <strong>Voice calls</strong> — answer the phone when callers ring (Cole attaches
                  your number and you test one live call first).
                </span>
              </label>
              <p className={styles.notice}>
                You can give callers a new receptionist number, or keep your current cell, office, or
                published number and forward calls to Ava. To keep your number, use conditional
                forwarding: when busy, unanswered, or unreachable. That is what lets Ava pick up line 2
                while you are talking on line 1. Ava can take more than one call at the same time.
              </p>
              <CarrierForwarding />
              <label className={styles.consent}>
                <input type="checkbox" name="channelWebChat" value="true" defaultChecked={false} />
                <span>
                  <strong>Website chat box</strong> — paste a chat widget on your site. Callers can
                  talk or type in the browser.
                </span>
              </label>
              <label className={styles.consent}>
                <input type="checkbox" name="channelSms" value="true" defaultChecked={false} />
                <span>
                  <strong>Texting (available after setup)</strong> — missed-call text-back and reply
                  forwarding. Stored when you check this; sending stays off until setup is complete.
                </span>
              </label>
            </fieldset>

            <fieldset className={styles.section}>
              <legend>Staff contact</legend>
              <div className={styles.two}>
                <label>
                  Name
                  <input
                    name="staffName"
                    required
                    autoComplete="name"
                    defaultValue={prefill.staffName}
                  />
                </label>
                <label>
                  Phone for lead texts
                  <input
                    name="staffPhone"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="(205) 555-0123"
                    defaultValue={prefill.staffContact.includes('@') ? '' : prefill.staffContact}
                  />
                </label>
                <label>
                  Email for lead alerts
                  <input
                    name="staffEmail"
                    type="email"
                    autoComplete="email"
                    placeholder="sam@example.com"
                    defaultValue={prefill.staffContact.includes('@') ? prefill.staffContact : ''}
                  />
                </label>
              </div>
              {/* Optional, unchecked by default, and not a condition of purchase. Wording must match SMS_CONSENT_TEXT in lib/ava/sms-consent.ts. */}
              <label className={styles.consent}>
                <input type="checkbox" name="smsConsent" defaultChecked={false} />
                <span>
                  Text me new-lead alerts from Executive Receptionist at this number. Message frequency
                  varies with call volume. Msg &amp; data rates may apply. Reply STOP to opt out, HELP for
                  help. Consent is not a condition of purchase. See our{' '}
                  <Link href="/privacy" target="_blank">Privacy Policy</Link> and{' '}
                  <Link href="/terms" target="_blank">Terms</Link>.
                </span>
              </label>
              <p className={styles.notice}>
                Add a phone, an email, or both. Lead emails go to the email address. Lead texts go to the
                phone only if you tick the box above.
              </p>
              {!isStoreOnboarding ? (
                <label>
                  Live transfer number (optional)
                  <input
                    name="transferPhone"
                    inputMode="tel"
                    autoComplete="off"
                    placeholder="(205) 555-0199"
                    aria-describedby="transfer-help"
                  />
                  <small id="transfer-help" className={styles.fieldHelp}>
                    For emergencies and callers who ask for a person, Ava connects the call to this number. Leave it blank
                    and she takes a message instead.
                  </small>
                </label>
              ) : null}
              {sessionId ? (
                <>
                  <p className={styles.notice}>
                    After the first successful submit, this checkout link cannot change the lead
                    phone or email. Request a change link and we email it to the address on your
                    Stripe checkout. It expires in 30 minutes.
                  </p>
                  {editToken ? (
                    <p className={styles.notice}>
                      This page was opened from a change link. You can update the lead phone and
                      email until that link expires.
                    </p>
                  ) : null}
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={requestDestinationLink}
                    disabled={linkState === 'sending'}
                  >
                    {linkState === 'sending' ? 'Sending change link…' : 'Email me a change link'}
                  </button>
                  {linkMessage ? <p className={styles.notice}>{linkMessage}</p> : null}
                  {linkError ? (
                    <p className={styles.error} role="alert">
                      {linkError}
                    </p>
                  ) : null}
                </>
              ) : null}
            </fieldset>

            <fieldset className={styles.section}>
              <legend>Executive Receptionist voice (optional)</legend>
              <label>
                Preferred voice
                <select name="preferredVoice" defaultValue="">
                  <option value="">No preference — Cole can recommend one</option>
                  {AVA_VOICE_OPTIONS.map((option) => (
                    <option value={option.key} key={option.key}>
                      {option.label} — {option.description}
                    </option>
                  ))}
                  <option value={OWN_VOICE_KEY}>Use my own voice — clone it on your Desk after setup</option>
                </select>
              </label>
              <p className={styles.notice}>
                Demo voices use separate ElevenLabs agents when configured. Customer provisioning still
                duplicates the shared template agent. If you pick your own voice, you will record a short
                sample on your Desk after setup. Until then Ava uses Jen.
              </p>
              <p className={styles.notice}>
                Curious now? Hear a sample greeting in your voice on the{' '}
                <Link href="/try-your-voice">try your voice</Link> preview page.
              </p>
            </fieldset>

            <input
              type="hidden"
              name="leadHandoff"
              defaultValue={prefill.calendarPreference || 'The owner gets the details and follows up with the caller.'}
            />
            <input type="hidden" name="sessionId" value={sessionId} />
            <input type="hidden" name="editToken" value={editToken} />
            <input type="hidden" name="plan" value={prefill.plan || searchParams.get('plan') || ''} />
            <input type="hidden" name="qualificationId" value={qualificationId} />
            <p className={styles.notice}>
              {isStoreOnboarding
                ? `Plan: ${AVA_STORE_OFFER.priceLine}.`
                : `Plan: ${avaPlanPriceLine(selectedPlan)}. ${avaPlanBillingLine(selectedPlan)}`}
            </p>
            <label className={styles.honeypot} aria-hidden="true">
              Company website
              <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
            </label>

            <button type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? (
                <>
                  <Loader2 className={styles.spin} /> Sending setup details…
                </>
              ) : (
                'Send Setup Details'
              )}
            </button>
            {status === 'email' && (
              <p className={styles.notice}>
                Your email app should open with the setup details filled in. Send that message to
                finish, or <a href={emailFallback}>open it again</a>.
              </p>
            )}
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <small className={styles.privacy}>
              <Mail /> Sent directly to Cole for setup. <Link href="/privacy">Privacy</Link>
            </small>
          </form>
          </>
        )}
      </div>
      <footer className={styles.footer}>
        <span>Executive Receptionist · Operated by Cole Collins DBA Executive Receptionist</span>
        <Link href="/privacy">Privacy</Link>
      </footer>
    </main>
  );
}

function OnboardingFallback() {
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header className={styles.intro}>
          <span className={styles.eyebrow}>CHECKOUT STARTS YOUR PLAN</span>
          <h1>Start your plan in Stripe, then send setup notes.</h1>
          <p>
            Core is $397 a month for 300 AI minutes, with no setup fee. Elite is $789 a month.
            The setup form loads on this page next.
          </p>
          <CheckoutForm className={styles.checkout} href="/api/checkout?plan=core">
            Get Core
          </CheckoutForm>
        </header>
      </div>
    </main>
  );
}

export default function AvaOnboardingPage() {
  return (
    <Suspense fallback={<OnboardingFallback />}>
      <AvaOnboardingForm />
    </Suspense>
  );
}
