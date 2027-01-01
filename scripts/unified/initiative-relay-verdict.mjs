// Matched attribution. Do not reconstruct a score by picking a winner.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registry,openCode} from './discovery-roster.mjs';
import {arms,settings} from './initiative-relay.mjs';
import {asset as prefix} from './service-order-verdict.mjs';
import {lineage} from './realization-relay-verdict.mjs';
import {asset as previous,direct as conditional,certify} from './commitment-relay-verdict.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {digest,read,save,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';

export const source='e93a0552e39fbc89f941c03051ccedd15dc6efee';
export const asset='docs/unified/evidence/U796b-initiative.json.gz';

// Derive the decision independently, without using the eligibility packet.
export function verifyInitiative(r,arm,k,h,seal,late){
  const first=k.events[0].proof;
  const project=first.command?first.project:null;
  const a=r.events[0].admission;
  const alone=['agents','mirrors','threats'].map(t=>project?.ending?.[t]);
  const independent=alone.every(Array.isArray)?
    alone[0].length===1&&!alone[1].length&&!alone[2].length:null;
  const immediate=!!(project?.steps.length&&project.info.some(t=>t.in===1));
  const contingent=conditional(project,'guarded');
  const admit={joint:immediate&&independent===true,guarded:false,
    immediate,independent:independent===true,late:true}[arm];
  assert.equal(a.contingent,contingent);
  assert.equal(a.immediate,immediate);
  assert.equal(a.independent,independent);
  assert.equal(a.defer,contingent&&!admit);
  // Reuse the two strict audits. K owns exactly the isolated prefix or
  // H acts from step one with the same questions and decision history.
  certify(r,a.defer?'guarded':'permissive',k,h,seal,
    {...late,events:late.events.map(({admission,...entry})=>entry)});
}
function times(numbers){
  const v=numbers.toSorted((a,b)=>a-b);
  const q=p=>v[Math.ceil(v.length*p)-1]??null;
  return {n:v.length,sum:sum(v),median:q(.5),p95:q(.95),max:q(1)};
}
export function metrics(list,audit){
  const rows=list.map(t=>t.result),events=rows.flatMap(t=>t.events);
  const diff=rows.map(r=>audit[r.code].arms[list[0].arm]);
  const bill=xs=>Object.fromEntries(Object.keys(events[0].bill).map(k=>[k,sum(xs,t=>t.bill[k])]));
  const spends=rows.filter(r=>r.modelSteps&&r.hand);
  const acts=rows.flatMap(r=>r.steps);
  const count=f=>rows.filter(f).length;
  return {
    full:count(r=>r.finished),won:sum(rows,r=>r.won),levels:sum(rows,r=>r.levels),
    gestures:acts.length,undo:acts.filter(t=>t.action==='undo').length,reset:acts.filter(t=>t.action==='reset').length,
    gameChange:diff.filter(t=>t.rescued).length-diff.filter(t=>t.regressed).length,
    gains:sum(diff,t=>Math.max(0,t.gain)),losses:sum(diff,t=>Math.max(0,-t.gain)),
    authors:diff.filter(t=>t.authors.from!=null).length,changes:diff.filter(t=>t.firstCommand).length,
    offers:count(r=>r.firstOffer),deferred:count(r=>r.events[0].admission.defer),
    onlyModel:count(r=>!r.hand&&r.finished),onlyH:count(r=>r.hand&&!r.modelSteps),switches:spends.length,
    modelCredits:sum(rows,r=>r.modelCredits),modelSteps:sum(rows,r=>r.modelSteps),
    rescueCredits:sum(rows,r=>r.delegatedCredits),rescueSteps:sum(rows,r=>r.delegated),
    branches:Math.max(...events.map(t=>t.branches)),charged:bill(events),initial:bill(rows.map(r=>r.events[0])),
    decision:times(rows.map(r=>r.admissionMs)),active:times(rows.map(r=>r.wall)),
    live:times(rows.map(r=>r.elapsedMs)),job:times(list.map(t=>t.elapsedMs)),
    workerCpuMs:sum(list,t=>t.cpuUs)/1000,workerKiB:Math.max(...list.map(t=>t.peakKiB)),
    childCpuMs:sum(spends,t=>sum(Object.values(t.history.stats.cpu)))/1000,
    childKiB:Math.max(0,...spends.map(t=>t.history.stats.peakKiB)),
    historicalMs:sum(rows,r=>r.history?.cpuMs??0)};
}
export function results({index,items}){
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
    const model=original(k,'model'),prior=original(f,'guarded'),hist=h.run.records.find(t=>t.code===code);
    const late=original({items},'late');
    verifyInitiative(r,arm,model,hist,h.seals.find(t=>t.code===code),late);
    if(arm==='guarded'){
      assert.deepEqual(r.decisions,prior.decisions);
      assert.equal(r.hash,prior.hash);
    }
    const {defer,...assessment}=r.events[0].admission;
    a.assessment??=assessment;
    assert.deepEqual(a.assessment,assessment);
    const details=lineage(r,prior);
    a.arms[arm]={defer,won:r.won,gain:r.won-prior.won,
      rescued:r.finished&&!prior.finished,regressed:!r.finished&&prior.finished,
      authors:details,firstCommand:divergence(r,prior),toHistory:divergence(r,hist)};
  }
  for(const a of Object.values(audit)){
    assert.equal(Object.keys(a.arms).length,arms.length);
    const {guarded,joint,independent,immediate,late}=a.arms;
    assert.equal(late.defer,false);
    assert.equal(joint.defer,independent.defer||immediate.defer);
    if(!guarded.defer)assert(!joint.defer);
    // Removing both requirements leaves every initial offer eligible.
    // The earlier veto is a separate policy, not the empty set of tests.
    a.interaction=joint.won-immediate.won-independent.won+late.won;
    a.games=Number(joint.won===a.total)-Number(immediate.won===a.total)-
      Number(independent.won===a.total)+Number(late.won===a.total);
  }
  const stats=Object.fromEntries(arms.map(arm=>[arm,Object.fromEntries(['A','B','all'].map(p=>
    [p,metrics(items.filter(t=>t.arm===arm&&(p==='all'||t.origin.population===p)),audit)]))]));
  return JSON.parse(JSON.stringify({audit,stats}));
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
