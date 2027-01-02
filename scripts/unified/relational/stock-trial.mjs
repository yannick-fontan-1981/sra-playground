// Isolated C. No game loader or student source overlay. Each process sees
// a single stream of public pixels. Reading the course does not fit it.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {scene} from './stock-world.mjs';
import {draw,mark,menu,budget} from './stock-draw.mjs';
import {quote,receipt} from './cognitive-receipts.mjs';
const {isolate,start}=await import('../transmission/room.mjs');
const lessons=JSON.parse(readFileSync('docs/unified/instruction/discretion.json','utf8'));
const switches={live:{},quiet:{observeRelief:true},risk:{onlyReservation:true},near:{ignoreReservation:true},
  inspect:{inspectSpare:true},eager:{},older:{muteEarlier:true},direct:{direct:true},empty:{},restart:{}};
assert.deepEqual(Object.keys(switches),menu);
const selected=k=>k==='empty'?[]:k==='eager'?lessons.filter(t=>t.proposition.kind!=='margin'):lessons;
export const policies=Object.fromEntries(menu.map(k=>[k,{controls:switches[k],lessons:selected(k)}]));
assert.equal(mark(policies.live),'ed11d6096194cfc13771b22b508b6afc51f7456251e635890601653194e6f547');
assert.equal(mark(policies.eager.lessons),'d187ad96aa9cbb80fd9eb9fb02365a18c0c56c428428ba31883d5f1654a36039');
assert.deepEqual(policies.live,policies.restart);
export const chamber='ee873e2611b2abed14a82ca444829e9c454059986d7c42d25e1f41145cc68253';
export const scratch='../u-lab/U930-stock/';
export const read=f=>JSON.parse(gunzipSync(readFileSync(f)));
export function save(f,body){
  assert(!existsSync(f));
  const tmp=f+'.'+process.pid+'.tmp';
  writeFileSync(tmp,gzipSync(JSON.stringify(body)+'\n'),{flag:'wx'});
  renameSync(tmp,f);
}
export async function open(){
  const b=await isolate(true);
  assert.equal(chamber,b.manifest.seal);
  return b;
}
const visible=(g,s)=>({frame:g.frame(s),menu:g.menu});
export async function episode(bundle,{layout,law},arm){
  assert(menu.includes(arm)&&bundle.manifest.seal===chamber);
  const g=scene(layout,{gaps:law});
  let state=g.start,prior,stop='limit';
  const channel=await start(bundle,policies[arm]);
  const records=[];
  const begun=performance.now();
  try{
    for(let i=0;i<budget;i++){
      const v=visible(g,state),image=mark(v),remaining=budget-i;
      const call=await channel.send({input:{...v,remaining}});
      const q=call.result;
      if(!q.command){
        const event=q.event;
        assert(!event.applied&&!event.review&&event.proof.lack);
        records.push({image,remaining,event,offerMs:call.ms});
        stop='abstention';break;
      }
      // The restricted candidate seals its private forecast and actual
      // assignment before this public emission can have any effect.
      assert(q.prior&&q.commitment);
      const next=g.move(state,q.command),credit=g.win(next);
      const echo=credit?{credit:true}:{credit:false,...visible(g,next)};
      const {result:reply,ms}=await channel.send({feedback:echo});
      const {event:e}=reply;
      assert.equal(q.commitment,reply.commitment);
      assert.equal(q.prior,mark([e.before,e.proof,e.applied]));
      assert.deepEqual(q.command,e.proof.command);
      assert.deepEqual(q.command,e.applied.actual);
      assert.equal(e.review.credit,credit);
      // Sealed pre-action fields are disclosed to the examiner only after
      // reception. This is a reconstruction, not an online intervention.
      const pre=quote({before:e.before,proof:e.proof},image,prior);
      const seen=receipt(pre,e,credit?null:mark(echoWithoutCredit(echo)));
      records.push({image,remaining,event:e,prior:q.prior,commitment:q.commitment,offerMs:call.ms,
        responseMs:ms,profile:mark([pre,seen])});
      prior=seen;
      state=next;
      if(credit){stop='credit';break}
    }
    const runtime=await channel.finish();
    assert.equal(runtime.state.counts.committed,records.filter(t=>!!t.prior).length);
    assert.equal(runtime.state.counts.observed,runtime.state.counts.committed);
    return {records,stop,runtime,playingMs:performance.now()-begun};
  }finally{channel.abort()}
}
function echoWithoutCredit({frame,menu}){return {frame,menu}}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
export function plan(seed){
  const entries=draw(seed);
  return entries.flatMap((t,i)=>menu.map((_,j)=>{
    const arm=menu[(j+i)%menu.length];
    return {i,arm,file:i+'-'+arm+'.json.gz',layout:t.id,law:t.law,course:mark(policies[arm])};
  }));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv.length,2);
  assert.equal(git('status','--porcelain'),'');
  const source=git('rev-parse','HEAD'),started=performance.now();
  const bundle=await open(),entries=draw(source),tasks=plan(source);
  const manifest={source,entries:mark(entries),room:bundle.manifest,budget,tasks,node:process.version};
  const seal=mark(manifest);
  mkdirSync(scratch,{recursive:true});
  if(existsSync(scratch+'manifest.json.gz'))assert.equal(mark(read(scratch+'manifest.json.gz')),seal);
  else save(scratch+'manifest.json.gz',manifest);
  const checks=[];
  let next=0,completed=0,restored=0;
  const worker=async()=>{
    for(;;){
      const n=next++;
      if(n>=tasks.length)return;
      const t=tasks[n],f=scratch+t.file;
      if(existsSync(f))restored++;
      else{
        const result=await episode(bundle,entries[t.i],t.arm);
        save(f,{n,seal,result,receipt:mark([n,seal,result])});
      }
      const row=read(f);assert.equal(n,row.n);assert.equal(row.seal,seal);
      assert.equal(row.receipt,mark([n,seal,row.result]));
      checks[n]=row.receipt;
      if(++completed%20===0)console.log('C',completed,'of',tasks.length,Math.round(performance.now()-started));
    }
  };
  await Promise.all([worker(),worker()]);
  assert.equal(checks.length,tasks.length);assert.equal(git('rev-parse','HEAD'),source);
  assert.equal(git('status','--porcelain'),'');
  assert.equal(completed,tasks.length);
  const elapsed=performance.now()-started;
  save(scratch+'done.json.gz',{seal,checks,elapsed,restored});
  console.log('closed',source,seal,completed,restored,Math.round(elapsed));
}
