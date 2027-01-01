// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {asset as previous} from './method-results.mjs';
import {access} from './method-study.mjs';
import {policies,names} from './outlook-study.mjs';

export const source='60a3e804f1fd2cee6c4921b68592f9120e41e1c5';
export const asset='docs/unified/evidence/U840b-native.json.gz';
const same=(a,b)=>digest([a])===digest([b]);
function series(a){
  a=a.toSorted((x,y)=>x-y);
  const q=p=>a[Math.ceil(a.length*p)-1]??0;
  return {n:a.length,sum:sum(a),median:q(.5),p95:q(.95),max:q(1)};
}


const group=r=>r.events.flatMap(({proof:p},i)=>p.attempts.filter(t=>t.affinity?.graph)
  .map(t=>({at:i+1,reason:t.affinity.stop,prep:t.affinity.preparation,q:t.affinity.graph,
    search:p.cost.spent.search,edges:p.cost.spent.edges})));
function compact(t){
  const {q,...rest}=t;
  return {...rest,open:q.queries.length,spend:q.work,estimate:q.outlook};
}
export function examineStop(t,unrestricted){
  const a=t.q.outlook;
  assert(['incomplete-support','local-support'].includes(a.reason));
  assert.equal(t.reason,'defer-to-local');
  assert(a.stock<=a.capacity);
  const other=unrestricted?.q;
  if(!other)return {samePrefix:false};
  const match=same(t.q.queries,other.queries.slice(0,t.q.queries.length));
  return {samePrefix:match,more:other.queries.length-t.q.queries.length,
    later:unrestricted.reason??'assembled',balance:unrestricted.prep.edges-t.prep.edges};
}
function baseline(){
  const b=read(previous);
  return b.items.filter(x=>x.arm==='model').map(({origin,result})=>[origin.code,result.seal]);
}
export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  assert.equal(Object.values(batch.linkage.free).filter(t=>t.removed).length,3);
  const stats={},cases=[];
  for(const [code,seal]of baseline()){
    const rows=batch.items.filter(t=>t.origin.code===code);
    const runs=Object.fromEntries(rows.map(t=>[t.arm,t.result]));
    const {model,prior,passive}=runs;
    assert.equal(seal,prior.seal);
    const control=group(passive);
    const paths={};
    for(const arm of names){
      const r=runs[arm],all=group(r);
      assert.equal(r.branch,access(policies[arm]));
      const changes=[];
      const first=r.events.findIndex((v,i)=>!same(v.proof.command,prior.events[i]?.proof.command));
      for(const v of all)if(v.reason==='defer-to-local'){
        const before=control.find(z=>z.at===v.at);
        const contrast=examineStop(v,before);
        if(arm==='model')assert(contrast.samePrefix);
        changes.push({at:v.at,...contrast});
      }
      paths[arm]={won:r.won,steps:r.steps.length,delta:r.won-prior.won,
        same:r.hash===model.hash,vsPrior:r.hash===prior.hash,at:first<0?null:first+1,
        prior:first<0?null:prior.events[first]?.proof.command??null,
        current:first<0?null:r.events[first]?.proof.command??null,
        prep:sum(all,z=>z.prep.edges),changes,attempts:all.map(compact)};
    }
    cases.push({code,paths,interaction:model.won-prior.won-runs.rescue.won+runs.unprotected.won});
  }
  for(const arm of names){
    const paths=cases.map(t=>t.paths[arm]);
    const all=paths.flatMap(t=>t.attempts),runs=batch.items.filter(t=>t.arm===arm).map(t=>t.result);
    const times=runs.flatMap(t=>t.times);
    stats[arm]={gain:sum(paths,t=>Math.max(0,t.delta)),loss:sum(paths,t=>Math.max(0,-t.delta)),
      same:paths.filter(t=>t.same).length,calls:all.length,early:sum(paths,t=>t.changes.length),
      newChecks:sum(all,t=>t.estimate?.checks??0),protect:all.filter(t=>t.estimate?.reason).length,
      inspected:sum(all,t=>t.spend.inspected),comparisons:sum(all,t=>t.spend.comparisons),
      peak:Math.max(...all.map(t=>t.spend.peak),0),formed:sum(all,t=>t.spend.formed),
      cuts:all.filter(t=>t.spend.cuts.length).length,queries:sum(all,t=>t.open),
      prep:sum(paths,t=>t.prep),prepBranches:sum(all,t=>t.prep.branches),
      ms:series(times.map(t=>t.inside.methods).filter(v=>v>0)),
      total:series(times.map(t=>t.consider))};
  }
  return {data:t.data,audit:t.audit,stats,cases};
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
    console.log(arm,complete,won,steps,maxBranches,x.prep,x.early,x.same,x.gain,x.loss);
  }
  console.log('verified',digest(summary));
}
