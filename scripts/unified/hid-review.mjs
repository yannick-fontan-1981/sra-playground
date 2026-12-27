// Guided, delegated HID-02 for the first recorded wins outside the teachers.
// Every proposal and assessment is typed by the reviewer. The CLI handles
// ordering, native evidence, display, recovery and replay only.
import assert from 'node:assert/strict';
import { appendFileSync,existsSync,mkdirSync,readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { createInterface } from 'node:readline';
import { digest,read } from './harness.mjs';
import { loadRegister,verifiedSources } from './graduate-register.mjs';
import { dispatcher } from '../hid/native.mjs';
import { diagram } from '../hid/chat.mjs';
import { consult } from '../hid/paper.mjs';
import { session,restore } from '../hid/guided.mjs';

const base='docs/unified/distillation/';
export const journal=code=>base+'hid/'+code+'.jsonl';
export function readJournal(file) {
  const [head,...events]=readFileSync(file,'utf8').trimEnd().split(/\r?\n/).map(JSON.parse);
  return {head,events,proof:events.at(-1)?.proof??digest(head)};
}
async function picture(dir,name,view) {
  if (!dir) return;
  mkdirSync(dir,{recursive:true});
  const sharp=createRequire(import.meta.url)('sharp');
  if (name==='board') {
    const {frame,palette}=view.before??view.after;
    const height=frame.length,width=frame[0].length;
    const colors=palette.map(c=>Buffer.from(c.slice(1),'hex'));
    const raw=Buffer.alloc(width*height*3);
    for(const [y,row]of frame.entries()) for(const [x,c]of row.entries())
      colors[c].copy(raw,3*(y*width+x));
    await sharp(raw,{raw:{width,height,channels:3}}).resize(width*5,height*5,{kernel:'nearest'})
      .png().toFile(join(dir,'tile.png'));
  }
  await sharp(Buffer.from(diagram(view).replace('Avant le clic','Avant le geste'))).png().toFile(join(dir,name+'.png'));
}
async function film(dir,{after,before}) {
  const frames=after.frames??[];
  if (!dir||frames.length<2) return;
  const sharp=createRequire(import.meta.url)('sharp');
  const w=before.frame[0].length,h=before.frame.length;
  const rgb=before.palette.map(c=>Buffer.from(c.slice(1),'hex'));
  // One page per 24 images. No interpolated positions and no dropped frames.
  for (let pos=0;pos<frames.length;pos+=24) {
    const page=frames.slice(pos,pos+24),cols=Math.min(6,page.length);
    const width=cols*(w+1),height=Math.ceil(page.length/cols)*(h+1);
    const raw=Buffer.alloc(width*height*3,70);
    for (const [i,f] of page.entries()) {
      const left=i%cols*(w+1),top=Math.floor(i/cols)*(h+1);
      for (const [y,r] of f.entries()) for (const [x,c] of r.entries())
        rgb[c].copy(raw,3*((y+top)*width+x+left));
    }
    await sharp(raw,{raw:{width,height,channels:3}}).resize(width*3,height*3,{kernel:'nearest'})
      .png().toFile(join(dir,'film'+(pos/24+1)+'.png'));
  }
}
export async function review(source,{root,file,verify=false,dir}) {
  const {code}=source;
  assert(root&&existsSync(root),'A local oracle corpus is required to establish availability');
  const dossier=read(base+'graduates/'+code+'.json');
  assert.equal(source.hash,dossier.source);
  const h=dispatcher(source.seed);
  try {
    const initial=await h.send({type:'load',code,level:1});
    let record=false;
    const reader=session({source,initial,dispatch:r=>h.send(r),oracle:([first,last])=>{
      const result=consult(root,code,{first,last});
      assert.equal(result.available,!!dossier.oracle,'Oracle availability differs from the frozen corpus');
      if (result.available) assert.equal(result.sha256,dossier.oracle.sha256);
      return result;
    },persist:e=>{if(record) appendFileSync(file,JSON.stringify(e)+'\n',{flush:true});}});
    if (existsSync(file)) await restore(reader,readJournal(file));
    else {
      assert(!verify,'Missing journal');
      writeFileSync(file,JSON.stringify(reader.report().head)+'\n',{flag:'wx'});
    }
    if (verify) {
      assert.equal(reader.phase,'closed');
      return {code,proof:reader.previous,decisions:source.steps.length,levels:source.levels};
    }
    record=true;
    async function show(){
      const {trace,phase,index,id,before,last,terminal}=reader.view();
      const state={phase,index,id};
      if (phase==='proposal') {
        await picture(dir,'board',{id,before});
        Object.assign(state,{menu:before.availableActionIds,trace});
      }
      if (phase==='assessment') {
        const frames=reader.frames;
        const newId=last.credit&&last.state!=='WIN'?source.code+'/'+frames.after.level+'/1':id;
        await picture(dir,'board',newId===id?{id,after:frames.after}:{id:newId,before:frames.after});
        await film(dir,frames);
        const {credit,changed,images,state:outcome,level,won,distinct}=last;
        Object.assign(state,{credit,changed,images,outcome,level,won,distinct:distinct?.image??null});
        if (terminal) await picture(dir,'transition',{id,before:frames.before,terminal,
          summary:{images,distinctImage:distinct.image}});
      }
      return state;
    }
    const send=o=>console.log('HID '+JSON.stringify(o)+' /HID');
    const tty=process.stdin.isTTY;
    if (tty) process.stdin.setRawMode(true);
    const input=createInterface({input:process.stdin,terminal:false,crlfDelay:Infinity});
    send(await show());
    try {
      for await (const line of input) {
        if (!line.trim()) continue;
        if (line.trim()==='quit') break;
        try {
          const data=JSON.parse(line);
          if (data.op==='show') { send(await show());continue; }
          if (data.op==='advance') {
            const {op,index,adopt,...r}=data;
            assert.equal(adopt,true,'Explicit delegated vote required');
            await reader.run({op:'revision',index,...r});
            await reader.run({op:'autoAgree',index,author:'Codex',parent:reader.previous});
            await reader.run({op:'execute',index,agreement:reader.previous});
          } else if (data.op==='propose') {
            const {op,index,lines,...proposal}=data;
            await reader.run({op:'proposal',index,...proposal});
            send(await reader.run({op:'oracle',index,lines}));
            continue;
          } else {
            const result=await reader.run(data);
            if (data.op==='oracle') {send(result);continue;}
          }
          send(await show());
          if(reader.phase==='closed') break;
        } catch(err) {send({error:String(err).slice(0,540),phase:reader.phase,previous:reader.previous});}
      }
    } finally {
      input.close();
      if(tty) process.stdin.setRawMode(false);
    }
  } finally { h.close(); }
}
if (import.meta.main) {
  const [mode,root,dir,...codes]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const verify=mode==='--check';
  assert(codes.length && (verify||codes.length===1));
  if (!verify) mkdirSync(dir,{recursive:true});
  const entries=loadRegister().filter(t=>codes.includes(t.code));
  assert.equal(entries.length,codes.length);
  for (const source of verifiedSources(entries)) {
    const file=dir==='-'?journal(source.code):join(dir,source.code+'.jsonl');
    assert(verify||dir!=='-','Use a separate working directory until reviewed');
    const result=await review(source,{root,dir,file,verify});
    if (verify) console.log(JSON.stringify(result));
  }
}
