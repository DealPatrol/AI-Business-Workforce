import { NextRequest, NextResponse } from 'next/server';
import {
  provisionStoredAvaOnboarding,
  saveAvaOnboarding,
} from '@/lib/ava/onboarding-store';
import { verifyAvaCheckoutSession } from '@/lib/ava/checkout';
import { AvaProvisioningResult } from '@/lib/ava/provisioning';
import { parseStaffContacts, splitContact, toE164 } from '@/lib/analytics/contact';
import {
  AVA_PHONE_RUNBOOK_PATH,
  AVA_PHONE_RUNBOOK_URL,
  avaFromAddress,
  avaOwnerEmail,
} from '@/lib/ava/mail';
import { sendMetaServerEvent } from '@/lib/analytics/meta-capi';
import {
  clientIp,
  readCookieId,
  readEventId,
  readRequestAttribution,
  safePageUrl,
} from '@/lib/analytics/request-context';
import { DestinationLockedError } from '@/lib/ava/destination-edit';
import { parseSmsConsent } from '@/lib/ava/sms-consent';
import { AVA_VOICE_OPTIONS, OWN_VOICE_KEY, isPreferredVoiceKey } from '@/lib/ava/voice-options';
import {
  buildWebChatEmbedSnippet,
  channelSummaryLine,
  parseChannelFlags,
} from '@/lib/ava/channels';

const NOTIFICATION_EMAIL = 'colecollins763@gmail.com';
const MAX_FIELD_LENGTH = 4_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type OnboardingField =
  | 'businessName'
  | 'businessHours'
  | 'services'
  | 'callHandlingRules'
  | 'staffName'
  | 'staffContact'
  | 'staffPhone'
  | 'transferPhone'
  | 'staffEmail'
  | 'calendarPreference'
  | 'urgentCallRules'
  | 'preferredVoice'
  | 'sessionId'
  | 'plan';

const fieldNames: OnboardingField[] = [
  'businessName',
  'businessHours',
  'services',
  'callHandlingRules',
  'staffName',
  'staffContact',
  'staffPhone',
  'transferPhone',
  'staffEmail',
  'calendarPreference',
  'urgentCallRules',
  'preferredVoice',
  'sessionId',
  'plan',
];

const requiredFields: OnboardingField[] = [
  'businessName',
  'businessHours',
  'services',
  'callHandlingRules',
  'staffName',
  'calendarPreference',
  'urgentCallRules',
];

