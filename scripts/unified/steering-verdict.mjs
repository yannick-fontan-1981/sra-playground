// Matched attribution. Do not reconstruct a score by picking a winner.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registry,openCode} from './discovery-roster.mjs';
import {arms,settings} from './steering-relay.mjs';
import {asset as prefix} from './activation-verdict.mjs';
import {lineage} from './realization-relay-verdict.mjs';
import {asset as previous,verifyInitiative,metrics} from './initiative-relay-verdict.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {digest,read,save} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';

export const source='8dc97fb818fb284094d057a5f34d3ac53bd3f658';
export const asset='docs/unified/evidence/U807b-steering.json.gz';

// Read the selected projection, never a counterfactual chosen by
// looking at the outcome. Verify the old conditions independently
// and delegate the existing replay and authorization checks.
export function verifySteering(r,arm,model,h,proofs,late){
  const p=model.events[0].proof;
  const q=p.command?p.project:null;
  const members=q?.ending?.agents;
  const solo=Array.isArray(members)?members.length===1:null;
  const a=r.events[0].admission;
  assert.equal(a.solo,solo);
  assert.deepEqual(Object.keys(a).sort(),['contingent','defer','immediate','independent','reason','solo','window']);
  const role=arm==='either'?(solo===true?'late':'immediate'):arm==='single'||arm==='near'?(
    solo===true&&(arm==='single'||q.info.some(t=>t.in===1))?'late':'guarded'):arm;
  verifyInitiative(r,role,model,h,proofs,late);
}

export function compareRelays({index,items},suite){
  const {source,settings,arms,prefix,previous,baseline,finish}=suite;
  assert.equal(index.source,source);
  assert.equal(index.policy,digest(settings));
  assert.deepEqual(index.arms,arms);
  for(const t of [items,index.plan,index.receipts])assert.equal(t.length,arms.length*registry.length);
  const k=read(prefix),h=read('docs/unified/evidence/U722b-intact.json.gz'),f=read(previous);
  const audit=Object.fromEntries(registry.map(t=>[t.code,{arms:{}}]));
  for(const [i,item]of items.entries()){
    const {origin,arm,result:r}=item,{code}=origin;
    const a=audit[code];
    a.total=origin.levels;
    assert(a&&arms.includes(arm)&&!a.arms[arm]);
    assert.deepEqual(origin,openCode(r.code));
    assert.deepEqual(index.plan[i],{code,arm});
    for(const key of ['source','node','policy'])assert.equal(item[key],index[key]);
    assert.equal(item.seal,digest(r));
    assert.equal(item.seal,index.receipts[i]);
    const original=(t,name)=>{
      const v=t.items.find(x=>x.arm===name&&x.origin.code===code);
      assert.equal(v.seal,digest(v.result));
      return v.result;
    };
    const model=original(k,'model'),prior=original(f,baseline(arm)),hist=h.run.records.find(t=>t.code===code);
    const late=original({items},'late');
    verifySteering(r,arm,model,hist,h.seals.find(t=>t.code===code),late);
    const {defer,...assessment}=r.events[0].admission;
    a.assessment??=assessment;
    assert.deepEqual(a.assessment,assessment);
    const details=lineage(r,prior);
    a.arms[arm]={defer,won:r.won,gain:r.won-prior.won,fromK:r.modelCredits,fromH:r.delegatedCredits,
      handAt:r.hand?.at,used:r.hand?.used,reserve:r.hand?.remaining?.[0],
      cost:r.cost,gestures:r.steps.length,equalH:r.hash===hist.hash,equalPrior:r.hash===prior.hash,
      modelFinished:model.finished,isolated:model.won,delegated:r.delegated,
      creditedAfter:r.won>r.modelCredits&&r.modelSteps>0,
      rescued:r.finished&&!prior.finished,regressed:!r.finished&&prior.finished,
      authors:details,firstCommand:divergence(r,prior),toHistory:divergence(r,hist)};
  }
  for(const a of Object.values(audit)){
    assert.equal(Object.keys(a.arms).length,arms.length);
    assert.equal(a.arms.late.defer,false);
    finish(a);
  }
  const stats=Object.fromEntries(arms.map(arm=>[arm,Object.fromEntries(['A','B','all'].map(p=>
    [p,metrics(items.filter(t=>t.arm===arm&&(p==='all'||t.origin.population===p)),audit)]))]));
  return JSON.parse(JSON.stringify({audit,stats}));
}
export function results(batch){
  return compareRelays(batch,{source,settings,arms,prefix,previous,baseline:()=>'joint',finish(a){
      const {guarded,joint,independent,near,single}=a.arms;
      assert.equal(single.defer,guarded.defer&&a.assessment.solo!==true);
      if(!guarded.defer)assert(!joint.defer&&!near.defer&&!independent.defer&&!single.defer);
      if(!joint.defer)assert(!near.defer&&!independent.defer);
      if(!independent.defer||!near.defer)assert(!single.defer);
      const interaction=read=>read(single)-read(near)-read(independent)+read(joint);
      a.interaction={levels:interaction(x=>x.won),games:interaction(x=>Number(x.won===a.total)),
        retained:interaction(x=>x.fromK),cost:interaction(x=>x.gestures)};
  }});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms):read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [key,{all:s}]of Object.entries(report.stats))console.log(key,s.full,s.won,s.modelCredits,
    s.rescueCredits,s.gestures,s.gains,s.losses,s.branches);
}
