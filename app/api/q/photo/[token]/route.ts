import { NextRequest, NextResponse } from 'next/server';
import { submitPhotoQuote } from '@/lib/photo-quote/flow';
import type { PhotoImage } from '@/lib/photo-quote/photo-estimate';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BYTES = 6_000_000;

type RouteContext = { params: Promise<{ token: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  const { token } = await context.params;
  const length = Number(request.headers.get('content-length') || 0);
  if (length > MAX_BYTES) {
    return NextResponse.json({ error: 'Those photos are too large.' }, { status: 413 });
  }
  let body: { notes?: unknown; images?: PhotoImage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Send the photos as JSON.' }, { status: 400 });
  }
  const result = await submitPhotoQuote(token, { notes: body?.notes, images: body?.images });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ received: true }, { status: 201 });
}
