'use client';
import { useEffect, useState } from 'react';
import type { MatchState } from '@/lib/match';
import { formatUltraMatchClock, remainingMs } from '@/lib/match';
export default function Scorebug() {
  const [match,setMatch] = useState<MatchState|null>(null);
  const [,tick] = useState(0);
  useEffect(()=>{ document.documentElement.style.background='transparent'; document.body.style.background='transparent'; let alive=true; const load=async()=>{try{const r=await fetch('/api/match',{cache:'no-store'});if(r.ok&&alive)setMatch(await r.json());}catch{}}; void load(); const poll=setInterval(load,250); const frame=setInterval(()=>tick(v=>v+1),50); return()=>{alive=false;clearInterval(poll);clearInterval(frame);document.documentElement.style.background='';document.body.style.background='';};},[]);
  if(!match || match.status==='PRE-GAME') return <main className="scorebug-stage"/>;
  const now=Date.now(); const game=remainingMs(match.matchClockMs,match.clockRunning,match.clockUpdatedAt,now);
  return <main className="scorebug-stage"><div className="scorebug-wrap">
    <div className="score-meta"><span>{match.eventName || 'POOL A'}</span></div>
    <div className="score-title-row"><div className="score-brand">3X3</div><div className="score-match-title">{match.matchNumber || 'LIVE MATCH'}</div><div className="score-main-clock">{formatUltraMatchClock(game)}</div></div>
    <div className="scorebug">
      <div className="score-accent home-accent"/>
      <div className="score-team"><div className="team-name">{match.home.name}</div><div className="team-flag">{match.home.flag || '🏳️'}</div><div className="team-score">{match.home.score}</div><div className="team-fouls">{match.home.fouls}</div></div>
      <div className="score-accent away-accent"/>
      <div className="score-team"><div className="team-name">{match.away.name}</div><div className="team-flag">{match.away.flag || '🏳️'}</div><div className="team-score">{match.away.score}</div><div className="team-fouls">{match.away.fouls}</div></div>
    </div>
    <div className="scorebug-foot"><span>{match.period}</span><span>{match.possession ? `${match.possession.toUpperCase()} BALL` : 'HATTRICK 3X3'}</span><span>{match.status}</span></div>
  </div></main>;
}
