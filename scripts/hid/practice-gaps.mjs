// Use the pre-HID-08 pilot in *isolated practice* on gaps in authored material.
// These episodes can refute or support an effect, never count as evaluation.
import {dispatcher} from './native.mjs';
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {gunzipSync,gzipSync} from 'node:zlib';
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
const [reference,src,out]=process.argv.slice(2);
mkdirSync(out,{recursive:true});
const compact=b=>b.frame.map(row=>row.map(p=>p.toString(16)).join('')).join('');
const view=(b,won=false)=>({frame:b.frame,level:1,levelsCompleted:+won,state:won?'WIN':b.state,availableActionIds:b.availableActionIds});
const files=readdirSync(reference,{recursive:true}).filter(f=>f.startsWith('intentions-after-')&&f.endsWith('.json'));
for(const f of readdirSync(src).sort()){
 const traces=JSON.parse(gunzipSync(readFileSync(join(src,f))));
 const code=traces[0].code;
 if(existsSync(join(out,f)))continue;
 const r=JSON.parse(readFileSync(join(reference,files.find(k=>k.endsWith(code+'.json'))))).receipt;
 for(const t of traces.filter(t=>t.source==='probe')){
  const engine=dispatcher(r.seed);
  const child=fork('scripts/hid/transfer-run.mjs',[],{env:{SystemRoot:process.env.SystemRoot,I1_ARM:'active',GSA_FOLD:String(r.fold),
    GSA_A11:'1',GSA_A12:'1',GSA_AN:'1',GSA_NIGHT:'228c',GSA_I16:'1',GSA_I11:'1',GSA_GOAL:'1',
    GSA_ADMISSION:'1',GSA_ROUTING:'1',GSA_I3:'1'}});
  try{
    const exit=once(child,'exit'),inbox=[];let notify;
    child.on('message',msg=>{if(['act','result'].includes(msg.kind)){inbox.push(msg);notify?.()}});
    let b=await engine.send({type:'load',code,level:t.l});
    if(b.level!==t.l)throw Error('level mismatch');
    const previous=b.levelsCompleted;
    const steps=[];let won=false;
    child.send({board:view(b),budgets:[r.budgets[t.l-1]]});
    for(;;){
     if(!inbox.length)await Promise.race([new Promise(ok=>notify=ok),exit]);
     const msg=inbox.shift();
     if(!msg)throw Error('child exited early');
     if(msg.kind==='result')break;
     const {actionId:id,data}=msg.request;
     if(won||!b.availableActionIds.includes(id))throw Error('invalid practice');
     steps.push({grid:compact(b),id,data,allowed:b.availableActionIds});
     b=await engine.send(msg.request);
     won=b.levelsCompleted>previous||b.level>t.l||b.state==='WIN';
     child.send(view(b,won));
    }
    if(steps.length)Object.assign(t,{source:'practice',steps,won,end:compact(b)});
    console.log(code,t.l,steps.length,won);
  }catch(e){console.log('failed',code,t.l,e.message)}
  finally{engine.close();if(child.connected)child.kill()}
 }
 writeFileSync(join(out,f),gzipSync(JSON.stringify(traces)));
}
