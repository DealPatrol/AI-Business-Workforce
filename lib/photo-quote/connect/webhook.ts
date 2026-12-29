import { NextResponse } from 'next/server';
import { connectConfig } from './config';
import { platformStripe } from './stripe-client';
import { handleConnectEvent } from './service';

/**
 * Connect webhook helper. Not mounted as a route, so Stripe dashboard settings stay unchanged.
 * Register it later at a URL you choose for checkout.session.completed and the async payment events.
 */
export async function connectWebhook(req: Request): Promise<Response> {
  let secret: string | null;
  let stripe;
  try {
    secret = connectConfig().webhookSecret;
    stripe = platformStripe();
  } catch {
    return NextResponse.json({ error: 'Webhook is not configured' }, { status: 503 });
  }
  const signature = req.headers.get('stripe-signature');
  if (!secret || !signature) return NextResponse.json({ error: 'Missing signature or webhook secret' }, { status: 400 });
  let event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }
  try {
    const result = await handleConnectEvent(stripe, event);
    return NextResponse.json({ received: true, ...result });
  } catch (e) {
    console.error('[photo-quote webhook] failed', event.type, event.id, e instanceof Error ? e.message : 'unknown');
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 });
  }
}
