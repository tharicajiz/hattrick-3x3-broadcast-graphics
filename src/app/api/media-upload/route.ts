import {NextResponse} from 'next/server';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
export const runtime='nodejs';
export const maxDuration=60;
export async function POST(request:Request){
 try{
  const form=await request.formData();
  const file=form.get('file');
  if(!(file instanceof File))return NextResponse.json({error:'Choose a MOV or MP4 video file.'},{status:400});
  const ext=path.extname(file.name).toLowerCase();
  if(!['.mov','.mp4','.m4v','.webm'].includes(ext))return NextResponse.json({error:'Supported formats: MOV, MP4, M4V and WebM.'},{status:415});
  if(file.size>500*1024*1024)return NextResponse.json({error:'Maximum upload size is 500 MB.'},{status:413});
  const folder=path.join(process.cwd(),'public','media');
  await mkdir(folder,{recursive:true});
  const name=randomUUID()+ext;
  await writeFile(path.join(folder,name),Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ok:true,url:'/media/'+name,name:file.name,size:file.size});
 }catch{return NextResponse.json({error:'Video upload failed.'},{status:500});}
}
