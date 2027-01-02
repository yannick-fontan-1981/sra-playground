import {test} from 'node:test';
import assert from 'node:assert/strict';
import {versioned} from '../../scripts/unified/relational/anticipation-log.mjs';
import {timing,summarize} from '../../scripts/unified/relational/contract-timing.mjs';
test('timing is a replay and preserves commands, not an additional experiment',()=>{
  const {record,performance:{stages,summary}}=versioned(timing);
  assert.equal(record.passes,12);
  assert.equal(record.commands.length,3);
  assert.deepEqual(summarize(stages),summary);
  assert.equal(stages.length,3);
  for(const runs of stages){
    assert.equal(runs.length,12);
    assert.equal(new Set(runs.map(t=>t.order.join(','))).size,6);
    for(const x of runs)for(const k of record.arms){
      assert.equal(x.pairs[k].receipts.length,x.pairs[k].invoices.length);
      assert(x.pairs[k].cost>0);
    }
  }
  for(const k of record.arms){
    assert.equal(summary.records[k].profile[0].calls,320);
    assert.equal(summary.records[k].profile[1].calls,320);
  }
});
