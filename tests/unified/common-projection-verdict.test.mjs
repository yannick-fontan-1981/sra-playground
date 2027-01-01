import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,results,contrast} from '../../scripts/unified/projection-verdict.mjs';

const archive=read(asset),{report:r}=archive;
const run=(arm,code='FT09')=>archive.items.find(t=>t.arm===arm&&t.origin.code===code).result;
const pick=(name,n)=>run(name).events[n-1];
const observation=t=>t.review.reads.find(s=>s.relation==='constraint');
const option=t=>t.proof.forecasts.find(s=>s.change==='conditional-repair');
const scores=arm=>{
  const t=r.data[arm].all;
  return [t.complete,t.won,t.steps];
};

test('same openings, controls, costs and detached replay precede any interpretation',()=>{
  assert.equal(archive.items.length,560);
  assert.equal(r.total,10524);
  assert.equal(digest(results(archive)),digest(r));
  assert(r.audit.every(t=>t.stable&&t.direct));
  assert.deepEqual(r.differences.model,{});
  for(const arm of ['model','prior','permuted','direct','silent','ranked'])
    assert.deepEqual(scores(arm),[8,52,852]);
  assert.equal(r.data.model.all.spent.edges-r.data.prior.all.spent.edges,179);
  assert.deepEqual(Object.keys(r.contrasts),['FT09']);
});
test('a lone effect cannot identify its scope, despite a complete measurement',()=>{
  const a=pick('first',63),b=pick('drop',63);
  assert.deepEqual(a.proof,b.proof);
  assert.deepEqual(a.applied,b.applied);
  assert.deepEqual(a.review.cost,b.review.cost);
  assert.equal(a.review.cost.spent.edges,28027);
  assert.deepEqual(a.proof.command.p,[54,40]);
  assert.equal(option(a).possible.length,1);
  assert.deepEqual(option(a).possible[0].compatible,['both','contact']);
  assert.deepEqual(observation(a).changed,[20]);
  assert.deepEqual(observation(a).extent,['both','contact']);
  assert.deepEqual(observation(b).extent,['contact']);
  assert.deepEqual(pick('first',64).proof.command.p,[6,8]);
  assert.deepEqual(pick('drop',64).proof.command.p,[46,40]);
  assert.equal(observation(pick('drop',64)).stop,'unexplained-change');
  assert.deepEqual(observation(pick('first',64)).extent,['both','contact']);
  const later=pick('first',65);
  assert.deepEqual(later.proof.command.p,[6,16]);
  assert.deepEqual(observation(later).changed,[0,1]);
  assert.deepEqual(observation(later).extent,['both']);
  const altered=structuredClone(run('drop'));
  altered.events[62].review.cost.spent.edges++;
  assert.throws(()=>contrast(run('first'),altered));
});
test('either an informative first move or a correct update suffices here',()=>{
  const t=r.contrasts.FT09;
  assert.deepEqual(t.levels,[5,6,6,6]);
  assert.equal(t.interaction,-1);
  assert.equal(t.model.command,null);
  assert.equal(option(pick('model',63)).possible.length,3);
  assert.equal(run('model').hash,run('ranked').hash);
  for(const [keep,discard]of [['first','drop'],['unlinked','neutral'],['silentfirst','silentdrop']]){
    assert.deepEqual(scores(keep),[6,41,682]);
    assert.deepEqual(scores(discard),[5,40,671]);
    assert.deepEqual(t[keep],{revision:63,command:64,change:1,steps:11});
    assert.equal(run(keep).hash,run('first').hash);
    assert.equal(run(discard).hash,run('early').hash);
  }
  assert.equal(r.differences.first.CAVA.delta,-5);
  assert.equal(r.differences.first.ZIPP.delta,-6);
});

import {audit,assess} from '../../scripts/unified/projection-audit.mjs';
test('the first sensor forecast and the chosen project can disagree on the same action',()=>{
  const {rows,seen}=audit(archive);
  assert.equal(rows.length,14);
  const a=seen.get('first/FT09');
  assert.equal(a.length,75);
  const t=a[25];
  assert.equal(t.verdict,'alternative');
  assert.equal(t.read.status,'confirmed');
  assert(t.carry&&!a[26].reused);
  assert.deepEqual([t.selected.order,t.selected.left,t.read.order,t.read.pending],[-1,10,[1],11]);
  assert.deepEqual(pick('first',26).proof.project.steps[1].p,[30,16]);
  assert.deepEqual(pick('first',27).proof.command.p,[22,16]);
  assert.equal(seen.get('model/FT09')[25].verdict,'matched');
  assert.equal(seen.get('drop/FT09')[63].verdict,'unexplained');
  const y=structuredClone(pick('first',26));
  y.applied.forecasts[0].possible[0].left--;
  assert.throws(()=>assess(y));
});
