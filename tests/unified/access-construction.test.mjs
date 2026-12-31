import test from 'node:test';
import assert from 'node:assert/strict';
import {read,sum} from '../../scripts/unified/harness.mjs';
import {commonPlaces} from '../../scripts/unified/access-baseline.mjs';
const batches=['C7b','C7c','C7d'].map(k=>read('docs/unified/evidence/'+k+'-access.json.gz'));
const groups=Object.fromEntries(batches.flatMap(b=>b.arms.map(a=>[a.key,a])));
const {build,before,local,relay,omit,separate,noReview,noExchange,noRecovery,noOrder,noTopology,noTest}=groups;
const hashes=g=>g.rows.map(t=>t.hash);
test('Equal authorized openings, intact accounts and replay receipts for every native comparison',()=>{
  assert.equal(sum(Object.values(groups),g=>g.steps),22320);
  for(const a of Object.values(groups)){
    assert.deepEqual(a.rows.map(t=>t.code),commonPlaces);
    assert.deepEqual(a.rows.map(t=>t.opening),before.rows.map(t=>t.opening));
    assert.deepEqual(a.lost,[]);
    for(const r of a.rows){
      assert.equal(r.replay,r.decisions.length);
      assert.equal(r.replay,sum(r.cost));
      assert(r.maxBranches<=32);
      assert(r.profile.spent.edges<=300000*r.cost.length);
      assert(r.profile.spent.search<=60000*r.cost.length);
    }
  }
});

test('The new proposal continues where both pilot readers had stopped, independently of the relay',()=>{
  assert.equal(build.won,before.won+1);assert.equal(relay.won,omit.won+1);
  assert.deepEqual(hashes(relay),hashes(separate));
  assert.deepEqual(hashes(build),hashes(local));
  assert.deepEqual(build.rows.map(t=>t.observations),local.rows.map(t=>t.observations));
  const [x]=batches[0].pairs[0].changes;
  assert.equal(x.delta,1);assert.equal(x.control,undefined);
  assert.equal(x.step,43);assert.equal(x.treatment.step,2);
  const episode=build.rows.find(t=>t.code===x.code);
  const plan=episode.projects.find(t=>t.phases.outline);
  assert.deepEqual(plan.phases.work,{expanded:90,edges:329});
  assert.equal(plan.trace.length,plan.expectedCount);
  assert(plan.trace.slice(0,-1).every(t=>t.explained&&t.continued));
  assert(plan.trace.at(-1).credit);
  const passage=episode.passages.find(t=>t.request.departure==='closure');
  assert.deepEqual(passage.priorPosition,passage.request.via);
  assert.deepEqual(passage.nextReading,passage.request.beyond);
  assert.equal(passage.receipt.open,false);
});

test('The renewal of a premise improves effort here, not success',()=>{
  for(const arm of [noTopology,noTest])assert.deepEqual(hashes(arm),hashes(before));
  for(const arm of [noExchange,noOrder]){
    assert.equal(arm.won,before.won);
    assert.deepEqual(arm.rows.map(r=>r.won),before.rows.map(r=>r.won));
  }
  for(const arm of [noReview,noRecovery]){
    assert.deepEqual(hashes(arm),hashes(build));
    for(const [field,extra]of [['search',4],['edges',10]])
      assert.equal(sum(arm.rows,t=>t.profile.spent[field])-sum(build.rows,t=>t.profile.spent[field]),extra);
  }
});
