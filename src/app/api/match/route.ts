import { NextResponse } from 'next/server';
import { initialMatch, type MatchState } from '@/lib/match';

declare global { var __hattrick3x3Match: MatchState | undefined; }
function getState(): MatchState {
  if (!globalThis.__hattrick3x3Match) globalThis.__hattrick3x3Match = structuredClone(initialMatch);
  return globalThis.__hattrick3x3Match;
}
export const dynamic = 'force-dynamic';
export async function GET() { return NextResponse.json(getState(), { headers: { 'Cache-Control': 'no-store' } }); }
export async function POST(request: Request) {
  try {
    const patch = await request.json() as Partial<MatchState>;
    const current = getState();
    const next: MatchState = {
      ...current,
      ...patch,
      home: patch.home ? { ...current.home, ...patch.home } : current.home,
      away: patch.away ? { ...current.away, ...patch.away } : current.away,
    };
    globalThis.__hattrick3x3Match = next;
    return NextResponse.json(next, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ error: 'Invalid match update' }, { status: 400 }); }
}
