import test from 'node:test';
import assert from 'node:assert/strict';
import {memberships,instrument,answer} from '../../src/gsa/factors/common-probe.mjs';
import {paired} from '../../scripts/unified/operator-survey.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('A discriminating membership survives a distant change, while the shared remainder is challenged',()=>{
  const rows=[{held:true,sites:[1,7]},{held:true,sites:[2,7]},{held:true,sites:[3,7]}];
  const {measure,rows:encoded}=memberships(rows,['sites']);
  const q=instrument(encoded);
  assert.equal(q.different.length,3);
  const exact=answer(q,measure({held:true,sites:[7,2]}));
  assert(exact.complete);assert.deepEqual(exact.indices,[1]);
  const observation=measure({held:true,sites:[8,2]});
  const partial=answer(q,observation);
  assert.equal(partial.status,'narrowed');assert.deepEqual(partial.indices,[1]);
  assert(!partial.complete);assert.deepEqual(partial.invalid,['sites']);
  assert.equal(answer(q,observation,{strict:true}).status,'premise');
  assert.equal(answer(q,measure({sites:[1,7]}),{required:['held']}).status,'missing');
  assert.equal(answer(q,measure({sites:[1,2,7]})).status,'outside');
  assert.equal(answer(q,measure({sites:[1,1]})).status,'missing');
});
test('The local reader refuses malformed or oversized data rather than guessing an absence',()=>{
  assert.equal(memberships([{v:[1,1]}],['v']),undefined);
  assert.equal(memberships([{v:[1]},{v:null}],['v']),undefined);
  assert.equal(memberships([{v:[1]},{v:[2]}],['v'],{fields:2}),undefined);
  assert.equal(memberships([{v:[1],'["v",1]':true},{v:[2]}],['v']),undefined);
  const q=memberships([{v:[]},{v:[1]}],['v']);
  assert.equal(answer(instrument(q.rows),q.measure({v:[]})).status,'narrowed');
});
test('Changing the selected predictions is not an improvement on common predictions',()=>{
  const a={i:0,all:true,correct:true},b={i:1,all:false,correct:false};
  assert.throws(()=>paired([a,b],[b,a]));
  const result=paired([a,b],[{...a,all:false},{...b,all:true,correct:true}]);
  assert.equal(result.leftCorrect,1);
  assert.equal(result.rightCorrect,1);
  assert.equal(result.both,0);assert.equal(result.improved,0);
});

test('A local fact and a contradictory remainder are recorded together, with the same budgets',()=>{
  const base=read('docs/unified/evidence/U608a-local.json.gz');
  const local=read('docs/unified/evidence/U609a-local.json.gz');
  assert.equal(local.separate,true);
  assert.deepEqual(local.records.map(t=>t.trace),base.records.map(t=>t.trace));
  const total=k=>local.records.reduce((s,t)=>s+t.pair[k],0);
  assert.equal(total('both'),base.summary.unanimous);
  assert.equal(total('harmed')+total('improved'),0);
  assert.equal(total('rightCorrect'),2);
  assert.equal(total('leftOnly'),0);
  assert.equal(local.summary.correct,base.summary.correct+total('rightCorrect'));
  const frame=local.records.find(t=>t.code==='SS06').data.frames.find(t=>t.i===4);
  assert(!frame.matched);assert(frame.conflicts>0);
  assert.equal(frame.prior,4);assert.equal(frame.left,1);
  assert.equal(frame.result,'narrowed');
});
