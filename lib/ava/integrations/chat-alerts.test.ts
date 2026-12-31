import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { alertPlainText, chatAlertBody, chatAppFor } from '@/lib/ava/integrations/chat-alerts';
import { callCompletedPayload, deliverCallEvent } from '@/lib/ava/integrations/webhook';

const event = callCompletedPayload({
  conversationId: 'conv_1',
  businessName: 'Ridge Heating',
  callerName: 'Mark <@123> @everyone',
  callerPhone: '2565550148',
  email: '',
  address: '1 Main St',
  need: 'AC not cooling',
  urgency: 'emergency',
  callType: 'service',
  summary: 'AC out since last night. <https://evil.example|click>',
  booked: { window: 'Tue 8-10', start_at: 'a', end_at: 'b' },
  deskUrl: 'https://executivereceptionist.com/desk',
  occurredAt: '2026-12-31T00:00:00Z',
});

describe('chat lead alerts', () => {
  it('detects chat apps from the webhook URL', () => {
    assert.equal(chatAppFor('https://hooks.slack.com/services/T0/B0/xyz'), 'slack');
    assert.equal(chatAppFor('https://discord.com/api/webhooks/1/abc'), 'discord');
    assert.equal(chatAppFor('https://chat.googleapis.com/v1/spaces/AAA/messages?key=k&token=t'), 'google-chat');
    assert.equal(chatAppFor('https://contoso.webhook.office.com/webhookb2/x'), 'teams');
    assert.equal(chatAppFor('https://prod-01.westus.logic.azure.com:443/workflows/abc/triggers/manual/paths/invoke?sig=1'), 'teams-workflow');
    assert.equal(chatAppFor('https://api.telegram.org/bot123:ABC_def/sendMessage?chat_id=42'), 'telegram');
    assert.equal(chatAppFor('https://api.telegram.org/bot123:ABC_def/sendMessage'), null);
    assert.equal(chatAppFor('https://hooks.zapier.com/hooks/catch/1/abc/'), null);
    assert.equal(chatAppFor('https://hooks.slack.com.evil.example/services/x'), null);
    assert.equal(chatAppFor('http://hooks.slack.com/services/x'), null);
    assert.equal(chatAppFor('not a url'), null);
  });

  it('formats Slack with escaped caller text and no unfurls', () => {
    const body = chatAlertBody('https://hooks.slack.com/services/T0/B0/xyz', event)!;
    const text = String(body.text);
    assert.match(text, /^\*Urgent: /);
    assert.match(text, /Phone: 2565550148/);
    assert.match(text, /Booked: Tue 8-10/);
    assert.ok(!text.includes('<https://evil.example'));
    assert.match(text, /<https:\/\/executivereceptionist\.com\/desk\|Open the desk>/);
    assert.equal(body.unfurl_links, false);
  });

  it('formats Discord with mentions turned off', () => {
    const body = chatAlertBody('https://discord.com/api/webhooks/1/abc', event)!;
    assert.deepEqual(body.allowed_mentions, { parse: [] });
    assert.ok(!String(body.content).includes('@everyone'));
    assert.ok(!String(body.content).includes('<@123>'));
  });

  it('formats Teams Workflows as an adaptive card', () => {
    const body = chatAlertBody('https://prod-01.westus.logic.azure.com/workflows/abc/triggers/manual/paths/invoke', event) as {
      attachments: Array<{ contentType: string }>;
    };
    assert.equal(body.attachments[0].contentType, 'application/vnd.microsoft.card.adaptive');
  });

  it('formats Telegram as plain text with the chat id', () => {
    const body = chatAlertBody('https://api.telegram.org/bot123:ABC/sendMessage?chat_id=-1001', event)!;
    assert.equal(body.chat_id, '-1001');
    assert.equal(body.disable_web_page_preview, true);
    assert.ok(!('parse_mode' in body));
  });

  it('leaves generic webhooks on the signed JSON event', async () => {
    assert.equal(chatAlertBody('https://hooks.zapier.com/hooks/catch/1/abc/', event), null);
    let sent = '';
    await deliverCallEvent('https://hooks.zapier.com/hooks/catch/1/abc/', 's', event, async (_url, body) => {
      sent = body;
      return 200;
    });
    assert.equal(JSON.parse(sent).event, 'call.completed');
    await deliverCallEvent('https://hooks.slack.com/services/T0/B0/xyz', 's', event, async (_url, body) => {
      sent = body;
      return 200;
    });
    assert.ok('text' in JSON.parse(sent));
  });

  it('labels test alerts', () => {
    const test = { ...event, call_type: 'test' };
    assert.match(alertPlainText(test), /^Test alert from Executive Receptionist for Ridge Heating/);
  });
});
