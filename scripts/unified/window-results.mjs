// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {asset as previous,verifyTransfer} from './transfer-results.mjs';
import {evaluate} from './window-challenges.mjs';
import {silent} from './contrast-study.mjs';
import {names,policies} from './window-study.mjs';

export const source='7fbbcbe4e8d1bca97f39d57017f58f19fb2af0a4';
export const asset='docs/unified/evidence/U846b-native.json.gz';
const same=(a,b)=>digest([a])===digest([b]);
function series(a){
  a=a.toSorted((x,y)=>x-y);
  const q=p=>a[Math.ceil(a.length*p)-1]??0;
  return {n:a.length,sum:sum(a),median:q(.5),p95:q(.95),max:q(1)};
}


function delta(a,b,read){
  for(let i=0;i<Math.max(a.events.length,b.events.length);i++){
    const x=read(a.events[i]),y=read(b.events[i]);
    if(!same(x,y))return {at:i+1,model:x??null,control:y??null};
  }
  return null;
}
const count=(a,f)=>a.filter(f).length;
function compareTo(path,arms){
  const archive=read(path);
  return new Map(archive.items.filter(t=>arms.includes(t.arm))
    .map(({origin,result:r,arm})=>[origin.code+'/'+arm,{won:r.won,steps:r.steps.length,hash:r.hash,seal:r.seal}]));
}
function sumCost(events){
  const out={};
  for(const e of events)for(const [k,v]of Object.entries(reportCost(e).spent))out[k]=(out[k]??0)+v;
  return out;
}
export function auditCheck(e){
  const {proof,review,applied}=e,op=proof.project?.uses;
  if(!applied||!op)return;
  if(op.coupled){verifyTransfer(e);return}
  const reading=review.reads.find(t=>t.relation==='response');
  if(op.members){
    const v=proof.forecasts.find(t=>t.members);
    assert.deepEqual(v.members,op.members);
    assert.deepEqual(v.at,op.expected);
    const assembly=reading?.revision?.assembly;
    if(review.credit)assert(reading?.terminal&&!assembly);
    else if(assembly&&!assembly.stop){
      assert.equal(assembly.prior,op.members.length+1);
      assert.equal(assembly.held.length+assembly.separated.length+assembly.unknown.length,op.members.length);
      for(const r of assembly.fragments??[]){
        if(r.retained)assert(r.entered>0&&r.left>0&&r.complete===r.size&&assembly.held.includes(r.i));
      }
      if(assembly.apply){
        assert(assembly.answer.certain&&!assembly.retained);
        assert.notEqual(reading.status,'confirmed');
      }
    }
  }
  if(!op.renewal)return;
  const source=proof.attempts.flatMap(t=>t.renewal??[]).find(t=>t.d===proof.command.d&&t.answer?.certain);
  assert(source?.changed&&source.prior===1);
  assert.deepEqual(source.from,op.renewal.from);
  assert.deepEqual(proof.forecasts.find(t=>t.renewal)?.renewal,op.renewal);
  assert(op.probe&&op.inquiry);
  for(const k of ['probes','investigations'])assert.equal(applied.cost.spent[k]-proof.cost.spent[k],1);
  if(!review.credit)assert.equal(reading?.revision?.renewal?.before.d,proof.command.d);
}
function describe(r,reference,origin){
  const members=[],renewal=[],retried=[],credits=[],refusals=[];
  for(const [i,e]of r.events.entries()){
    auditCheck(e);
    const p=e.proof,obs=e.review?.reads?.find(t=>t.relation==='response');
    if(e.review?.credit)credits.push(i+1);
    const a=obs?.revision?.assembly;
    if(a)members.push({at:i+1,held:a.held.length,unknown:a.unknown.length,
      contradicted:a.separated.length,withdrawn:!!a.apply,recovered:a.fragments??[]});
    const f=obs?.revision?.refusal;
    if(f)refusals.push({at:i+1,...f});
    for(const t of p.attempts.flatMap(v=>v.renewal??[]))
      renewal.push({at:i+1,changed:t.changed,frame:t.frame,d:t.d,prior:t.prior,
        region:t.region??null,proof:t.answer?.path??null,permission:!!t.answer?.certain});
    if(p.project?.uses?.renewal&&p.command)retried.push({at:i+1,d:p.command.d,
      passed:obs?.revision?.renewal?.passed??null,credit:e.review.credit,cost:reportCost(e).spent});
  }
  const before=delta(reference,r,e=>e?.proof.command);
  return {won:r.won,steps:r.steps.length,credits,members,renewal,retried,refusals,
    same:r.hash===reference.hash,gain:r.won-reference.won,extra:r.steps.length-reference.steps.length,
    change:r.hash!==origin.hash,vsFormer:r.won-origin.won,
    cost:sumCost(r.events),before};
}

export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  const archive=compareTo(previous,['model','together']);
  const codes=silent(),cases=[],stats={};
  for(const {code}of t.audit){
    const runs=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(v=>[v.arm,v.result]));
    const ref=archive.get(code+'/together'),solo=archive.get(code+'/model');
    assert.equal(ref.seal,runs.prior.seal);
    assert.equal(solo.seal,runs.legacy.seal);
    const local=codes.includes(code),all={};
    for(const [k,r]of Object.entries(runs)){
      const source=['alone','legacy'].includes(k)?solo:ref;
      all[k]=describe(r,runs.prior,source);
    }
    cases.push({code,local,all});
  }
  for(const k of names){
    const a=cases.map(t=>t.all[k]),b=cases.filter(t=>t.local).map(t=>t.all[k]);
    const group=a.flatMap(t=>t.members),orders=a.flatMap(t=>t.renewal),paid=a.flatMap(t=>t.retried);
    const times=batch.items.filter(t=>t.arm===k&&codes.includes(t.origin.code)).flatMap(t=>t.result.times);
    stats[k]={same:count(a,t=>t.same),changed:count(a,t=>t.change),
      gain:sum(a,t=>Math.max(0,t.gain)),loss:sum(a,t=>Math.max(0,-t.gain)),
      extra:sum(a,t=>t.extra),won:sum(b,t=>t.won),steps:sum(b,t=>t.steps),
      starts:count(b,t=>t.won>0),members:group.length,ambiguous:count(group,t=>t.unknown),
      detached:count(group,t=>t.contradicted),recovered:sum(group,t=>count(t.recovered,v=>v.retained)),
      released:count(group,t=>t.withdrawn),blocked:sum(a,t=>t.refusals.length),
      considered:orders.length,changedSupport:count(orders,t=>t.changed),
      authorized:count(orders,t=>t.permission),wager:paid.length,
      crossed:count(paid,t=>t.passed),charged:sum(paid,t=>t.cost.investigations),
      consider:series(times.map(t=>t.consider)),generate:series(times.map(t=>t.inside.generation??0)),
      revise:series(times.map(t=>t.inside.revision))};
  }
  const fixtures=evaluate();
  return {data:t.data,audit:t.audit,cases,stats,fixtures};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(asset);
  const summary=report(batch);
  if(root)save(asset,{...batch,report:summary});
  assert.equal(digest(read(asset).report),digest(summary));
  for(const arm of names){
    const {complete,won,steps,maxBranches}=summary.data[arm].all;
    const x=summary.stats[arm];
    console.log(arm,complete,won,steps,maxBranches,x.won,x.same,x.gain,x.loss,x.recovered,x.wager);
  }
  console.log('verified',digest(summary));
}
