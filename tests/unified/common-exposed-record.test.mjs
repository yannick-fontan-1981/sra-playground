import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {archive,validate} from '../../scripts/unified/exposed-verdict.mjs';

test('pre-extension costs, attainable scores and paired agreements are checkable',()=>{
  const t=read(archive);
  const v=validate(t.runs,{replay:false});
  assert.deepEqual(v,t.verdict);
  assert.deepEqual([v.episodes,v.steps,v.bound],[9504,72764,1149]);
  const {first,model,direct}=v.summary;
  assert.equal(model.exchange.won,536);
  assert.equal(model.exchange.silent,624);
  assert.deepEqual([first.exchange.won,first.exchange.gains,first.exchange.losses],[720,248,64]);
  assert.equal(direct.exchange.changed,0);
  for(const u of Object.values(v.summary)){
    assert.equal(u.exchange.completeBase,5);
    assert.equal(u.exchange.reasons.capacity,384);
    assert.equal(u.stock.grounded,0);
    assert.equal(u.contact.bases,3);
  }
});
