import { NextResponse } from 'next/server';
import { initialMatch, type MatchState } from '@/lib/match';
import { readState, writeState } from '@/lib/database';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(readState<MatchState>('live-match', initialMatch), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request) {
  try {
    const patch = await request.json() as Partial<MatchState>;
    const current = readState<MatchState>('live-match', initialMatch);
    const next: MatchState = {
      ...current,
      ...patch,
      home: patch.home ? { ...current.home, ...patch.home } : current.home,
      away: patch.away ? { ...current.away, ...patch.away } : current.away,
    };
    writeState('live-match', next);
    return NextResponse.json(next, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Invalid match update' }, { status: 400 });
  }
}
