import { NextRequest, NextResponse } from 'next/server';
import { ownerEstimate, ownerReview } from '@/lib/photo-quote/flow';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type RouteContext = { params: Promise<{ token: string }> };

/** Owner review of a photo estimate. Upload tokens are rejected. Flag off answers 404. */
export async function GET(_request: NextRequest, context: RouteContext) {
  const { token } = await context.params;
  const result = ownerEstimate(token);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ estimate: result.estimate });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { token } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 });
  }
  const result = await ownerReview(token, body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ estimate: result.estimate });
}
