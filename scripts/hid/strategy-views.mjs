// Offline robustness check. Load only in the parent of transfer-run.mjs
// using node --import. The pilot is forked in a clean environment.
// Each map is a bijection on the public raster and its legal commands.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
const mode=process.env.HID_VIEW;
if(mode&&!process.send){
 assert(['palette','mirror','transpose'].includes(mode));
 registerHooks({load(url,context,next){
   const r=next(url,context);
   if(!url.endsWith('/scripts/hid/native.mjs'))return r;
   const body=String(r.source).replace('export function dispatcher(seed)', 'function rawDispatcher(seed)');
   assert(body.includes('function rawDispatcher(seed)'));
   return {...r,source:body+'\nexport function dispatcher(seed){return ('+project.toString()+')(rawDispatcher(seed),'+JSON.stringify(mode)+')}\n'};
 }});
}
export function project(raw,mode){
 const ref=id=>mode==='mirror'?({3:4,4:3}[id]??id):
    mode==='transpose'?({1:3,2:4,3:1,4:2}[id]??id):id;
 const map=({x,y})=>mode==='mirror'?{x:63-x,y}:mode==='transpose'?{x:y,y:x}:{x,y};
 return {close:()=>raw.close(),async send(req){
  const command=req.type==='action'?{...req,actionId:ref(req.actionId),
    data:req.actionId===6?map(req.data):req.data}:req;
  const b=await raw.send(command);
  const frame=b.frame.map((line,j)=>line.map((_,i)=>{
    const {x,y}=map({x:i,y:j});
    const color=b.frame[y][x];
    return mode==='palette'?(color*5+3)%16:color;
  }));
  return {...b,frame,availableActionIds:b.availableActionIds.map(ref).sort((a,b)=>a-b)};
 }};
}
