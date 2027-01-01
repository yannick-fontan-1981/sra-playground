// Dry runs use only the three previously published development fixtures.
import assert from 'node:assert/strict';
import test from 'node:test';
import {opening,alternative,reunion} from '../../scripts/unified/continuity-examples.mjs';
import {run,verify} from '../../scripts/unified/continuity-transfer-trials.mjs';
import {reserve,external} from '../../scripts/unified/continuity-transfer-draw.mjs';
import {arms} from '../../scripts/unified/continuity-transfer-schedule.mjs';
import {truth,compatible} from '../../scripts/unified/continuity-contrasts.mjs';

test('neither additional rule is a stored singleton or conjunction of two literals',()=>{
  const old=compatible([]).signatures;
  const truthTables=external.map(truth);
  assert.equal(new Set(truthTables).size,2);
  for(const sig of truthTables)assert(!old.includes(sig));
});
test('the joint context is absent in every acquisition batch, regardless of appearance',()=>{
  const batch=[0,1,2,3].flatMap(context=>[0,1].map(noise=>({context,noise})));
  const train=reserve({X:[batch],Z:[batch,batch.slice().reverse()]});
  for(const x of Object.values(train).flat()){
    assert.equal(x.length,6);
    assert(!x.some(t=>t.context===3));
  }
  assert.equal(batch.length,8);
});
test('fresh workers, refusal, snapshots and paired pre-decision charges on exposed examples',async()=>{
  const row=(view,law)=>({law,views:[view]});
  const paired=view=>({...view,signals:[...view.signals,{...view.signals[0],pin:10}]});
  const bases=[opening,alternative,reunion].map(paired).map(view=>({
    laws:{usual:'overlap',inverted:'recharge',outside:'opposition'},
    views:[view,{...view,moves:view.moves.slice().reverse()}]}));
  const bundle={id:0,train:{X:[[row(opening,'steady')]],Y:[[row(alternative,'overlap')]],
    Z:[[row(reunion,'recharge')]]},bases};
  const data=JSON.parse(JSON.stringify(await run(bundle,0)));
  const controls=verify(bundle,data);
  assert.equal(Object.keys(controls).length,Object.keys(arms).length);
  assert.deepEqual(controls.restored.episodes.map(t=>t.actions),controls.M2.episodes.map(t=>t.actions));
  assert(controls.noBinding.episodes.every(t=>t.report.stop==='missing-roles'));
  const p=controls.defer.episodes[2].report.proposals[0];
  p.charge.tests+=1;
  assert.throws(()=>verify(bundle,data),assert.AssertionError);
  p.charge.tests-=1;
  controls.defer.episodes[0].returns='wrong answer';
  assert.throws(()=>verify(bundle,data),assert.AssertionError);
});
