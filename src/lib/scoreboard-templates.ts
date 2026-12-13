import type {DesignElement,ScoreboardDesign,DataField,DesignKind} from './scoreboard-design';
type Theme={id:string;name:string;tagline:string;palette:[string,string,string];style:'bar'|'split'|'neon'|'minimal'|'angular'|'fiba'};
const themes:Theme[]=[
{id:'court-classic',name:'COURT CLASSIC',tagline:'Clean broadcast lower third',palette:['#101820','#D7FF35','#FFFFFF'],style:'bar'},
{id:'electric-arena',name:'ELECTRIC ARENA',tagline:'Neon energy with bold panels',palette:['#090B18','#00E5FF','#FFFFFF'],style:'neon'},
{id:'pro-league',name:'PRO LEAGUE',tagline:'Premium red and graphite',palette:['#171717','#F04438','#FFFFFF'],style:'split'},
{id:'minimal-dark',name:'MINIMAL DARK',tagline:'Compact and elegant',palette:['#080808','#F5F5F5','#B8FF3B'],style:'minimal'},
{id:'velocity',name:'VELOCITY',tagline:'Fast angled sports package',palette:['#111827','#FFB000','#FFFFFF'],style:'angular'},
{id:'fiba-3x3-court',name:'FIBA 3X3 COURT',tagline:'International 3x3-inspired broadcast scoreboard',palette:['#08090B','#F2F2F2','#FF3B30'],style:'fiba'}
];
const make=(id:string,name:string,kind:DesignKind,x:number,y:number,w:number,h:number,fill:string,extra:Partial<DesignElement>={}):DesignElement=>({id,name,kind,x,y,width:w,height:h,rotation:0,skewX:0,skewY:0,fill,fill2:fill,gradient:false,stroke:'none',strokeWidth:0,opacity:1,radius:0,corners:[0,0,0,0],shadow:false,shadowX:0,shadowY:5,shadowBlur:14,shadowSpread:0,glow:false,glowColor:fill,blur:0,text:'',fontFamily:'Arial',fontSize:42,fontWeight:900,italic:false,align:'center',data:'static',points:[],imageUrl:'',visible:true,locked:false,animation:'fade',duration:350,delay:0,easing:'ease-out',...extra});
const text=(id:string,name:string,data:DataField,x:number,y:number,w:number,h:number,size:number,color:string,align:'left'|'center'|'right'='center',extra:Partial<DesignElement>={})=>make(id,name,'text',x,y,w,h,color,{data,fontSize:size,align,...extra});
const rect=(id:string,name:string,x:number,y:number,w:number,h:number,color:string,extra:Partial<DesignElement>={})=>make(id,name,'rect',x,y,w,h,color,extra);
function base(t:Theme):ScoreboardDesign{
 const [bg,accent,white]=t.palette;const e:DesignElement[]=[];
 const panel=(id:string,x:number,y:number,w:number,h:number,fill=bg,extra:Partial<DesignElement>={})=>e.push(rect(id,id,x,y,w,h,fill,extra));
 const label=(id:string,n:string,d:DataField,x:number,y:number,w:number,h:number,s:number,c=white,a:'left'|'center'|'right'='center',extra:Partial<DesignElement>={})=>e.push(text(id,n,d,x,y,w,h,s,c,a,extra));
 if(t.style==='bar'){
 panel('base',90,820,1120,172,bg,{radius:18,corners:[18,18,18,18],shadow:true,shadowY:12,shadowBlur:24});
 panel('accent',90,820,14,172,accent);
 panel('topline',104,820,1106,9,accent);
 panel('home-score-bg',900,850,140,105,accent,{radius:8,corners:[8,8,8,8]});
 panel('away-score-bg',1050,850,140,105,accent,{radius:8,corners:[8,8,8,8]});
 label('event','Event / Pool','match.event',125,830,440,30,22,accent,'left');
 label('home','Home team','home.name',125,870,690,70,48);
 label('away','Away team','away.name',125,940,690,55,40);
 label('hs','Home score','home.score',900,850,140,105,76,bg);
 label('as','Away score','away.score',1050,850,140,105,76,bg);
 label('clock','Match clock','match.clock',710,825,180,50,40,white);
 label('period','Period','match.period',710,880,180,35,22,accent);
 label('fouls','Fouls','home.fouls',900,960,140,24,18,white);
 label('afouls','Away fouls','away.fouls',1050,960,140,24,18,white);
 }else if(t.style==='neon'){
 panel('glow-panel',100,820,1120,165,bg,{radius:22,corners:[22,22,22,22],stroke:accent,strokeWidth:3,shadow:true,glow:true,glowColor:accent,shadowBlur:26});
 panel('cyan-top',100,820,1120,8,accent);
 panel('left-tag',100,820,155,165,accent,{corners:[22,0,0,22]});
 label('tag','3X3','static',105,850,145,55,46,bg,'center',{italic:true});
 label('event','Pool / Event','match.event',260,825,380,28,19,accent,'left');
 label('home','Home team','home.name',260,858,520,54,42,white,'left');
 label('away','Away team','away.name',260,920,520,54,42,white,'left');
 panel('scorebox',805,850,175,110,'#151B2B',{stroke:accent,strokeWidth:2});
 label('hs','Home score','home.score',805,850,175,52,46,white);
 label('as','Away score','away.score',805,905,175,52,46,white);
 label('clock','Match clock','match.clock',990,850,215,65,54,accent);
 label('period','Period','match.period',990,918,215,34,24,white);
 }else if(t.style==='split'){
 panel('left-panel',110,825,545,150,bg,{radius:12,corners:[12,12,12,12],shadow:true});
 panel('right-panel',665,825,545,150,bg,{radius:12,corners:[12,12,12,12],shadow:true});
 panel('center-tab',610,810,100,180,accent,{radius:10,corners:[10,10,10,10]});
 panel('home-accent',110,825,545,10,accent);panel('away-accent',665,825,545,10,accent);
 label('event','match event','match.event',125,835,470,24,18,accent,'left');
 label('home','Home team','home.name',130,865,355,62,42,white,'left');
 label('hs','Home score','home.score',490,855,145,90,68,white);
 label('away','Away team','away.name',685,865,355,62,42,white,'left');
 label('as','Away score','away.score',1045,855,145,90,68,white);
 label('clock','Match clock','match.clock',610,840,100,62,38,bg);
 label('period','Period','match.period',610,910,100,38,22,bg);
 }else if(t.style==='minimal'){
 panel('base',120,875,1050,105,'#080808',{opacity:.94});
 panel('topline',120,875,1050,4,accent);
 label('home','Home team','home.name',150,890,360,55,38,white,'left');
 label('hs','Home score','home.score',520,885,85,65,54,accent);
 label('clock','Match clock','match.clock',630,885,180,65,48,white);
 label('as','Away score','away.score',830,885,85,65,54,accent);
 label('away','Away team','away.name',930,890,220,55,34,white,'right');
 label('event','Pool / Event','match.event',150,950,420,22,17,'#aaaaaa','left');
 label('period','Period','match.period',630,950,180,22,17,accent);
 }else if(t.style==='angular'){
 panel('base',100,830,1120,155,bg,{shadow:true,shadowY:10,shadowBlur:20});
 e.push(make('left-cut','Left angle','polygon',100,830,70,155,accent,{points:[{x:100,y:0},{x:100,y:100},{x:0,y:100}],data:'static'}));
 panel('top-accent',170,830,1050,8,accent);
 label('event','Event / Pool','match.event',190,840,380,25,19,accent,'left');
 label('home','Home team','home.name',190,875,520,52,42,white,'left',{italic:true});
 label('away','Away team','away.name',190,930,520,45,36,white,'left',{italic:true});
 panel('home-score','Home score panel',760,860,130,100,accent,{skewX:-10});
 panel('away-score','Away score panel',900,860,130,100,accent,{skewX:-10});
 label('hs','Home score','home.score',760,860,130,100,66,bg);
 label('as','Away score','away.score',900,860,130,100,66,bg);
 label('clock','Match clock','match.clock',1040,855,170,60,48,white);
 label('period','Period','match.period',1040,920,170,30,22,accent);
 }else{
 // FIBA 3x3-inspired compact black scorebug: mirrored teams, central game clock and red live accent.
 panel('fiba-base',90,835,1160,155,'#08090B',{radius:4,corners:[4,4,4,4],shadow:true,shadowY:12,shadowBlur:24});
 panel('fiba-top-rule',90,835,1160,6,accent);
 panel('fiba-home',90,841,410,143,'#F2F2F2');
 panel('fiba-away',840,841,410,143,'#F2F2F2');
 panel('fiba-clock-panel',500,841,340,143,'#111317');
 panel('fiba-home-score',385,841,115,143,accent);
 panel('fiba-away-score',840,841,115,143,accent);
 label('fiba-event','Event / Match','match.event',112,850,255,22,16,'#555555','left');
 label('fiba-home-name','Home team','home.name',112,882,260,48,34,'#08090B','left');
 label('fiba-home-fouls','Home fouls','home.fouls',112,938,245,24,18,'#333333','left');
 label('fiba-home-points','Home score','home.score',385,861,115,100,68,'#08090B');
 label('fiba-clock','Game clock','match.clock',520,855,300,72,62,'#FFFFFF');
 label('fiba-period','Period / Game','match.period',520,930,300,32,22,accent);
 label('fiba-away-points','Away score','away.score',840,861,115,100,68,'#08090B');
 label('fiba-away-name','Away team','away.name',970,882,255,48,34,'#08090B','right');
 label('fiba-away-fouls','Away fouls','away.fouls',985,938,240,24,18,'#333333','right');
 }
 return {version:1,name:t.name,width:1920,height:1080,background:'transparent',transition:'fade',transitionDuration:350,elements:e};
}
export const scoreboardTemplates=themes.map(t=>({...t,design:base(t)}));
