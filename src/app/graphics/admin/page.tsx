'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

type Graphic = { id: string; no: string; name: string; category: string; description: string };
type Match = { eventName: string; matchNumber: string; period: string; status: string; home: { name: string; score: number; fouls: number; flag?: string }; away: { name: string; score: number; fouls: number; flag?: string }; matchClockMs: number; shotClockMs: number };
type Control = { activeGraphic: string | null; payload: Record<string, unknown>; updatedAt: string };
const graphics: Graphic[] = [
 {id:'scorebug',no:'09',name:'Main Scorebug',category:'LIVE MATCH',description:'Live score, game clock, shot clock, fouls and possession'},
 {id:'player-id',no:'10',name:'Player Identification',category:'LIVE MATCH',description:'Player name, jersey number and team'},
 {id:'scoring-update',no:'11',name:'Scoring Update',category:'LIVE MATCH',description:'Scorer name and updated points'},
 {id:'timeout',no:'12',name:'Timeout',category:'LIVE MATCH',description:'Team timeout announcement and timer'},
 {id:'team-fouls',no:'13',name:'Team Fouls',category:'LIVE MATCH',description:'Team foul count and penalty status'},
 {id:'free-throw',no:'14',name:'Free Throw',category:'LIVE MATCH',description:'Free throw player and scoring information'},
 {id:'replay',no:'15',name:'Replay Wipe',category:'LIVE MATCH',description:'Replay in / out transition graphic'},
 {id:'player-stats',no:'16',name:'Player Statistics',category:'STATISTICS',description:'Points, rebounds, assists, steals and blocks'},
 {id:'team-stats',no:'17',name:'Team Statistics',category:'STATISTICS',description:'Team-level statistical comparison'},
 {id:'top-scorers',no:'18',name:'Top Scorers',category:'STATISTICS',description:'Top three scorers in this match'},
 {id:'player-of-game',no:'19',name:'Player of the Game',category:'STATISTICS',description:'MVP photo and match statistics'},
 {id:'tournament-leaders',no:'20',name:'Tournament Leaders',category:'STATISTICS',description:'Tournament scoring and statistical leaders'},
 {id:'schedule',no:'21',name:'Match Schedule',category:'TOURNAMENT',description:'Upcoming fixtures, court, time and match number'},
 {id:'standings',no:'22',name:'Pool Standings',category:'TOURNAMENT',description:'Played, wins, losses, points and ranking'},
 {id:'bracket',no:'23',name:'Knockout Bracket',category:'TOURNAMENT',description:'Quarterfinal, semifinal and final progression'},
 {id:'final-standings',no:'24',name:'Final Standings',category:'TOURNAMENT',description:'Final tournament rankings and team positions'},
];
const categories=['LIVE MATCH','STATISTICS','TOURNAMENT'];
export default function GraphicsAdmin() {
 const [selected,setSelected]=useState('scorebug');
 const [control,setControl]=useState<Control>({activeGraphic:null,payload:{},updatedAt:''});
 const [match,setMatch]=useState<Match|null>(null);
 const [busy,setBusy]=useState(false);
 const [note,setNote]=useState('');
 const active=graphics.find(g=>g.id===control.activeGraphic);
 const current=graphics.find(g=>g.id===selected)!;
 const refresh=useCallback(async()=>{try{const [c,m]=await Promise.all([fetch('/api/graphics-control',{cache:'no-store'}),fetch('/api/match',{cache:'no-store'})]);if(c.ok)setControl(await c.json());if(m.ok)setMatch(await m.json());}catch{}},[]);
 useEffect(()=>{void refresh();const timer=setInterval(refresh,700);return()=>clearInterval(timer);},[refresh]);
 const push=async()=>{setBusy(true);setNote('');try{const r=await fetch('/api/graphics-control',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'PUSH',graphicId:selected})});if(!r.ok)throw new Error('Push failed');setControl(await r.json());setNote(current.name+' pushed to output');}catch{setNote('Unable to connect to graphics server');}finally{setBusy(false);}};
 const out=async()=>{setBusy(true);try{const r=await fetch('/api/graphics-control',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'OUT'})});if(r.ok){setControl(await r.json());setNote('Graphic taken OUT');}}catch{setNote('Unable to connect to graphics server');}finally{setBusy(false);}};
 const grouped=useMemo(()=>categories.map(category=>({category,items:graphics.filter(g=>g.category===category)})),[]);
 return <main className="min-h-screen bg-[#08090b] text-white">
  <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#101216] px-5 py-4">
   <div><div className="text-[10px] font-black tracking-[.35em] text-orange-400">HATTRICK BROADCAST SYSTEMS</div><h1 className="mt-1 text-2xl font-black">3X3 GRAPHICS <span className="text-orange-400">CONTROL</span></h1><p className="mt-1 text-xs text-zinc-500">THEME 01 · UNIFIED BROADCAST PACKAGE · 16 GRAPHICS</p></div>
   <div className="flex flex-wrap items-center gap-2"><a className="control-button" href="/graphics/output" target="_blank">OPEN LIVE OUTPUT ↗</a><a className="control-button" href="/operator">MATCH OPERATOR ↗</a><a className="control-button" href="/">DASHBOARD</a></div>
  </header>
  <div className="grid min-h-[calc(100vh-90px)] lg:grid-cols-[310px_minmax(0,1fr)_330px]">
   <aside className="border-r border-white/10 bg-[#0d1014] p-4">
    <div className="mb-4 flex items-center justify-between"><h2 className="text-xs font-black tracking-[.2em] text-orange-400">GRAPHICS LIBRARY</h2><span className="text-[10px] text-zinc-500">16 ITEMS</span></div>
    {grouped.map(group=><section key={group.category} className="mb-5"><h3 className="mb-2 text-[10px] font-black tracking-[.2em] text-zinc-500">{group.category}</h3><div className="space-y-1">{group.items.map(g=><button key={g.id} onClick={()=>setSelected(g.id)} className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition ${selected===g.id?'border-orange-400/60 bg-orange-400/10':'border-transparent hover:border-white/10 hover:bg-white/5'}`}><span className="w-6 text-[10px] font-black text-orange-400">{g.no}</span><span className="min-w-0 flex-1 text-xs font-bold">{g.name}</span>{control.activeGraphic===g.id&&<span className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]"/>}</button>)}</div></section>)}
   </aside>
   <section className="p-5 md:p-8">
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><div className="text-[10px] font-black tracking-[.25em] text-orange-400">{current.category} / GRAPHIC {current.no}</div><h2 className="mt-2 text-3xl font-black">{current.name}</h2><p className="mt-2 max-w-xl text-sm text-zinc-400">{current.description}</p></div><span className="rounded-full border border-orange-400/30 px-3 py-1 text-[10px] font-black text-orange-300">THEME 01</span></div>
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#11151a]" style={{backgroundImage:'linear-gradient(45deg,#ffffff08 25%,transparent 25%,transparent 75%,#ffffff08 75%),linear-gradient(45deg,#ffffff08 25%,transparent 25%,transparent 75%,#ffffff08 75%)',backgroundSize:'24px 24px',backgroundPosition:'0 0,12px 12px'}}>
     <div className="absolute left-5 top-4 text-[9px] font-black tracking-[.3em] text-orange-400">HATTRICK 3X3 / THEME 01</div>
     <div className="w-[86%]">
      {selected==='scorebug'?<div className="overflow-hidden border-t-4 border-orange-500 bg-[#090b0e] shadow-2xl"><div className="flex items-center justify-between px-4 py-2 text-[9px] font-black tracking-widest text-orange-400"><span>{match?.eventName||'3X3 TOURNAMENT'}</span><span>{match?.matchNumber||'LIVE MATCH'}</span></div>{(['home','away'] as const).map(side=><div key={side} className="grid grid-cols-[1fr_58px_75px] items-center border-t border-white/10 px-3 py-3"><b className="truncate text-sm">{match?.[side].name||side.toUpperCase()+' TEAM'}</b><span className="text-center text-xs text-zinc-400">{match?.[side].fouls??0} F</span><strong className="bg-orange-500 py-1 text-center text-2xl text-black">{match?.[side].score??0}</strong></div>)}<div className="flex justify-between bg-[#171b20] px-4 py-2 text-xs font-black"><span>{match?.period||'1ST'}</span><span>10:10 / 12s</span><span className="text-orange-400">LIVE</span></div></div>:<div className="border-t-4 border-orange-500 bg-[#090b0e] p-6 shadow-2xl"><div className="text-[10px] font-black tracking-[.25em] text-orange-400">HATTRICK 3X3 · {current.category}</div><div className="mt-4 text-3xl font-black uppercase">{current.name}</div><div className="mt-3 h-px bg-white/15"/><p className="mt-4 text-sm text-zinc-400">{current.description}</p><div className="mt-6 grid grid-cols-2 gap-3"><div className="rounded bg-white/5 p-3"><div className="text-[9px] text-zinc-500">HOME TEAM</div><div className="mt-1 font-black">{match?.home.name||'HOME TEAM'}</div></div><div className="rounded bg-white/5 p-3"><div className="text-[9px] text-zinc-500">AWAY TEAM</div><div className="mt-1 font-black">{match?.away.name||'AWAY TEAM'}</div></div></div></div>}
     </div>
     <div className="absolute bottom-4 right-4 text-[9px] font-bold tracking-widest text-zinc-600">1920 × 1080 · TRANSPARENT OUTPUT</div>
    </div>
    <div className="mt-4 flex flex-wrap gap-2"><span className="rounded border border-white/10 px-3 py-2 text-[10px] text-zinc-400">LIVE DATA LINKED</span><span className="rounded border border-white/10 px-3 py-2 text-[10px] text-zinc-400">16:9 GRAPHIC</span><span className="rounded border border-white/10 px-3 py-2 text-[10px] text-zinc-400">ORANGE / BLACK THEME</span></div>
   </section>
   <aside className="border-l border-white/10 bg-[#0d1014] p-5">
    <div className="mb-4 text-xs font-black tracking-[.2em] text-orange-400">OUTPUT CONTROL</div>
    <div className="rounded-xl border border-white/10 bg-black/30 p-4"><div className="text-[9px] font-black tracking-[.2em] text-zinc-500">CURRENT ON AIR</div><div className="mt-2 flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${active?'animate-pulse bg-red-500':'bg-zinc-700'}`}/><span className="text-lg font-black">{active?.name||'NO GRAPHIC'}</span></div><div className="mt-2 text-[10px] text-zinc-500">{active?'LIVE OUTPUT ACTIVE':'Output is clear'}</div></div>
    <div className="mt-5 space-y-3"><button disabled={busy} onClick={()=>void push()} className="w-full rounded-lg bg-orange-500 px-5 py-4 text-sm font-black tracking-widest text-black transition hover:bg-orange-400 disabled:opacity-50">▶ PUSH TO LIVE</button><button disabled={busy||!active} onClick={()=>void out()} className="w-full rounded-lg border border-red-500/40 bg-red-500/10 px-5 py-4 text-sm font-black tracking-widest text-red-300 hover:bg-red-500/20 disabled:opacity-40">■ TAKE OUT</button><a className="control-button block text-center" href="/graphics/output" target="_blank">VIEW OUTPUT WINDOW ↗</a></div>
    <div className="mt-5 rounded-lg border border-white/10 p-3"><div className="text-[9px] font-black tracking-[.2em] text-zinc-500">SELECTED GRAPHIC</div><div className="mt-2 font-black">{current.no} · {current.name}</div><p className="mt-1 text-xs text-zinc-500">{current.description}</p></div>
    {note&&<p className="mt-4 rounded-lg border border-orange-400/20 bg-orange-400/5 p-3 text-xs text-orange-200">{note}</p>}
    <div className="mt-6 border-t border-white/10 pt-4 text-[10px] leading-5 text-zinc-500">PUSH sends the selected graphic to the shared live output. OUT clears the output immediately. The output page can be added as a browser input in vMix.</div>
   </aside>
  </div>
 </main>;
}
