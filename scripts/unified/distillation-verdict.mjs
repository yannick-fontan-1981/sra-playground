import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {verifyStudy} from './scope-verdict.mjs';
import {asset as previous} from './service-verdict.mjs';
import {names,policies} from './distillation-trials.mjs';

import {divergence} from './reconstruction-verdict.mjs';
import {reportCost} from './reconstruct.mjs';

export const source='0de679d1da690eebbf58130b36c5c2269a14a9bc';
export const asset='docs/unified/evidence/U768b-native.json.gz';
const count=(xs,f)=>xs.filter(f).length;
const sum=(xs,f)=>xs.reduce((v,x)=>v+f(x),0);
function fingerprint(r){
  // Preserve order for comparison with the signed original.
  return digest(JSON.parse(JSON.stringify(r.events,(k,t)=>k==='formation'?undefined:t)));
}

export function credits(r){
  const rows=[];
  let start=0;
  for(const [j,at]of r.proof.reached.entries()){
    const events=r.events.slice(start,at),first=events[0].proof;
    const reads=events.map(t=>{
      const p=t.proof,terms=new Set(p.project.scope);
      const reasons=new Set(p.requests.filter(r=>terms.has(r.id)).map(r=>r.rel));
      const own=t.review.reads.filter(x=>reasons.has(x.relation));
      assert.equal(own.length,1);
      return own[0];
    });
    const parallel=events.flatMap((t,i)=>t.review.reads.filter(x=>x!==reads[i])
      .map(x=>({at:start+i+1,relation:x.relation,status:x.status})));
    const visible=reads.filter(t=>!t.terminal);
    assert.equal(first.at,0);
    assert.equal(events.length,at-start);
    assert(events.at(-1).review.credit);
    assert.equal(count(events,t=>t.review.credit),1);
    for(const [i,t]of events.entries()){
      const p=t.proof;
      assert.equal(r.steps[start+i].level,j+1);
      assert.equal(p.at,i);
      assert(p.project.scope.length&&p.forecasts.length&&t.review.reads.length);
      for(const k of p.project.scope)assert(p.requests.some(x=>x.id===k));
      if(p.formation)assert(p.inputs.includes('match'));
      // A second relation may observe the gesture and decline to
      // measure it. A missing forecast does not count as a test.
      assert(p.forecasts.length<=t.review.reads.length);
      assert(t.review.reads.filter(x=>x.status!=='unmeasured').length<=p.forecasts.length);
      if(t.review.credit)assert(t.review.reads.every(t=>t.terminal));
    }
    const bills=events.map(reportCost);
    const totals=Object.fromEntries(Object.keys(bills[0].spent).map(k=>[k,sum(bills,v=>v.spent[k])]));
    const base=first.project;
    rows.push({level:j+1,start:start+1,at,length:events.length,initial:base.steps.length,
      shared:base.shared,first:first.command,need:first.requests.map(t=>t.end),
      initialRead:reads[0],formation:first.formation,parallel,
      contested:count(events,t=>t.proof.requests.length>1),
      choice:count(events,t=>t.proof.decision.rows.length>1),
      confirmed:count(visible,t=>t.status==='confirmed'),
      contradicted:count(visible,t=>t.status==='contradicted'),
      unmeasured:count(visible,t=>t.status==='unmeasured'),
      reads:visible.length,unseen:reads.length-visible.length,
      changes:visible.flatMap(t=>t.revision?[t.revision]:[]),
      totals,branches:sum(bills,t=>t.branches),max:Math.max(...bills.map(t=>t.branches)),
      cuts:sum(bills,t=>t.cuts)});
    start=at;
  }
  assert.equal(rows.length,r.won);
  if(r.finished)assert.equal(start,r.steps.length);
  return rows;
}
const action=p=>p==null?null:p.d===6?p.p:p.d;
function compare(m,r){
  const first=divergence(m,r);
  return {levels:r.won,gestures:r.steps.length,...first&&{
    at:first.at,own:action(first.left.marker),other:action(first.right.marker),
    reason:first.right.lack}};
}
export function examine(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'original',factors:null});
  const archive=read(previous).items.filter(t=>t.arm==='model');
  const origin=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const coexist=read('docs/unified/evidence/U723b-coexistence.json.gz').items.filter(t=>t.arm==='relay');
  const register={};
  for(const {code}of report.audit){
    const rows=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(t=>[t.arm,t.result]));
    const {model:m,original:o}=rows;
    const ref=archive.find(t=>t.origin.code===code).result;
    assert.equal(m.hash,o.hash);
    assert.equal(o.seal,ref.seal);
    assert.equal(fingerprint(m),o.seal);
    // confirm() uses the historical reconstruction under the name
    // "original". Preserve it as U729 and leave the real control separate.
    const delta=report.deltas[code];
    if(delta.original){delta.U729=delta.original;delete delta.original}
    if(!m.finished)continue;
    const h=origin.find(t=>t.code===code);
    const r=coexist.find(t=>t.origin.code===code).result;
    const controls=Object.fromEntries(Object.entries({...rows,H:h,R:r}).map(([k,v])=>[k,compare(m,v)]));
    register[code]={levels:credits(m),controls};
  }
  return JSON.parse(JSON.stringify({...report,register}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=examine(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const a of names){
    const v=report.data[a].all;
    console.log(a,v.complete,v.won,v.steps,v.spent.edges,v.maxBranches,v.cuts);
  }
  console.log(report.total,report.audit.filter(t=>!t.direct||!t.stable).length);
}
