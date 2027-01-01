import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,trace} from '../../scripts/unified/deficit-verdict.mjs';
import {policies} from '../../scripts/unified/deficit-study.mjs';
const data=read(asset);
const pick=a=>data.items.find(t=>t.arm===a&&t.origin.code==='TR87').result;

test('the development panel retains every ordinary K10 action on the model arm',()=>{
  const {report:r}=data;
  assert.equal(r.total,43969);assert.equal(data.items.length,480);
  assert.equal(r.data.model.all.won,109);assert.equal(r.data.model.all.complete,15);
  assert.equal(r.activity.model.expanded,0);assert.equal(r.activity.model.quiet,0);
  assert.deepEqual(r.differences.model,{});
  for(const {result,arm}of data.items)if(arm==='model'){
    const other=data.items.find(x=>x.arm==='prior'&&x.origin.code===result.code);
    assert.equal(result.hash,other.result.hash);
    assert.deepEqual(result.steps,other.result.steps);
  }
});
test('under the memory withdrawal the model builds a question before acting and cannot certify the goal',()=>{
  const r=pick('memory'),at=r.events[96],settings=policies.memory;
  const clocks=trace(at,settings);
  assert.equal(clocks.hypothesized,1);assert.equal(clocks.selected,1);
  assert.equal(r.events.at(-1).proof.lack,'no-reachable-change');
  assert.equal(r.events.at(-1).proof.remaining,2);
  assert.equal(r.steps.length,129);assert.equal(r.won,4);
  const test=structuredClone(at);
  const h=test.proof.attempts.find(t=>t.terms?.conjecture).terms;
  h.conjecture.question.sites.push(999);
  assert.throws(()=>trace(test,settings));
});
test('the separate image reader verifies the same full trajectory, including all credit transitions',()=>{
  const checks=read('docs/unified/evidence/U822b-readings.json.gz');
  for(const [arm,current]of Object.entries(checks)){
    const r=pick(arm),t=current.TR87;
    assert.equal(r.hash,t.hash);assert.equal(t.stat.steps,r.steps.length);
    assert.equal(t.stat.derived,r.won);
    assert.equal(t.stat.incompatible,0);
    assert(t.proofs.every(p=>p.valid));
  }
  assert.equal(digest(checks.prior),digest(checks.model));
});