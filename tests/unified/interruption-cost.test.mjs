import assert from 'node:assert/strict';
import {test} from 'node:test';
import {archive,validate} from '../../scripts/unified/continuation-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const trial=read(archive);
test('only the exchange rule is necessary and sufficient within the tested deletion lattice',()=>{
  const r=validate(trial);
  assert.deepEqual(r,trial.summary);
  assert.equal(r.rows.length,44);
  assert.deepEqual([r.steps,r.reset,r.undo,r.unique],[10666,5,0,9]);
  assert.deepEqual(r.sameContact,['confirmed','laws']);
  for(const p of ['slowKeep','slowClear']){
    assert.deepEqual(r.conditions[p].minima,[2]);
    assert.deepEqual(r.conditions[p].earned,[1,1,8,8,1,1,8,8]);
  }
  assert.deepEqual(r.conditions.geometry0.earned,[1,1,7,7,1,1,7,7]);
  assert.deepEqual(r.conditions.geometry1.earned,Array(8).fill(1));
  assert.deepEqual(r.scores2,[1,7,1,8]);
  assert.equal(r.interaction,1);
});
test('early credit, later observation and final completion are different effects',()=>{
  const d=trial.data;
  const {control,treatment}=d;
  assert.equal(control.cut.before.filter(t=>t.permute).length,1);
  assert.equal(d.slowKeep2.decisions[55].inspection.localRules[0].permute,true);
  assert.equal(treatment.cut.before[0].area,2);
  assert.deepEqual(control.cost.slice(0,2),[55,56]);
  assert.deepEqual(d.base.cost.slice(0,2),[43,68]);
  assert.deepEqual(d.blank.steps.slice(0,346),d.base.steps.slice(0,346));
  assert.deepEqual([d.blank.steps[346].action,d.base.steps[346].action],[2,4]);
  assert.deepEqual(treatment.steps.slice(0,46),d.noAdvice.steps.slice(0,46));
  assert.equal(d.noAdvice.won,1);
  assert.equal(d.slowClear7.won,8);
  assert.equal(d.slowClear7.steps.length,427);
  assert.deepEqual(d.geometry02.steps,d.blank.steps);
  assert.deepEqual(d.base.proof.reached.slice(1),control.proof.reached.slice(1));
});
