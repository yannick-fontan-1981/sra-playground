import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,reviewMobile} from '../../scripts/unified/mobile-verdict.mjs';

const {items,report}=read(asset);
const row=arm=>items.find(t=>t.arm===arm&&t.origin.code==='DIM6').result;
const full=row('model');
test('the replacement is seen before the other beneficiary can cross',()=>{
  assert.deepEqual(Object.keys(report.rows.model),['DIM6']);
  const x=reviewMobile(full);
  const candidates=x.substitutions.filter(t=>t.later);
  assert.equal(candidates.length,1);
  const [a]=candidates;
  assert.deepEqual([a.at,a.changed,a.passed,a.site],[136,140,147,25]);
  assert.deepEqual(a.from,[{role:'agent',layer:1}]);
  assert.deepEqual(a.to,[{role:'cargo',layer:1}]);
  const v=x.used.find(t=>t.at===a.passed);
  assert.equal(v.layer,0);
  assert(v.observed);
  assert.deepEqual(v.available,a.to);
  const no=row('stationary');
  assert.deepEqual(no.steps,full.steps.slice(0,a.at-1));
  assert.equal(reviewMobile(no).counters[0].site,a.site);
  const altered={events:[...full.events]};
  const turn=altered.events[142]=structuredClone(full.events[142]);
  turn.review.reads.find(t=>t.relation==='mobility').latent.push(1);
  assert.equal(reviewMobile(altered).substitutions.filter(t=>t.later).length,0);
});
test('repair requires a measured refusal. Credit cannot confirm the landing',()=>{
  const x=reviewMobile(full);
  assert.deepEqual(x.revised.map(t=>t.at),[259,289]);
  for(const key of ['fixed','neither','finalonly','repaironly']){
    const t=row(key);
    assert.equal(t.won,7);
    assert.deepEqual(t.steps,full.steps.slice(0,259));
  }
  assert.deepEqual(x.restored.map(t=>[t.at,t.prepared,t.retained]),[[260,12,13],[290,3,1]]);
  assert.equal(x.used.filter(t=>t.observed).length,42);
  assert(x.used.at(-1).terminal&&!x.used.at(-1).observed);
  assert.equal(x.terminal,8);
  assert.equal(x.confirmed,284);
  assert.equal(x.observed,286);
  const altered={events:[...full.events]};
  const step=altered.events[258]=structuredClone(full.events[258]);
  step.review.reads.find(t=>t.relation==='mobility').site++;
  assert.throws(()=>reviewMobile(altered),assert.AssertionError);
});
test('a comparison with no distinct offers cannot account for the extra credits',()=>{
  const x=reviewMobile(full);
  assert.equal(x.multiple,0);
  assert.equal(x.rests+x.created.length,294);
  for(const name of ['direct','simple','permuted'])assert.deepEqual(row(name).steps,full.steps);
  assert.deepEqual(report.interaction,[{code:'DIM6',levels:[7,7,7,8],steps:[259,259,259,294],interaction:1,joint:1}]);
  assert.deepEqual(Object.keys(report.differences.model),['DIM6']);
});
