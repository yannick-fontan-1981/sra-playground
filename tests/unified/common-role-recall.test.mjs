import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspect,compute,asset} from '../../scripts/unified/role-recall-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const batch=read(asset);
const get=(code,arm='model')=>batch.items.find(t=>t.arm===arm&&t.origin.code===code).result;
test('F6 isolated K receipts require the exact prior opportunities, costs and native decisions',()=>{
  assert.deepEqual(compute(batch),batch.report);
  assert(batch.report.audit.every(t=>t.stable&&t.direct&&t.flat&&t.withheld));
  assert.equal(batch.items.length,560);
});
test('the joint role constraint opens the same question without proving the goal',()=>{
  const z=batch.report.byCode.CAVA;
  assert.deepEqual(z.interaction.levels,{values:[2,2,2,2],interaction:0});
  assert.deepEqual(z.interaction.steps,{values:[19,19,19,38],interaction:19});
  assert.deepEqual(z.charged,[{at:20,samePrecedingImage:true,sameQuestion:true,sameTotalCost:false}]);
  const k=get('CAVA'),e=k.events[19];
  assert.deepEqual(e.proof.roles.admitted,['bearer','receiver']);
  assert.deepEqual(e.applied.actual,{d:6,p:[34,21]});
  assert.equal(k.events.at(-1).proof.lack,'capacity');
  assert.throws(()=>inspect(k,'withheld'));
  const r=structuredClone(k);
  r.events.find(t=>t.review?.induction?.measured==='receiver').review.induction.measured='none';
  assert.throws(()=>inspect(r,'model'));
});
test('a measured transfer and the orientation cue are independently verifiable',()=>{
  const m=get('SB26'),s=get('SB26','silent');
  assert.equal(m.won,8);
  assert.equal(s.won,8);
  assert.equal(m.events[107].review.reads[0].revision,'no-end-measured');
  assert.equal(m.events[109].review.reads[0].physical,'exchange');
  assert.equal(m.steps.length-s.steps.length,1);
  assert.equal(get('SB26','early').won,7);
  assert.equal(batch.report.byCode.SB26.differences.silent.command,108);
});
