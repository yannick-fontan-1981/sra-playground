import assert from 'node:assert/strict';
import test from 'node:test';
import {results,asset,observations} from '../../scripts/unified/service-order-verdict.mjs';
import {policies} from '../../scripts/unified/service-order-projects.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

test('the opportunity is activated by prior work, unlike fixed or geometry-specific ordering',()=>{
  const b=read(asset),r=results(b);
  assert.equal(digest(r),digest(b.report));
  assert(!Object.keys(b.linkage).some(t=>/\/(substances|learner|coexistence|coupled-operations)\.mjs$/.test(t)));
  const earlier=new Map(b.items.filter(e=>e.arm==='prior').map(t=>[t.result.code,t.result]));
  assert.equal(earlier.size,40);
  assert.equal(b.items.length,560);
  for(const {result:q}of b.items){
    const k=earlier.get(q.code);
    assert.equal(q.won,k.won);
    assert.equal(q.hash,k.hash);
    assert.deepEqual(q.steps,k.steps);
  }
  assert.equal(r.usage.plain.fallback,7);
  assert.equal(r.usage.model.priorities,5);
  const select=arm=>b.items.find(t=>t.arm===arm&&t.result.code==='SS02').result;
  const reference=select('prior');
  for(const arm of Object.keys(policies)){
    const q=select(arm);
    assert(q.finished&&q.steps.length===502&&q.won===8);
    assert.deepEqual(reference.hash,q.hash);
  }
  const rows=a=>r.trials[a].SS02;
  const first=a=>rows(a).find(t=>t.priority);
  const record=a=>rows(a).find(t=>t.study?.conclusion?.learned);
  assert.equal(record('model').at,98);
  assert(record('model').temporary.length);
  assert.equal(record('model').study.conclusion.occupancy,'including-actor');
  assert.equal(first('model').at,99);
  assert.equal(first('model').from,98);
  assert.equal(first('cargo').at,185);
  assert.equal(first('early').at,52);
  assert.equal(first('fixed').at,52);
  assert.equal(first('plain').at,52);
  for(const a of ['forget','surface','passage','cache','observe'])assert.equal(first(a),undefined);
  for(const a of ['permuted','direct','flat']){
    assert.deepEqual(rows(a).map(t=>t.study),rows('model').map(t=>t.study));
  }
  // A preference cannot refer to a newly inferred receipt on this very opening.
  const sample=select('model');
  assert.throws(()=>observations({events:sample.events.slice(98)},policies.model.surface));
});
