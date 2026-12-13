import { NextResponse } from 'next/server';
import { saveFibaFeed, getFibaStatus } from '@/lib/database';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getFibaStatus(), { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const expected = process.env.FIBA_AGENT_API_KEY;
  const supplied = request.headers.get('x-agent-api-key');
  if (expected && supplied !== expected) {
    return NextResponse.json({ error: 'Unauthorized FIBA agent' }, { status: 401 });
  }
  try {
    const body = await request.json() as {
      message?: Record<string, unknown>;
      matchId?: string | null;
      receivedAtUtc?: string;
      agentId?: string;
    };
    if (!body.message || typeof body.message !== 'object' || Array.isArray(body.message)) {
      return NextResponse.json({ error: 'Expected a FIBA message object' }, { status: 400 });
    }
    const saved = saveFibaFeed({
      message: body.message,
      matchId: body.matchId,
      receivedAt: body.receivedAtUtc,
    });
    return NextResponse.json({ ok: true, ...saved });
  } catch {
    return NextResponse.json({ error: 'Invalid FIBA feed payload' }, { status: 400 });
  }
}
