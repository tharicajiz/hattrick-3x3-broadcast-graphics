import { NextResponse } from 'next/server';
import { readState, writeState } from '@/lib/database';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export type GraphicControlState = {
  activeGraphic: string | null;
  payload: Record<string, unknown>;
  updatedAt: string;
};

const initial: GraphicControlState = { activeGraphic: null, payload: {}, updatedAt: new Date(0).toISOString() };

export async function GET() {
  return NextResponse.json(readState<GraphicControlState>('graphics-control', initial), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { action?: string; graphicId?: string; payload?: Record<string, unknown> };
    const current = readState<GraphicControlState>('graphics-control', initial);
    let next: GraphicControlState;
    if (body.action === 'OUT' || body.action === 'CLEAR') {
      next = { activeGraphic: null, payload: {}, updatedAt: new Date().toISOString() };
    } else if (body.action === 'PUSH' && typeof body.graphicId === 'string') {
      next = { activeGraphic: body.graphicId, payload: body.payload ?? {}, updatedAt: new Date().toISOString() };
    } else {
      return NextResponse.json({ error: 'Invalid graphics control action' }, { status: 400 });
    }
    writeState('graphics-control', next);
    return NextResponse.json(next, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
