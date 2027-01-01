// Retrospective passive audit on the same public openings. No new
// command or frame is requested. Public measurements are sealed before
// review. This is not a prospective test of the choice.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {asset as previous,source} from './contrast-results.mjs';
import {silent} from './contrast-study.mjs';
import {digest,read,save,sum} from './harness.mjs';
import {reportCost} from './reconstruct.mjs';
import {replay} from './replay.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {expectEffect,reviewEffect} from '../../src/gsa/knowledge/common/coherence-watch.mjs';

export const asset='docs/unified/evidence/U838b-fixed.json.gz';
const clone=x=>JSON.parse(JSON.stringify(x));
const time=(book,label,f)=>{
  const start=performance.now();
  try{return f()}finally{book[label]=performance.now()-start}
};
export async function review(row){
  const log=[],times=[],used={edges:0,tests:0};
  let history;
  const seal=digest(row.events);
  assert.equal(seal,row.seal);
  assert.equal(row.steps.length,2);
  await replay(row,(b,z,i)=>{
    const event=row.events[i],p=event.proof;
    assert(p.inputs.includes('response'));
    assert.deepEqual(event.applied.actual,p.command);
    const bill=reportCost(event);
    const balance={...bill.left};
    for(const [k,v]of Object.entries(used)){
      balance[k]-=v;
      assert(balance[k]>=0);
    }
    const cost=measure(balance,{direct:true},{capacity:32-bill.branches});
    const t={};
    const s=time(t,'before',()=>scan(b.frame));
    const test=time(t,'question',()=>expectEffect(s,b.availableActionIds,clone(p.command),
      clone(p.forecasts[0].window),history,cost));
    const fixed=digest(test);
    const other=time(t,'after',()=>z.levelsCompleted>b.levelsCompleted?null:scan(z.frame));
    const answer=time(t,'revision',()=>reviewEffect(test,s,other,cost));
    assert.equal(fixed,digest(test));
    const receipt=cost.report();
    // scan is the already present sensor, timed separately above.
    for(const k of Object.keys(used))used[k]+=receipt.spent[k];
    assert(receipt.branches+bill.branches<=32);
    assert(!receipt.cuts);
    const input={command:p.command,windows:p.forecasts[0].window,frame:digest(b.frame),
      menu:b.availableActionIds};
    log.push({input,fixed,test,answer,receipt,openingBranches:bill.branches});
    history=answer.history;
    times.push(t);
  });
  assert.equal(digest(row.events),seal);
  const last=reportCost(row.events.at(-1));
  assert(used.edges<=last.left.edges&&used.tests<=last.left.tests);
  return {code:row.code,opening:row.opening,history:row.hash,seal,log,times,used};
}

export function summarize(rows){
  const steps=rows.flatMap(r=>r.log),n=(f,x=steps)=>x.filter(f).length;
  const yes=x=>x.answer.status==='consistent',no=x=>x.answer.status==='contradicted';
  const held=steps.filter(x=>x.test.context);
  const costs=k=>rows.flatMap(r=>r.times.map(x=>x[k])).toSorted((a,b)=>a-b);
  return {steps:steps.length,consistent:n(yes),contradicted:n(no),
    unknown:n(t=>!yes(t)&&!no(t)),conditioned:held.length,
    second:n(yes,held),both:rows.filter(r=>r.log.every(yes)).length,
    different:rows.filter(r=>r.log[1].test.context?.contrasted).map(r=>r.code),
    budget:{edges:sum(rows,r=>r.used.edges),tests:sum(rows,r=>r.used.tests),
      maxBranches:Math.max(...steps.map(t=>t.receipt.branches+t.openingBranches))},
    time:Object.fromEntries(['before','question','after','revision'].map(k=>{
      const t=costs(k);
      return [k,{median:t[Math.ceil(t.length/2)-1],p95:t[Math.ceil(t.length*.95)-1],
        max:t.at(-1),sum:sum(t)}];
    }))};
}
export async function observe(){
  const cases=silent(),prev=read(previous);
  assert.equal(prev.index.source,source);
  const runs=prev.items.filter(t=>t.arm==='model');
  assert.equal(runs.length,40);
  const controls=[],rows=[];
  for(const {origin:{code},result:r}of runs){
    assert.equal(r.seal,digest(r.events));
    assert.equal(code,r.code);
    if(!cases.includes(code)){
      assert(!r.events.some(e=>e.proof.inputs.includes('response')));
      controls.push({code,seal:r.seal,history:r.hash});
    }else rows.push(await review(r));
  }
  assert.equal(new Set(controls.map(t=>t.code)).size,20);
  assert.deepEqual(new Set(rows.map(t=>t.code)),new Set(cases));
  assert.equal(rows.length,20);
  return {source,controls,rows};
}
const signature=x=>digest({...x,rows:x.rows.map(({times,...r})=>r)});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const batch=await observe();
  if(process.argv[2]==='--write'){
    assert(!existsSync(asset));
    save(asset,batch);
  }
  const fixed=read(asset);
  assert.equal(signature(batch),signature(fixed));
  console.log(signature(fixed),JSON.stringify(summarize(fixed.rows)));
}
