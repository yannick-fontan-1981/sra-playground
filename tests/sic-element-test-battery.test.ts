import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyBattery, inputKey, planElementTest, recordBatteryEdge, recordElementTest, recordInterruptedTest,
  type TestInput } from '../src/sic/element-test-battery.ts';

const input = (action_ref:string,risk:TestInput['risk'],inverse?:string):TestInput => ({
  command:{action_ref,data:{}},risk,prediction:'measure_actor_and_remote_control',
  inverse: inverse ? {action_ref:inverse,data:{}} : undefined,
});
const move=input('left','clear_step','right'), back=input('right','clear_step','left');
const push=input('push','manipulation'), use=input('use','unmeasured');

test('plans the verifiably reversible test before a guessed inverse or a material change',()=>{
  const m=emptyBattery(), inputs=[push,move,use];
  recordBatteryEdge(m,'A',use.command,'B','obs-1');
  recordBatteryEdge(m,'B',back.command,'A','obs-2');
  const first=planElementTest(m,'A',inputs,7,true,['start'])!;
  assert.deepEqual(first.command,use.command);
  assert.equal(first.alternatives,2);
  assert.equal(first.recovery,'witnessed_return_from_predicted_outcome');
  assert.ok(first.evidence.includes('obs-2'));
  recordElementTest(m,first,'A','B','test-1',['actor','remote'],inputs,['remote:open']);
  const route=planElementTest(m,'B',[back],6,false,[])!;
  assert.equal(route.phase,'return');
  assert.equal(route.expectedAfter,'A');
  recordElementTest(m,route,'B','A','test-2',[],[],[]);
  const next=planElementTest(structuredClone(m),'A',inputs,5,false,[])!;
  assert.deepEqual(next.command,move.command);
  assert.equal(m.rows.A!.results[inputKey(use.command)]!.changes[0],'remote:open');
  assert.equal(Object.keys(m.rows.A!.results).length,1);
  recordElementTest(m,next,'A','A','test-3',['actor','remote'],inputs,[]);
  const last=planElementTest(m,'A',inputs,1,true,[])!;
  assert.deepEqual(last.command,push.command);
  assert.equal(last.recovery,'return_unproven_may_require_undo_or_level_reset');
  assert.deepEqual(JSON.parse(JSON.stringify(last)),last);
  assert.deepEqual(JSON.parse(JSON.stringify(m)),m);
});

test('rejects a contradicted path and a failed inverse without pretending the reference was restored',()=>{
  const m=emptyBattery(), inputs=[move,push];
  const first=planElementTest(m,'A',inputs,6,true,[])!;
  recordElementTest(m,first,'A','B','1',['actor'],inputs,['actor:moved'],'actor_position');
  const reverse=planElementTest(m,'B',[back],5,false,[])!;
  assert.equal(reverse.recovery,'test_one_predicted_inverse');
  recordElementTest(m,reverse,'B','C','2',[],[],[]);
  recordBatteryEdge(m,'B',back.command,'A','3');
  assert.equal(planElementTest(m,'B',[back],4,false,[]),undefined);
  assert.equal(m.pending!.recovery,'reference_not_restored_replan_from_observed_state');
  assert.equal(planElementTest(emptyBattery(),'A',inputs,1,true,[]),undefined);
});

test('compares the same input after changing one condition and retains the two observed outcomes',()=>{
  const m=emptyBattery(), select=input('select','selection','selectBack'), inputs=[move,select,push];
  const first=planElementTest(m,'A',[move],8,true,[])!;
  recordElementTest(m,first,'A','A','baseline',['load','actor'],inputs,[]);
  const switchActor=planElementTest(m,'A',inputs,7,true,[])!;
  recordElementTest(m,switchActor,'A','B','selected',['load','actor'],inputs,['actor:changed'],'selected_actor');
  recordBatteryEdge(m,'B',move.command,'C','witness-c');
  recordBatteryEdge(m,'C',back.command,'A','witness-a');
  const paired=planElementTest(m,'B',[move,input('selectBack','selection')],6,false,[])!;
  assert.deepEqual(paired.command,move.command);
  assert.equal(paired.comparison!.evidence,'baseline');
  recordElementTest(m,paired,'B','C','contrast',['load','actor'],[move],['load:changed']);
  assert.equal(m.rows.B!.results[inputKey(move.command)]!.comparison!.sameVisibleChanges,false);
  assert.equal(m.pending!.anchor,'A');
  assert.deepEqual(planElementTest(m,'C',[back],5,false,[])!.command,back.command);
});

test('an unreadable return stays inconclusive when the scene is restored; a conflicting return keeps both witnesses',()=>{
  const m=emptyBattery(), inputs=[move,use,push];
  const first=planElementTest(m,'A',inputs,8,true,[])!;
  recordInterruptedTest(m,first,'lost-1','unreadable',['load'],inputs);
  const next=planElementTest(structuredClone(m),'A',inputs,8,true,[])!;
  assert.deepEqual(next.command,use.command);
  assert.deepEqual(m.rows.A!.results,{});
  recordElementTest(m,next,'A','B','observed',['load'],inputs,['load:moved']);
  recordBatteryEdge(m,'A',use.command,'C','conflicting');
  const result=m.rows.A!.results[inputKey(use.command)]!;
  assert.equal(result.evidence,'observed');
  assert.equal(result.counterexample,'conflicting');
});
