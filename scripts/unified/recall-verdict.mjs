import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {check,save,read,digest,sum} from './harness.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {experiments,settings} from './recall-rescue.mjs';
import {file as control,validate as cold} from './rescue-verdict.mjs';
import {file as intervention} from './handover-verdict.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {createAssociations} from '../../src/gsa/knowledge/common/role-evidence.mjs';

export const file='docs/unified/evidence/U732b-recall.json.gz';
const source='6bd782592a28b5e5436df53aed81397162924582',arms=Object.keys(experiments);
const tally=xs=>Object.fromEntries([...Map.groupBy(xs,t=>t)].map(([k,v])=>[k,v.length]).sort());
const r3=n=>Math.round(n*1000)/1000;
function time(values){
  const a=values.slice().sort((x,y)=>x-y);
  return {p50:r3(a[Math.ceil(a.length/2)-1]),p95:r3(a[Math.ceil(a.length*.95)-1]),
    max:r3(a.at(-1)),sum:r3(sum(a))};
}
function metrics(list){
  const rows=list.map(t=>t.result);
  const triggers=rows.filter(t=>t.hand&&t.modelSteps);
  const events=rows.flatMap(t=>t.events);
  const reads=events.flatMap(t=>t.association?[t.association]:[]);
  const bills=reads.flatMap(t=>t.bill?[t.bill]:[]);
  return {
    games:rows.length,levels:sum(rows,r=>r.levels),full:rows.filter(r=>r.finished).length,won:sum(rows,r=>r.won),
    started:rows.filter(r=>r.modelSteps).length,own:sum(rows,r=>r.modelSteps),borrowed:sum(rows,r=>r.delegated),
    ownCredits:sum(rows,r=>r.modelCredits),borrowedCredits:sum(rows,r=>r.delegatedCredits),
    executed:sum(rows,r=>r.steps.length),undo:sum(rows,r=>r.steps.filter(s=>s.action==='undo').length),
    reset:sum(rows,r=>r.steps.filter(s=>s.action==='reset').length),
    release:triggers.length,saved:sum(triggers,r=>r.retention.held.length),
    used:sum(triggers,r=>r.history.notes[0].spatial.landmarks.length),
    opportunities:tally(reads.map(t=>t.status)),patterns:sum(rows,r=>r.retention.claims.length),
    repeated:sum(rows,r=>r.retention.claims.filter(c=>c.status==='assumed'&&c.episodes.length>=settings.minimum).length),
    extra:{branches:sum(bills,x=>x.branches),tests:sum(bills,x=>x.tests),edges:sum(bills,x=>x.edges)},
    width:Math.max(...events.map(e=>e.branches+(e.association?.bill?.branches??0))),
    cpuMs:r3(sum(list,t=>t.cpuUs)/1000),peakKiB:Math.max(...list.map(t=>t.peakKiB)),
    liveMs:time(rows.map(t=>t.elapsedMs)),modelMs:time(rows.map(t=>t.wall)),
    totalMs:time(list.map(t=>t.elapsedMs))};
}
export function validate({items,index}){
  const b=read(control);cold(b);
  const d=read(intervention);
  const intact=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const model=read('docs/unified/evidence/U729b-reconstructed.json.gz').items.filter(x=>x.arm==='model');
  const wanted=digest(settings);
  assert.equal(index.source,source);assert.equal(index.policy,wanted);
  assert.deepEqual(index.arms,arms);
  for(const part of [items,index.plan,index.receipts])assert.equal(part.length,registry.length*arms.length);
  const seen=new Map(registry.map(x=>[x.code,{}]));
  for(const [i,{arm,origin,result:r,source:id,policy,seal,node}] of items.entries()){
    assert(arms.includes(arm));assert.equal(policy,wanted);assert.equal(id,source);assert.equal(node,index.node);
    const {code}=origin;
    assert.deepEqual(origin,openCode(code));assert.deepEqual(index.plan[i],{arm,code});
    assert.equal(r.code,code);assert.equal(seal,digest(r));assert.equal(seal,index.receipts[i]);
    const pair=seen.get(code);assert(!pair[arm]);pair[arm]=r;
    check(r);
    const k=model.find(t=>t.origin.code===code).result;
    const f=b.items.find(t=>t.origin.code===code).result;
    assert.equal(r.modelSteps,k.steps.length);assert.equal(r.modelCredits,k.won);
    assert.equal(r.proof.hash,r.hash);assert.equal(r.proof.count,r.steps.length);
    assert.equal(r.steps.length,r.modelSteps+r.delegated);
    assert.equal(r.won,r.modelCredits+r.delegatedCredits);
    assert.equal(r.linkage,f.linkage);assert.deepEqual(r.hand,f.hand);
    if(!experiments[arm]||!r.hand||!r.modelSteps)assert.equal(r.hash,f.hash);
    if(!r.modelSteps){
      assert.equal(r.history.decisions,f.history.decisions);
      assert.equal(r.history.questions,f.history.questions);
    }
    const memory=createAssociations();
    for(const [j,event] of r.events.entries()){
      const a=event.association,earlier=k.events[j];
      if(j<k.events.length)assert.equal(event.before,digest(earlier.proof));
      assert.equal(!!a,!!earlier?.review?.credit);
      if(a){
        const c=earlier.review.cost;
        if(a.bill){
          assert(a.bill.branches+c.branches<=32);
          for(const key of ['edges','tests'])assert(a.bill[key]<=c.left[key]);
        }
        memory.learn(a,earlier.proof.scope);
      }
    }
    assert.deepEqual(r.retention.claims,memory.claims());
    if(r.hand)assert.deepEqual(r.retention.held,memory.exportFacts(settings.minimum));
    if(r.modelSteps&&r.hand){
      assert.equal(r.history.input,digest(r.retention.held));
      assert.equal(r.history.allow,experiments[arm]);
      assert.equal(r.history.notes.length,r.delegated);
      assert.equal(r.history.memoryDigest,f.history.memoryDigest);
      const first=r.history.notes[0];
      // This series records the balance at handover, not a separate
      // balance echo from the worker. Recompute every charged gesture.
      const used=r.hand.remaining.map(()=>0);
      for(const [j,note] of r.history.notes.entries()){
        const s=r.steps[j+r.modelSteps],p=note.request;
        assert.equal(s.action,p.type==='action'?p.actionId:p.type);
        assert.deepEqual(s.point,p.data);
        const index=s.level-r.hand.won-1;
        assert(++used[index]<=r.hand.remaining[index]);
      }
      assert.equal(first.revision,1);
      assert.deepEqual(first.spatial.landmarks,experiments[arm]?r.retention.held.map(t=>digest(t.pattern)):[]);
      assert.deepEqual(first.spatial.laws,[]);
    }
  }
  const pairs=[];
  for(const [code,{read:r,withhold:w}]of seen){
    assert(r&&w);assert.deepEqual(r.retention,w.retention);
    assert.deepEqual(r.steps.slice(0,r.modelSteps),w.steps.slice(0,w.modelSteps));
    assert.deepEqual(r.events.slice(0,r.modelSteps),w.events.slice(0,w.modelSteps));
    const z=intact.find(t=>t.code===code);
    const diff=divergence(r,w),toReference=divergence(r,z);
    const test=d.results.find(t=>t.code===code);
    const t={code,extra:r.won-w.won,toH:r.won-z.won,deltaSteps:r.steps.length-z.steps.length,
      sameReference:!toReference,first:diff?.at??null,added:r.steps.length-w.steps.length};
    if(diff){
      assert(r.modelSteps&&r.hand&&r.history.input===w.history.input);
      assert(diff.at>r.modelSteps);
      t.sameOpening=diff.prior;t.actions=[w.steps[diff.at-1].point,r.steps[diff.at-1].point];
      t.matchesEarlierIsolatedIntervention=r.hash===test?.matrix.onlylandmarks.hash;
    }
    pairs.push(t);
  }
  const stats=Object.fromEntries(arms.map(arm=>[arm,Object.fromEntries(['A','B','all'].map(p=>
    [p,metrics(items.filter(x=>x.arm===arm&&(p==='all'||x.origin.population===p)))]))]));
  return {pairs,stats};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output=file,root]=process.argv.slice(2);
  if(root)assert(!existsSync(output));
  const t=root?frozenBatch(root,arms):read(output);
  const result=validate(t);
  if(root)save(output,{...t,result});
  assert.deepEqual(read(output).result,result);
  for(const [arm,group]of Object.entries(result.stats))for(const [p,r]of Object.entries(group))
    console.log(arm,p,r.full,r.won,r.executed,r.own,r.borrowed,r.width);
  console.log('changes',JSON.stringify(result.pairs.filter(t=>t.first||t.toH)));
}
