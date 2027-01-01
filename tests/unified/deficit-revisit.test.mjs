import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {original} from '../../scripts/unified/correspondence-revisit.mjs';
import {asset,judge,examine,policies} from '../../scripts/unified/deficit-revisit.mjs';

test('evidence, receipts, negative controls and paired interactions survive detached replay',()=>{
  const pack=read(asset);
  assert.equal(pack.source,'ecaeec25238c5b481cd923c987c076217526f354');
  const {arms,interaction:joint}=pack.summary;
  assert.deepEqual(judge(original(),pack),pack.summary);
  assert.equal(joint.exclusive,15);assert.equal(joint.net,0);
  assert.equal(joint.cells.filter(t=>t.interaction===-1).length,15);
  assert.equal(arms.model.pairs,160);
  assert.equal(arms.timing.gains,20);
  assert.equal(arms.first.gains,7);
  assert.equal(arms.model.rivalSteps,0);
  for(const {results:t}of pack.rows){
    for(const a of ['simple','direct','permuted','rebuild'])
      assert.deepEqual(t.model.actions,t[a].actions);
    assert.deepEqual(t.passive.actions,t.timing.actions);
  }
  const example=pack.rows.find(t=>t.i===17&&t.control==='lag'&&t.view==='horizontal');
  const altered=structuredClone(example.results.model);
  assert(altered.credit&&!example.results.passive.credit);
  altered.detail[0].installed=true;
  assert.throws(()=>examine(altered,policies.model.terms));
});