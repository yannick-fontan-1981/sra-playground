import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,policies,judge} from '../../scripts/unified/response-revisit.mjs';
import {original,checked} from '../../scripts/unified/correspondence-revisit.mjs';
const data=original(),pack=read(asset);

test('the delay experiment repeats the previous controls exactly and rejects changed trials',()=>{
  assert.equal(pack.source,'60c27b6c234cb8c56acb46858c696acc4a3523c0');
  const actual=judge(data,pack);
  assert.deepEqual(actual,pack.summary);
  assert.equal(pack.rows.length,392);
  const brief={...pack,rows:[...pack.rows]};
  brief.rows[0]=structuredClone(pack.rows[0]);
  brief.rows[0].results.local.trace='other';
  assert.throws(()=>checked(data,brief,policies,{local:'local'}));
});
test('forecasting and acting on a possible delay have different effects',()=>{
  const {arms,reads,budget}=pack.summary;
  assert.equal(arms.contrast.pairs,140);
  assert.equal(arms.local.gains,7);
  assert.equal(arms.repeat.gains,2);
  assert.equal(arms.repeat.losses,0);
  assert.equal(arms.direct.switches.length,0);
  assert.equal(arms.pooled.switches.length,0);
  assert.equal(arms.watchDelay.pairs,arms.repeat.pairs);
  assert(reads.contrast.estimates>reads.pooled.estimates);
  assert(reads.contrast.samples>reads.contrast.estimates);
  assert.equal(budget.length,20);
  for(const t of budget)for(const [reason,n,m]of t.limits){
    assert.equal(reason,'measurement-limit');
    assert(n===4||m===12);
  }
  for(const {results:r}of pack.rows){
    assert.deepEqual(r.contrast.actions,r.direct.actions);
    assert.deepEqual(r.watchDelay.actions,r.repeat.actions);
  }
});