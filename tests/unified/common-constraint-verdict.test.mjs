import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,examine} from '../../scripts/unified/constraint-verdict.mjs';
import {divergence} from '../../scripts/unified/reconstruction-verdict.mjs';

const raw=read(asset),{report:t}=raw;
const row=(arm,code='FT09')=>raw.items.find(t=>t.arm===arm&&t.origin.code===code).result;
const k=row('model');
const events=arm=>row(arm).events;
const n=x=>x.complete+'/'+x.won+'/'+x.steps;

test('the twenty isolated conditions preserve the opening and the previous native experiment',()=>{
  assert.equal(raw.items.length,800);
  assert.equal(t.total,15844);
  assert(t.audit.every(x=>x.stable&&x.direct));
  assert.equal(n(t.data.model.all),'8/52/852');
  assert.equal(n(t.data.prior.all),'7/46/777');
  assert.deepEqual(Object.keys(t.differences.model),['FT09']);
  assert.equal(t.aggregate.model.all.noStart,32);
  assert.equal(t.data.model.all.maxBranches,29);
  assert.equal(digest(examine(raw)),digest(t));
});
test('generated before the return, repeated only after checks, no command inherited across episodes',()=>{
  const m=t.aggregate.model.all;
  assert.deepEqual([m.starts,m.selected,m.earned,m.rebuilt,m.supported,m.checked],[6,75,6,7,69,601]);
  assert.deepEqual(k.cost,[4,7,14,16,21,13]);
  const first=events('choice')[0].proof,normal=k.events[0].proof;
  assert.deepEqual(first.cost,normal.cost);
  assert.deepEqual(first.forecasts,normal.forecasts);
  assert.deepEqual(first.decision,normal.decision);
  assert(!first.command&&first.lack==='choice-right-withheld');
  assert.equal(events('read')[4].reference.reason,'inheritance-withheld');
  assert.equal(events('read')[4].reference.log.retrieved,1);
  assert.equal(events('cold')[4].reference.log.retrieved,0);
  assert.equal(events('model')[4].reference.fresh,false);
  assert.equal(events('model')[4].reference.rules[0].relative,true);
  const measured=t.details.model.FT09;
  assert.equal(measured.confirmed,69);
  assert.equal(measured.closed,6);
  const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records.find(t=>t.code===k.code);
  assert.equal(divergence(k,h).at,50);
  assert.equal(k.steps.filter((v,i)=>digest(v.point)!==digest(h.steps[i].point)).length,25);
});
test('non-monotone repair, coupled responses, suffix and admission costs have different failure points',()=>{
  const c=t.comparisons.FT09;
  assert.deepEqual(c.levels,[2,5,2,6]);
  assert.equal(c.interaction,1);
  for(const [arm,level,at]of [
    ['descent',3,26],['unreserved',5,63],['rebuild',2,20],['local',4,42],['absolute',1,5],
    ['cold',1,5],['reverse',1,5],['read',1,5],['scale',3,26],['symbol',0,1],['pooled',0,1]
  ])assert.deepEqual([row(arm).won,c.differences[arm].at],[level,at]);
  assert.equal(k.events[41].proof.project.basis[0].disagreements[0],14);
  assert.equal(events('unreserved')[62].proof.attempts[0].counts.reduce((s,x)=>s+x,0),13);
  assert.equal(events('unreserved')[62].proof.lack,'capacity');
});
test('the choice of an experiment matters only conditionally on how its reading is interpreted',()=>{
  const a=events('unlinked'),b=k.events;
  assert.equal(divergence(k,row('unlinked')).at,63);
  assert.deepEqual(a[62].proof.candidates,b[62].proof.candidates);
  // The chosen command has one possible effect versus three. Its
  // post-choice forecast costs three comparisons per site per effect.
  function beforePrediction(proof){
    const {cost,forecasts}=proof;
    const alternatives=forecasts.find(f=>f.change==='conditional-repair').possible.length;
    const edges=cost.spent.edges-3*alternatives*b[62].reference.positions;
    return {calls:cost.calls,branches:cost.branches,...cost.spent,edges};
  }
  assert.equal(b[62].proof.cost.spent.edges-a[62].proof.cost.spent.edges,132);
  assert.deepEqual(beforePrediction(a[62].proof),beforePrediction(b[62].proof));
  assert.deepEqual(a[62].proof.command.p,[54,40]);
  assert.deepEqual(b[62].proof.command.p,[6,16]);
  assert.equal(a[63].review.reads.find(t=>t.relation==='constraint').stop,'unexplained-change');
  assert.equal(row('first').hash,row('unlinked').hash);
  assert.equal(k.hash,row('relative').hash);
});
