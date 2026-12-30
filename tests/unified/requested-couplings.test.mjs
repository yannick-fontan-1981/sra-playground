import assert from 'node:assert/strict';
import test from 'node:test';
import {diagnose} from '../../scripts/unified/requested-couplings.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {denialGain} from '../../scripts/unified/archetype-progress.mjs';

const receipt=()=>read('docs/unified/evidence/U612h-public.json.gz');
test('Staffing an open question can recover a missing proposer without competing on covered turns',()=>{
  const {withheld,full,competition,result}=receipt();
  assert.deepEqual(diagnose(withheld,full,competition),result);
  assert.equal(result.total,23308);
  assert.equal(result.improvement,22);
  assert.equal(result.impact,0);
  assert.equal(result.separate,0);
  assert.equal(result.interaction,-22);
  assert.equal(full.comparisons[0].different,0);
  const [conditional,control,always]=competition.summaries;
  assert.equal(conditional.totals.used,0);
  assert.equal(conditional.totals.contributed,44);
  assert.equal(conditional.won,80);
  assert.equal(control.won,80);
  assert.equal(always.won,80);
  assert.equal(always.totals.used,100);
  assert.equal(always.gestures-control.gestures,36);
  const meter=full.summaries[0].totals;
  assert.equal(meter.needed,2332);
  assert.equal(meter.unavailable,2019);
  assert.equal(meter.contributed,46);
  assert.equal(meter.offered,0);
  assert.equal(meter.used,0);
  assert.equal(full.summaries[1].gestures,7144);
  assert.equal(full.summaries[1].won,270);
});
test('A wider comparison must contain the same restricted records',()=>{
  const {withheld,full,competition}=receipt();
  const row=competition.summaries[0].records[0];
  row.input='replaced';
  assert.throws(()=>diagnose(withheld,full,competition));
});
test('The optical correction preserves the two independently replayed masked histories',()=>{
  const a=read('docs/unified/evidence/U607z-verdict.json');
  const b=read('docs/unified/evidence/U610z-verdict.json');
  assert.equal(b.source,'4228a8efab03158e235dd0a97c1ccb46b2028a75');
  assert.equal(b.trajectory,a.trajectory);
  assert.equal(b.denialControl.trajectory,a.denialControl.trajectory);
  assert.equal(denialGain(b).saved,17);
  assert.equal(b.baseline.unchanged,138);
  assert.equal(b.baseline.key,'U447z');
  assert.equal(b.totals.gestures+b.denialControl.totals.gestures,32969);
});

test('With equal source and budgets the inferred intermediate changes actions only in an open competition',()=>{
  const {withheld,full,competition,result,source}=read('docs/unified/evidence/U614j-public.json.gz');
  assert.equal(source,'685ec2d1f32ea725c48c67af6a888b33f7982d02');
  assert.deepEqual(diagnose(withheld,full,competition),result);
  assert.equal(result.total,24709);
  assert.equal(result.interaction,-6);
  assert.equal(result.improvement,6);
  assert.equal(result.impact,0);
  assert.equal(result.separate,-4);
  assert.deepEqual(withheld.summaries.map(r=>[r.finished,r.won,r.gestures]),[[2,29,2230],[0,23,1956],[1,25,1964]]);
  const [recovery,reference]=withheld.summaries;
  assert(recovery.records.every((r,i)=>r.code===reference.records[i].code&&r.won>=reference.records[i].won));
  assert.equal(recovery.totals.openedGoal,6);
  assert.equal(full.comparisons[0].different,0);
  for(const arm of full.summaries){
    assert.equal(arm.totals.contributed,46);
    assert.equal(arm.totals.offered,0);
    assert.equal(arm.gestures,7144);
    assert.equal(arm.won,270);
  }
  assert.equal(competition.summaries.at(-1).totals.used,104);
  assert.equal(result.switched.filter(t=>!t.same).length,8);
  assert.equal(result.switched.reduce((n,x)=>n+x.commands,0),-40);
  const metric=full.summaries[0].totals;
  metric.performed=metric.formulated+1;
  assert.throws(()=>diagnose(withheld,full,competition));
});
