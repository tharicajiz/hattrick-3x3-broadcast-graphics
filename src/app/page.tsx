'use client';
import { useCallback, useEffect, useState } from 'react';
import type { MatchState } from '@/lib/match';
import { formatClock, remainingMs } from '@/lib/match';

export default function Home() {
  const [match, setMatch] = useState<MatchState | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => { try { const r = await fetch('/api/match', { cache: 'no-store' }); if (r.ok) setMatch(await r.json()); } catch {} }, []);
  useEffect(() => { void refresh(); const id = setInterval(refresh, 1000); return () => clearInterval(id); }, [refresh]);
  const update = async (patch: Partial<MatchState>) => {
    if (!match) return; setBusy(true);
    try { const r = await fetch('/api/match', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }); if (r.ok) setMatch(await r.json()); }
    finally { setBusy(false); }
  };
  const teamUpdate = (side: 'home'|'away', patch: object) => update({ [side]: { ...match?.[side], ...patch } } as Partial<MatchState>);
  const clockToggle = () => { const now = Date.now(); const ms = match ? remainingMs(match.matchClockMs, match.clockRunning, match.clockUpdatedAt, now) : 0; void update({ clockRunning: !match?.clockRunning, matchClockMs: ms, clockUpdatedAt: now, status: 'LIVE' }); };
  const shotToggle = () => { const now = Date.now(); const ms = match ? remainingMs(match.shotClockMs, match.shotClockRunning, match.shotClockUpdatedAt, now) : 0; void update({ shotClockRunning: !match?.shotClockRunning, shotClockMs: ms, shotClockUpdatedAt: now }); };
  const resetShot = () => void update({ shotClockMs: 12000, shotClockRunning: false, shotClockUpdatedAt: Date.now() });
  const resetGame = () => void update({ matchClockMs: 600000, shotClockMs: 12000, clockRunning: false, shotClockRunning: false, clockUpdatedAt: Date.now(), shotClockUpdatedAt: Date.now(), status: 'PRE-GAME', period: '1ST', home: { ...match!.home, score: 0, fouls: 0, timeouts: 0 }, away: { ...match!.away, score: 0, fouls: 0, timeouts: 0 } });
  if (!match) return <main className="p-8 text-sm text-zinc-400">Connecting to HATTRICK 3x3 engine…</main>;
  const gameMs = remainingMs(match.matchClockMs, match.clockRunning, match.clockUpdatedAt);
  const shotMs = remainingMs(match.shotClockMs, match.shotClockRunning, match.shotClockUpdatedAt);
  return <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-5">
      <div><div className="mb-2 text-xs font-black tracking-[.35em] text-lime-300">HATTRICK BROADCAST SYSTEMS</div><h1 className="text-3xl font-black tracking-tight md:text-5xl">3X3 <span className="text-lime-300">CONTROL</span></h1><p className="mt-2 text-sm text-zinc-400">Live match operator console · Offline-first starter</p></div>
      <div className="flex items-center gap-3"><span className="rounded-full border border-lime-300/30 px-3 py-1 text-xs font-bold text-lime-300">{match.status}</span><a className="control-button" href="/graphics/scorebug" target="_blank">OPEN SCOREBUG ↗</a></div>
    </header>
    <section className="mb-6 grid gap-4 md:grid-cols-3">
      <div className="panel"><label className="mb-2 block text-[10px] font-black tracking-[.2em] text-zinc-500">EVENT NAME</label><input className="field" value={match.eventName} onChange={e=>void update({eventName:e.target.value})}/></div>
      <div className="panel"><label className="mb-2 block text-[10px] font-black tracking-[.2em] text-zinc-500">MATCH NUMBER</label><input className="field" value={match.matchNumber} onChange={e=>void update({matchNumber:e.target.value})}/></div>
      <div className="panel"><label className="mb-2 block text-[10px] font-black tracking-[.2em] text-zinc-500">PERIOD</label><select className="field" value={match.period} onChange={e=>void update({period:e.target.value})}><option>1ST</option><option>OVERTIME</option></select></div>
    </section>
    <section className="grid gap-4 lg:grid-cols-[1.4fr_.9fr]">
      <div className="space-y-4">
        {(['home','away'] as const).map(side => <div className="panel" key={side}>
          <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-black tracking-[.2em] text-lime-300">{side.toUpperCase()} TEAM</h2><span className="text-xs text-zinc-500">{match[side].fouls} TEAM FOULS</span></div>
          <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
            <div className="space-y-2"><input className="field" value={match[side].name} onChange={e=>teamUpdate(side,{name:e.target.value})} aria-label={`${side} team name`}/><input className="field" value={match[side].shortName} onChange={e=>teamUpdate(side,{shortName:e.target.value})} aria-label={`${side} short name`}/></div>
            <div className="flex items-center justify-center rounded-lg bg-black/40 text-5xl font-black tabular-nums">{match[side].score}</div>
          </div>
          <div className="control-grid mt-3"><button className="control-button primary" onClick={()=>teamUpdate(side,{score:match[side].score+1})}>+1 POINT</button><button className="control-button primary" onClick={()=>teamUpdate(side,{score:match[side].score+2})}>+2 POINTS</button><button className="control-button" onClick={()=>teamUpdate(side,{score:Math.max(0,match[side].score-1)})}>−1 UNDO</button><button className="control-button" onClick={()=>teamUpdate(side,{fouls:match[side].fouls+1})}>+ FOUL</button><button className="control-button" onClick={()=>teamUpdate(side,{fouls:Math.max(0,match[side].fouls-1)})}>− FOUL</button><button className="control-button" onClick={()=>teamUpdate(side,{timeouts:match[side].timeouts+1})}>TIMEOUT USED</button></div>
        </div>)}
      </div>
      <div className="space-y-4">
        <div className="panel"><div className="mb-4 text-xs font-black tracking-[.2em] text-lime-300">MATCH CLOCK</div><div className="mb-4 text-center text-6xl font-black tabular-nums">{formatClock(gameMs)}</div><div className="control-grid"><button className="control-button primary" onClick={clockToggle}>{match.clockRunning?'PAUSE':'START'} CLOCK</button><button className="control-button" onClick={()=>void update({matchClockMs:600000,clockRunning:false,clockUpdatedAt:Date.now()})}>RESET 10:00</button></div></div>
        <div className="panel"><div className="mb-4 text-xs font-black tracking-[.2em] text-lime-300">12-SECOND SHOT CLOCK</div><div className="mb-4 text-center text-6xl font-black tabular-nums">{formatClock(shotMs)}</div><div className="control-grid"><button className="control-button primary" onClick={shotToggle}>{match.shotClockRunning?'PAUSE':'START'} SHOT</button><button className="control-button" onClick={resetShot}>RESET 12</button><button className="control-button" onClick={()=>void update({shotClockMs:Math.max(0,shotMs-1000),shotClockRunning:false,shotClockUpdatedAt:Date.now()})}>−1 SECOND</button><button className="control-button" onClick={()=>void update({shotClockMs:Math.max(0,shotMs-9000),shotClockRunning:false,shotClockUpdatedAt:Date.now()})}>RESET 2</button></div></div>
        <div className="panel"><div className="mb-3 text-xs font-black tracking-[.2em] text-lime-300">MATCH OPERATIONS</div><div className="control-grid"><button className="control-button" onClick={()=>void update({possession:'home'})}>HOME BALL</button><button className="control-button" onClick={()=>void update({possession:'away'})}>AWAY BALL</button><button className="control-button" onClick={()=>void update({status:'FINAL',clockRunning:false,shotClockRunning:false,clockUpdatedAt:Date.now(),shotClockUpdatedAt:Date.now()})}>END MATCH</button><button className="control-button danger" onClick={resetGame}>RESET MATCH</button></div></div>
        <p className="text-center text-[10px] text-zinc-600">{busy?'SENDING UPDATE…':'CONTROL API CONNECTED · 1s SYNC'}</p>
      </div>
    </section>
    <footer className="mt-8 border-t border-zinc-800 pt-4 text-xs text-zinc-600">HATTRICK 3X3 GRAPHICS ENGINE · DEVELOPMENT BUILD 0.1.0</footer>
  </main>;
}
