import {NextResponse} from 'next/server';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {defaultDesign,type ScoreboardDesign} from '@/lib/scoreboard-design';
export const runtime='nodejs';
const folder=path.join(process.cwd(),'data');
const file=path.join(folder,'scoreboard-design.json');
export async function GET(){
 try{const raw=await readFile(file,'utf8');const value=JSON.parse(raw) as ScoreboardDesign;if(value.version===1&&Array.isArray(value.elements))return NextResponse.json(value,{headers:{'Cache-Control':'no-store'}});}
 catch{}
 return NextResponse.json(defaultDesign,{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request:Request){
 try{const value=await request.json() as ScoreboardDesign;if(!value||value.version!==1||!Array.isArray(value.elements)||value.elements.length>300||!Number.isFinite(value.width)||!Number.isFinite(value.height))return NextResponse.json({error:'Invalid scoreboard design'},{status:400});await mkdir(folder,{recursive:true});await writeFile(file,JSON.stringify(value,null,2),'utf8');return NextResponse.json({ok:true,savedAt:new Date().toISOString()});}
 catch{return NextResponse.json({error:'Unable to save scoreboard design'},{status:500});}
}