function escapeHtml(value: string) {
  return value.replace(
    /[&<>'"]/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;',
      })[character] ?? character,
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Treat a filled honeypot as accepted so bots receive no useful signal.
    if (body.companyWebsite) {
      return NextResponse.json({ sent: true });
    }

    const fields = Object.fromEntries(
      fieldNames.map((name) => [
        name,
        String(body[name] ?? '')
          .trim()
          .slice(0, MAX_FIELD_LENGTH),
      ]),
    ) as Record<OnboardingField, string>;

    if (requiredFields.some((name) => !fields[name])) {
      return NextResponse.json(
        { error: 'Complete each required setup field before submitting.' },
        { status: 400 },
      );
    }

    const parsedStaff = parseStaffContacts(
      [fields.staffPhone, fields.staffEmail, fields.staffContact].filter(Boolean).join(' '),
    );
    const staffContact = [parsedStaff.phone, parsedStaff.email].filter(Boolean).join(' / ');
    if (!staffContact) {
      return NextResponse.json(
        { error: 'Add a phone number or email for the staff contact.' },
        { status: 400 },
      );
    }

    if (fields.staffEmail && !EMAIL_PATTERN.test(fields.staffEmail)) {
      return NextResponse.json({ error: 'Enter a valid staff email address.' }, { status: 400 });
    }

    if (fields.preferredVoice && !isPreferredVoiceKey(fields.preferredVoice)) {
      return NextResponse.json({ error: 'Choose a valid Executive Receptionist voice option.' }, { status: 400 });
    }

    const channelFlags = parseChannelFlags({
      channelVoice: body.channelVoice,
      channelSms: body.channelSms,
      channelWebChat: body.channelWebChat,
    });

    const replyTo = parsedStaff.email || (EMAIL_PATTERN.test(fields.staffEmail) ? fields.staffEmail : '');
    const apiKey = process.env.RESEND_API_KEY;

    const submittedAt = new Date().toISOString();
    let onboardingId: string | null = null;
    let persistenceWarning: string | null = null;
    let provisioning: AvaProvisioningResult = {
      status: 'pending_manual',
      agentId: null,
      phoneStatus: 'pending_manual',
      message: 'Cole must trigger agent creation; phone number setup remains manual.',
    };

    try {
      const onboarding = await saveAvaOnboarding({
        businessName: fields.businessName,
        businessHours: fields.businessHours,
        services: fields.services,
        callHandlingRules: fields.callHandlingRules,
        staffName: fields.staffName,
        staffContact,
        staffEmail: parsedStaff.email,
        staffPhone: parsedStaff.phone,
        transferPhone: toE164(fields.transferPhone) || '',
        preferredVoice: fields.preferredVoice,
        // Optional and unchecked by default. Only counts when a phone number was given.
        smsConsent: Boolean(parsedStaff.phone) && parseSmsConsent(body.smsConsent),
        smsConsentIp: clientIp(request.headers.get('x-forwarded-for')),
        calendarPreference: fields.calendarPreference,
        urgentCallRules: fields.urgentCallRules,
        sessionId: fields.sessionId,
        plan: fields.plan,
        editToken: String(body.editToken ?? '')
          .trim()
          .slice(0, 2_000),
        channelVoice: channelFlags.channelVoice,
        channelSms: channelFlags.channelSms,
        channelWebChat: channelFlags.channelWebChat,
      });
      onboardingId = onboarding.id;

      if (process.env.AVA_AUTO_PROVISION_AGENT?.toLowerCase() === 'true') {
        const checkout = await verifyAvaCheckoutSession(fields.sessionId);
        if (checkout.verified) {
          provisioning = await provisionStoredAvaOnboarding(onboarding);
        } else {
          provisioning = {
            status: 'pending_manual',
            agentId: onboarding.elevenlabs_agent_id,
            phoneStatus: 'pending_manual',
            message: checkout.message,
          };
        }
      } else if (onboarding.elevenlabs_agent_id) {
        provisioning = {
          status: 'agent_ready_phone_pending',
          agentId: onboarding.elevenlabs_agent_id,
          phoneStatus: 'pending_manual',
          message: 'Customer agent already exists; phone number setup remains manual.',
        };
      }
    } catch (persistenceError) {
      if (persistenceError instanceof DestinationLockedError) {
        return NextResponse.json(
          { error: persistenceError.message, code: persistenceError.code },
          { status: 403 },
        );
      }
      persistenceWarning =
        persistenceError instanceof Error
          ? persistenceError.message
          : 'Onboarding persistence is unavailable.';
      console.error('Executive Receptionist onboarding persistence/provisioning error', persistenceError);
    }

    const rows: Array<[string, string]> = [
      ['Business', fields.businessName],
      ['Business hours', fields.businessHours],
      ['Services offered', fields.services],
      ['Call-handling rules', fields.callHandlingRules],
      ['Staff contact', fields.staffName],
      ['Staff phone', parsedStaff.phone || 'Not provided'],
      ['Staff email', parsedStaff.email || 'Not provided'],
      [
        'Phone setup runbook',
        `${AVA_PHONE_RUNBOOK_PATH} (${AVA_PHONE_RUNBOOK_URL})`,
      ],
      ['Lead handoff notes', fields.calendarPreference],
      ['Urgent-call rules', fields.urgentCallRules],
      [
        'Preferred Executive Receptionist voice',
        fields.preferredVoice === OWN_VOICE_KEY
          ? 'Use my own voice (clone on the Desk after setup)'
          : AVA_VOICE_OPTIONS.find((option) => option.key === fields.preferredVoice)?.label || 'No preference',
      ],
      ['Channels requested', channelSummaryLine(channelFlags)],
      ['Stripe Checkout session', fields.sessionId || 'Not provided'],
      ['Selected plan', fields.plan || 'Not provided'],
      ['Onboarding record', onboardingId || 'Not persisted — use the answers in this email'],
      ['Agent status', provisioning.status],
      ['ElevenLabs agent ID', provisioning.agentId || 'Not created'],
      ['Phone status', provisioning.phoneStatus],
      ['Next provisioning step', provisioning.message],
      ['Persistence warning', persistenceWarning || 'None'],
      ['Submitted at', submittedAt],
      ...Object.entries(readRequestAttribution(body.attribution)).map(
        ([key, value]) => [key, value] as [string, string],
      ),
    ];
    const htmlRows = rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;vertical-align:top"><b>${label}</b></td><td style="padding:8px;border-bottom:1px solid #e5e7eb;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
      )
      .join('');

    if (!apiKey) {
      return NextResponse.json(
        {
          error: 'Online delivery is not configured yet.',
          emailFallback: NOTIFICATION_EMAIL,
          onboardingId,
          provisioning,
          ...(persistenceWarning ? { warning: persistenceWarning } : {}),
        },
        { status: 503 },
      );
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: avaFromAddress(),
        to: [avaOwnerEmail()],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject: `Executive Receptionist setup — ${fields.businessName}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:760px;margin:auto;color:#17211b"><h1>New Executive Receptionist setup</h1><p>The phone number stays <b>pending_manual</b>. Attach one using <a href="${AVA_PHONE_RUNBOOK_URL}">${AVA_PHONE_RUNBOOK_PATH}</a>, then run one live test call before launch.</p><table style="border-collapse:collapse;width:100%">${htmlRows}</table>${
          channelFlags.channelWebChat
            ? `<h2 style="margin-top:24px">Website chat embed</h2><p>Paste this on the customer&apos;s site after the agent ID is ready (Voice + text widget).</p><pre style="background:#f3f4f6;padding:12px;border-radius:8px;white-space:pre-wrap">${escapeHtml(
                buildWebChatEmbedSnippet(provisioning.agentId || ''),
              )}</pre>`
            : ''
        }</div>`,
      }),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error('Executive Receptionist onboarding email error', result);
      return NextResponse.json(
        {
          error: 'Online delivery is temporarily unavailable.',
          emailFallback: NOTIFICATION_EMAIL,
          onboardingId,
          provisioning,
          ...(persistenceWarning ? { warning: persistenceWarning } : {}),
        },
        { status: 502 },
      );
    }

    const eventId = readEventId(body.eventId);
    const contact = splitContact(staffContact);
    await sendMetaServerEvent({
      eventName: 'Lead',
      eventId,
      eventSourceUrl: safePageUrl(body.pageUrl, request.nextUrl.origin),
      email: contact.email || fields.staffEmail,
      phone: contact.phone,
      clientIp: clientIp(request.headers.get('x-forwarded-for')),
      userAgent: request.headers.get('user-agent') || '',
      fbp: readCookieId(body.fbp),
      fbc: readCookieId(body.fbc),
    });

    return NextResponse.json({
      sent: true,
      onboardingId,
      eventId,
      provisioning,
      channels: channelFlags,
      webChatEmbed:
        channelFlags.channelWebChat
          ? buildWebChatEmbedSnippet(provisioning.agentId || '')
          : null,
      ...(persistenceWarning ? { warning: persistenceWarning } : {}),
    });
  } catch (error) {
    console.error('Executive Receptionist onboarding error', error);
    return NextResponse.json(
      {
        error: 'Could not send your setup details.',
        emailFallback: NOTIFICATION_EMAIL,
      },
      { status: 500 },
    );
  }
}
