import assert from 'node:assert/strict';
import test from 'node:test';
import { findRelayPlan, relaySingleSteps, type RelayModel } from '../src/sic/observed-relay-plan.ts';
import { isolatesControlChange } from '../src/sic/control-contrast.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { sicObservedMotionCycle } from '../src/logos-engine/v6-native-types.ts';


test('a learned piston may shift the gate load onto water when its control is released',()=>{
  const model:RelayModel={floor:new Set([66,67,70,72]),water:new Set([71]),gates:[
    {cell:70,control:66,closedWhenPressed:false},
  ],plate:null,goals:[],arms:[],controls:[[{action:'leave',axis:1}],[]],
    capacity:[0,0],trigger:''};
  const pose={actors:[66,72],loads:[70],reflectors:[],supports:[]};
  assert.equal(relaySingleSteps(model,pose).length,0);
  const step=relaySingleSteps({...model,observedPistons:{70:1}},pose)[0];
  assert.equal(step?.action,'leave');
  assert.deepEqual(step?.after.loads,[]);
  assert.deepEqual(step?.after.supports,[71]);
});

test('the competing adjacent subject rule predicts disappearance after a reflection',()=>{
  const model:RelayModel={floor:new Set([66,67,130,131,132,198,199]),water:new Set(),gates:[],plate:null,
    goals:[],arms:[[-64,1]],controls:[[],[]],capacity:[0,0],trigger:'reflect',nearestReflection:true};
  const pose={actors:[198,199],loads:[],reflectors:[130],supports:[],subjects:[66,132]};
  assert.deepEqual(relaySingleSteps(model,pose)[0]?.after.subjects,[131,132]);
  const alternative=relaySingleSteps({...model,cancelAdjacentSubjects:true},pose)[0];
  assert.deepEqual(alternative?.after.subjects,[]);
  assert.deepEqual(alternative?.after.actors,pose.actors);
});

test('the reset checkpoint carries measured gates and fits the native state graph without optional undefined fields',async()=>{
  const family=createObservedActorComposition(undefined,true);
  family.restore({revisionRestartAt:'stalled',revisionGateLaws:{
    '3,1':{control:'2,1',closedWhenPressed:true,evidence:['before','after']},
  }});
  const observation=await measureNativeObservation({frame_rows:[[0]],frame_hash:'reset',level:1,
    levels_completed:0,state:'NOT_FINISHED',available_action_refs:['ACTION1']},1);
  const checkpoint=family.stateAfterLevelReset!(observation,[[0]],undefined,sicObservedMotionCycle);
  assert.ok(checkpoint);
  assert.doesNotThrow(()=>splitNativeState(checkpoint,'subgoal'));
  assert.deepEqual(checkpoint.revisionResetProof,['before','after']);
});

test('a measured parallel role carries several bodies through a jointly vacated chain', () => {
  const model: RelayModel = { floor:new Set([66,67,68,69,70,72]), water:new Set(), gates:[], plate:null,
    goals:[], arms:[], controls:[[{action:'shift',axis:1}],[]], capacity:[0,0], trigger:'', parallel:[3,undefined] };
  const pose = { actors:[66,67], loads:[68,69], reflectors:[], supports:[] };
  const shift = relaySingleSteps(model, pose)[0];
  assert.deepEqual(shift?.after.actors, [67,68]);
  assert.deepEqual(shift?.after.loads, [69,70]);
  const limited = { ...model, parallel:[2,undefined] };
  assert.deepEqual(relaySingleSteps(limited, pose), []);
});

test('one paired control observation requires every other holding measurement to agree', () => {
  const before = new Map([['first', false], ['second', true], ['third', false]]);
  assert.equal(isolatesControlChange(before, new Map([['first', true], ['second', true], ['third', false]]), 'first', true), true);
  assert.equal(isolatesControlChange(before, new Map([['first', true], ['second', true], ['third', true]]), 'first', true), false);
  assert.equal(isolatesControlChange(before, new Map([['first', true], ['second', true], ['new', false]]), 'first', true), false);
  assert.equal(isolatesControlChange(before, new Map([['first', true], ['second', true]]), 'first', true), false);
});

test('a reflection can cross terrain that still cannot support an arrival', () => {
  const model:RelayModel = { floor:new Set([66,130,132]),water:new Set(),gates:[],plate:null,goals:[],
    arms:[[-64,1]],controls:[[]],capacity:[0],trigger:'reflect',rayTransparent:new Set([131]) };
  const pose = { actors:[66],loads:[],reflectors:[130],supports:[] };
  assert.deepEqual(relaySingleSteps(model,pose), []);
  const far = {...model,floor:new Set([2,130,132]),rayTransparent:new Set([66,131])};
  assert.deepEqual(relaySingleSteps(far,{...pose,actors:[2]})[0]?.after.actors, [132]);
});

test('an accessible control is a search endpoint before its effect on a gate is known', async () => {
  const model: RelayModel = { floor:new Set([66,67,68,72]),water:new Set(),gates:[],plate:null,goals:[],
    arms:[],controls:[[{action:'walk',axis:1}],[]],capacity:[0,0],trigger:'',trialControl:68 };
  const route = await findRelayPlan(model,{actors:[66,72],loads:[],reflectors:[],supports:[]},
    {maxNodes:100,yieldControl:async()=>{}});
  assert.deepEqual(route?.map(step=>step.after.actors[0]),[67,68]);
});

test('joint movement rejects a missing peer landing until an acquired support supplies it', () => {
  const model: RelayModel = { floor:new Set([66,67,68]),water:new Set([69]),gates:[],plate:null,goals:[],
    arms:[],controls:[[{action:'shift',axis:1}],[]],capacity:[0,0],trigger:'',parallel:[2,undefined],
    jointActorsRequireSupport:true };
  const pose = {actors:[66,68],loads:[],reflectors:[],supports:[]};
  assert.deepEqual(relaySingleSteps(model,pose),[]);
  assert.deepEqual(relaySingleSteps(model,{...pose,supports:[69]})[0]?.after.actors,[67,69]);
  assert.deepEqual(relaySingleSteps({...model,parallel:[1,undefined]},pose)[0]?.after.actors,[67,68]);
});
