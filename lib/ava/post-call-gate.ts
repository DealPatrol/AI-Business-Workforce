/** Subscription states that still belong to a paying Executive Receptionist customer. */
export const PAYING_AVA_SUBSCRIPTION_STATUSES = ['active', 'trialing'] as const;

export function isPayingAvaSubscriptionStatus(status: string | null | undefined) {
  const value = (status || '').trim().toLowerCase();
  return (PAYING_AVA_SUBSCRIPTION_STATUSES as readonly string[]).includes(value);
}

export function isAvaCustomerProduct(product: string | null | undefined) {
  const value = (product || '').trim().toLowerCase();
  return value === '' || value === 'ava';
}

export type PostCallGateInput = {
  agentId: string;
  onboardingAgentId: string | null;
  customerProduct: string | null;
  subscriptionStatus: string | null;
};

export type PostCallGateDecision =
  | { process: true }
  | { process: false; reason: 'ignored_agent' };

/**
 * Workspace post-call webhooks include the public demo and Executive Receptionist.
 * Only a provisioned onboarding whose agent id matches, tied to an Executive Receptionist
 * customer on an active or trialing subscription, may create a lead.
 */
export function decidePostCallGate(input: PostCallGateInput): PostCallGateDecision {
  const agentId = input.agentId.trim();
  const onboardingAgentId = (input.onboardingAgentId || '').trim();
  if (!agentId || agentId !== onboardingAgentId) {
    return { process: false, reason: 'ignored_agent' };
  }
  if (!isAvaCustomerProduct(input.customerProduct)) {
    return { process: false, reason: 'ignored_agent' };
  }
  if (!isPayingAvaSubscriptionStatus(input.subscriptionStatus)) {
    return { process: false, reason: 'ignored_agent' };
  }
  return { process: true };
}

export type PostCallEffects = {
  saveLead: boolean;
  sendEmail: boolean;
  sendSms: boolean;
};

/**
 * Ignored agents save nothing and never call Resend or Twilio.
 * Email follows the gate; the owner text additionally needs recorded SMS consent
 * (and a phone number), passed in as options.smsAllowed. It defaults to false.
 */
export function planPostCallEffects(
  decision: PostCallGateDecision,
  options: { smsAllowed?: boolean; junk?: boolean; noContent?: boolean } = {},
): PostCallEffects {
  if (!decision.process) {
    return { saveLead: false, sendEmail: false, sendSms: false };
  }
  // A pocket-dial or instant hangup with nothing collected is not a lead: no save, no email, no text.
  if (options.noContent === true) {
    return { saveLead: false, sendEmail: false, sendSms: false };
  }
  // Spam, sales, robocall and wrong-number calls still get saved (as "Not a fit") and emailed, so a
  // mislabeled real customer is never lost, but they never cost the owner a text.
  return { saveLead: true, sendEmail: true, sendSms: options.smsAllowed === true && options.junk !== true };
}

/** The reconcile job already ignores calls shorter than this; the live webhook now agrees. */
export const MIN_CALL_SECS = 5;

/**
 * A call that ended in under MIN_CALL_SECS with no name, need or address collected.
 * Unknown duration is never treated as empty.
 */
export function isNoContentCall(lead: {
  callDurationSecs?: number | null;
  callerName?: string;
  need?: string;
  address?: string;
}): boolean {
  if (typeof lead.callDurationSecs !== 'number' || lead.callDurationSecs >= MIN_CALL_SECS) return false;
  return !(lead.callerName || '').trim() && !(lead.need || '').trim() && !(lead.address || '').trim();
}
