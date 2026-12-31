/**
 * Lead alerts in the owner's team chat. When the saved "call completed" webhook is a Slack, Discord, Google Chat,
 * Microsoft Teams, or Telegram address, Ava posts a readable message there instead of raw JSON (which those apps
 * reject). Any other URL (Zapier, Make, n8n, custom) keeps getting the signed JSON event, unchanged.
 *
 * Idea credit: ComposioHQ/botstack (MIT), always-on bots that live in Slack, Telegram and the web. Written from
 * scratch for Executive Receptionist; no code copied. No new service, no new env var, no database change.
 */
import type { callCompletedPayload } from './webhook';

export type CallEvent = ReturnType<typeof callCompletedPayload>;
export type ChatApp = 'slack' | 'discord' | 'google-chat' | 'teams' | 'teams-workflow' | 'telegram';

export const CHAT_APP_LABELS: Record<ChatApp, string> = {
  slack: 'Slack',
  discord: 'Discord',
  'google-chat': 'Google Chat',
  teams: 'Microsoft Teams',
  'teams-workflow': 'Microsoft Teams',
  telegram: 'Telegram',
};

const MAX_FIELD = 400;

/** Which chat app a webhook URL belongs to, or null for a generic webhook. */
export function chatAppFor(rawUrl: string): ChatApp | null {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.toLowerCase();
  const path = url.pathname;
  if (host === 'hooks.slack.com' && (path.startsWith('/services/') || path.startsWith('/triggers/') || path.startsWith('/workflows/'))) return 'slack';
  if ((host === 'discord.com' || host === 'discordapp.com' || host === 'ptb.discord.com' || host === 'canary.discord.com') && path.startsWith('/api/webhooks/')) return 'discord';
  if (host === 'chat.googleapis.com' && /^\/v1\/spaces\/[^/]+\/messages$/.test(path)) return 'google-chat';
  if (host.endsWith('.webhook.office.com') || host === 'outlook.office.com') return 'teams';
  if ((host.endsWith('.logic.azure.com') || host.endsWith('.powerplatform.com')) && path.includes('/workflows/')) return 'teams-workflow';
  if (host === 'api.telegram.org' && /^\/bot[0-9]+:[A-Za-z0-9_-]+\/sendMessage$/.test(path) && url.searchParams.get('chat_id')) return 'telegram';
  return null;
}

function clip(value: string | null | undefined, max = MAX_FIELD) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Callers' words are untrusted: no pings, no links that render as buttons, no markup. */
function neutralize(text: string) {
  return text.replace(/@(everyone|here|channel)\b/gi, '@\u200b$1').replace(/<@[!&]?\d+>/g, '[mention]');
}

function slackEscape(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export type AlertLines = { headline: string; lines: string[]; deskUrl: string };

export function alertLines(event: CallEvent): AlertLines {
  const urgent = /emerg|urgent|asap|now/i.test(event.urgency ?? '');
  const who = clip(event.caller.name) || 'A caller';
  const business = clip(event.business_name) || 'your business';
  const headline = event.call_type === 'test'
    ? `Test alert from Executive Receptionist for ${business}`
    : `${urgent ? 'Urgent: ' : ''}${who} called ${business}`;
  const lines: string[] = [];
  if (event.caller.phone) lines.push(`Phone: ${clip(event.caller.phone, 40)}`);
  if (event.need) lines.push(`Needs: ${clip(event.need)}`);
  if (event.urgency) lines.push(`Urgency: ${clip(event.urgency, 40)}`);
  if (event.caller.address) lines.push(`Address: ${clip(event.caller.address, 200)}`);
  if (event.caller.email) lines.push(`Email: ${clip(event.caller.email, 120)}`);
  if (event.booking?.window) lines.push(`Booked: ${clip(event.booking.window, 120)}`);
  if (event.summary) lines.push(`Summary: ${clip(event.summary, 700)}`);
  return { headline: neutralize(headline), lines: lines.map(neutralize), deskUrl: event.desk_url };
}

export function alertPlainText(event: CallEvent) {
  const a = alertLines(event);
  return [a.headline, ...a.lines, `Open the desk: ${a.deskUrl}`].join('\n');
}

/** The body to POST for a chat app. Generic webhooks return null and keep the JSON event. */
export function chatAlertBody(rawUrl: string, event: CallEvent): Record<string, unknown> | null {
  const app = chatAppFor(rawUrl);
  if (!app) return null;
  const a = alertLines(event);
  switch (app) {
    case 'slack': {
      const body = [`*${slackEscape(a.headline)}*`, ...a.lines.map(slackEscape), `<${a.deskUrl}|Open the desk>`].join('\n');
      return { text: body, unfurl_links: false, unfurl_media: false };
    }
    case 'discord':
      return {
        content: [`**${a.headline.replace(/[*_~`|]/g, '')}**`, ...a.lines, a.deskUrl].join('\n').slice(0, 1900),
        allowed_mentions: { parse: [] },
        username: 'Executive Receptionist',
      };
    case 'google-chat':
      return { text: [`*${a.headline}*`, ...a.lines, a.deskUrl].join('\n') };
    case 'teams':
      return { text: [`**${a.headline}**`, ...a.lines, a.deskUrl].join('\n\n') };
    case 'teams-workflow':
      return {
        type: 'message',
        attachments: [
          {
            contentType: 'application/vnd.microsoft.card.adaptive',
            content: {
              $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
              type: 'AdaptiveCard',
              version: '1.4',
              body: [
                { type: 'TextBlock', text: a.headline, weight: 'Bolder', size: 'Medium', wrap: true },
                ...a.lines.map((line) => ({ type: 'TextBlock', text: line, wrap: true })),
              ],
              actions: [{ type: 'Action.OpenUrl', title: 'Open the desk', url: a.deskUrl }],
            },
          },
        ],
      };
    case 'telegram': {
      const chatId = new URL(rawUrl).searchParams.get('chat_id') ?? '';
      return { chat_id: chatId, text: alertPlainText(event).slice(0, 4000), disable_web_page_preview: true };
    }
  }
}
