import assert from 'node:assert/strict';
import {test} from 'node:test';
import {audit} from '../../scripts/unified/relational/useful-report.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const r=audit();
test('compare proof and actual outcome separately across the same observations',()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(r)),read('docs/unified/evidence/U887b-relevance.json.gz'));
  const {purpose,unfocused,none,first}=r.paired;
  assert.deepEqual(purpose.supported,{solved:409,abstain:23});
  assert.deepEqual([purpose.probes,unfocused.probes,none.probes],[47,47,0]);
  assert.deepEqual([unfocused.solved,none.solved,first.solved],[383,362,362]);
  assert.deepEqual([first.actual.error,first.actual.solved],[15,394]);
  assert.deepEqual([r.distinctTrials,r.once.purpose,r.once.unfocused],[431,408,382]);
  for(const e of [...Object.values(r.paired),...Object.values(r.later)])assert(e.cost.max<=32);
});
test('a substitute inhibits inquiry only when it really can satisfy the request',()=>{
  assert.deepEqual(['needed','alternative','alias','impossible'].map(k=>r.sub[k].queries),[12,0,8,0]);
  const p=r.records.find(t=>t.i===7&&t.label==='needed');
  assert.deepEqual(p.options,[[1,2],[2,2]]);
  assert.deepEqual(p.selection.authority,[[0,2]]);
  assert.deepEqual(p.baseline.authority,[]);
  assert.equal(p.retained,2);
});
test('preserve opposing signs of the effect of targeting on a subsequent request',()=>{
  const pairing=r.balance.find(t=>t.base==='unfocused');
  assert.deepEqual([pairing.gainSolved,pairing.loseSolved,pairing.tied],[12,16,68]);
  assert.deepEqual(['none','purpose','unfocused','double'].map(k=>r.later[k].solved),[0,24,28,40]);
  assert.deepEqual([r.after,r.lawContexts,r.credits],[2,6,8]);
  assert(Object.values(r.later).every(t=>t.probes===0));
});
