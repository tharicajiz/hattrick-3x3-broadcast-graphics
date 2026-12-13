'use client';
import { useEffect, useState } from 'react';
import type { MatchState } from '@/lib/match';
import { formatClock, remainingMs } from '@/lib/match';
export default function Scorebug() {
  const [match,setMatch] = useState<MatchState|null>(null);
  const [,tick] = useState(0);
  useEffect(()=>{ document.documentElement.style.background='transparent'; document.body.style.background='transparent'; let alive=true; const load=async()=>{try{const r=await fetch('/api/match',{cache:'no-store'});if(r.ok&&alive)setMatch(await r.json());}catch{}}; void load(); const poll=setInterval(load,250); const frame=setInterval(()=>tick(v=>v+1),50); return()=>{alive=false;clearInterval(poll);clearInterval(frame);document.documentElement.style.background='';document.body.style.background='';};},[]);
  if(!match)return <main className="scorebug-stage"/>;
  if(match.status==='PRE-GAME') return <main className="scorebug-stage"/>;
  const now=Date.now(); const game=remainingMs(match.matchClockMs,match.clockRunning,match.clockUpdatedAt,now); const shot=remainingMs(match.shotClockMs,match.shotClockRunning,match.shotClockUpdatedAt,now);
  return <main className="scorebug-stage"><div className="scorebug-wrap">
    <div className="shot-clock">SHOT {formatClock(shot)}</div>
    <div className="score-meta"><span>{match.eventName}</span><span>{match.matchNumber} · {match.period}</span></div>
    <div className="scorebug">
      <div className="score-team"><div className="min-w-0 flex-1"><div className="team-code">{match.home.shortName}</div><div className="team-name">{match.home.name}</div></div><div className="team-score">{match.home.score}</div></div>
      <div className="score-center"><div className="main-clock">{formatClock(game)}</div><div className="clock-label">GAME CLOCK</div></div>
      <div className="score-team away"><div className="min-w-0 flex-1"><div className="team-code">{match.away.shortName}</div><div className="team-name">{match.away.name}</div></div><div className="team-score">{match.away.score}</div></div>
    </div>
    <div className="score-bottom"><span>FOULS {match.home.fouls} : {match.away.fouls}</span><span>{match.possession ? `${match.possession.toUpperCase()} POSSESSION` : 'HATTRICK 3X3'}</span><span>{match.status}</span></div>
  </div></main>;
}
