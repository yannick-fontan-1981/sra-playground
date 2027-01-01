// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {matchRight} from './contrast-results.mjs';
import {asset as previous} from './reuse-results.mjs';
import {asset as next} from './expectation-results.mjs';
import {silent} from './contrast-study.mjs';
import {names,policies} from './transfer-study.mjs';

export const source='202c6dcb4e965d49c2b8229731210f58e7f0ed27';
export const asset='docs/unified/evidence/U842b-native.json.gz';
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
export function verifyTransfer(e){
  const {proof:p,applied:a,review:b}=e;
  const u=p.project.uses,v=b.reads.find(t=>t.relation==='response');
  const q=p.forecasts.find(t=>t.change===u.observation);
  assert(q&&u.coupled);
  assert.deepEqual(q.at,u.coupled.predicted[0]);
  assert.deepEqual(q.other,u.coupled.predicted[1]);
  for(const [k,field]of [['probes','probe'],['investigations','inquiry']])
    assert.equal(a.cost.spent[k]-p.cost.spent[k],Number(u[field]));
  if(b.credit){
    assert.equal(v.status,'unmeasured');
    return;
  }
  if(u.observation==='recover-state'){
    const t=p.attempts[0];
    assert.equal(p.command.d,7);
    assert(t.present.exhausted&&t.beforeChange.steps>=1&&t.beforeChange.steps<p.remaining);
    assert(u.inquiry&&u.probe);
    if(v.status==='confirmed')assert(v.actual.sameFrame);
  }
  if(v.status==='confirmed')assert.deepEqual([v.actual.to,v.actual.other],u.coupled.predicted);
}
function describe(r){
  const ledger=[],updates=[],credits=[];
  for(const [j,e]of r.events.entries()){
    const q=e.proof,s=q.project?.uses;
    const v=e.review?.reads.find(t=>t.relation==='response');
    if(v?.revision?.transfer?.layers)
      updates.push({at:j+1,terms:v.revision.transfer.layers,work:v.revision.transfer.work});
    if(e.review?.credit)credits.push(j+1);
    if(!s?.coupled)continue;
    if(q.command)verifyTransfer(e);
    const t=q.attempts[0];
    ledger.push({at:j+1,command:q.command??null,observation:s.observation,
      outcome:v?.status??'withheld',positions:s.coupled,actual:v?.actual??null,
      revalidated:t.resumed,expanded:t.expanded,prior:t.beforeChange??null,
      present:t.present??null,effort:reportCost(e).spent});
  }
  return {won:r.won,steps:r.steps.length,credits,ledger,updates,
    first:sumCost(r.events.slice(0,credits[0])),stop:r.events.at(-1)?.proof.lack??null};
}
export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  const older=compareTo(previous,['model']),recent=compareTo(next,['model','constant']);
  const codes=silent(),cases=[],stats={};
  for(const {code}of t.audit){
    const runs=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(v=>[v.arm,v.result]));
    const {model,prior,denied,contact,together,simple}=runs;
    const ref=older.get(code+'/model');
    const full=recent.get(code+'/model'),fixed=recent.get(code+'/constant');
    assert.equal(ref.seal,prior.seal);
    const local=codes.includes(code),all={};
    for(const [k,r]of Object.entries(runs)){
      const a=k==='together'?full:k==='simple'?fixed:ref;
      const before=delta(model,r,e=>e?.proof.command);
      all[k]={...describe(r),gain:r.won-a.won,extra:r.steps.length-a.steps,
        same:r.hash===model.hash,changed:r.hash!==a.hash,before};
      if(!local)assert(!all[k].updates.length);
    }
    const check=(observation,cut)=>{
      const at=all.model.ledger.find(t=>t.observation===observation&&t.command)?.at;
      if(at)return {at,receipt:matchRight(model,cut,at-1)};
      assert.equal(cut.seal,model.seal);
      return null;
    };
    cases.push({code,local,all,recovery:check('recover-state',denied),
      contact:check('carry-through-contact',contact),
      joint:together.won-model.won-full.won+ref.won});
  }
  for(const arm of names){
    const a=cases.map(t=>t.all[arm]),group=cases.filter(t=>t.local).map(t=>t.all[arm]);
    const receipts=a.flatMap(t=>t.ledger).filter(t=>t.command);
    const times=batch.items.filter(t=>t.arm===arm&&codes.includes(t.origin.code)).flatMap(t=>t.result.times);
    stats[arm]={same:count(a,t=>t.same),changed:count(a,t=>t.changed),extra:sum(a,t=>t.extra),
      gain:sum(a,t=>Math.max(0,t.gain)),loss:sum(a,t=>Math.max(0,-t.gain)),
      won:sum(group,t=>t.won),steps:sum(group,t=>t.steps),starts:count(group,t=>t.won),
      recognized:count(a,t=>t.updates.length),used:receipts.length,restores:count(receipts,t=>t.command.d===7),
      matches:count(receipts,t=>t.outcome==='confirmed'),contradictions:count(receipts,t=>t.outcome==='contradicted'),
      choice:series(times.map(t=>t.consider)),generation:series(times.map(t=>t.inside.generation??0)),
      revision:series(times.map(t=>t.inside.revision))};
  }
  return {data:t.data,audit:t.audit,cases,stats};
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
    console.log(arm,complete,won,steps,maxBranches,x.used,x.won,x.same,x.gain,x.loss);
  }
  console.log('verified',digest(summary));
}
