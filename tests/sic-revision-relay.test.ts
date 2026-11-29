import assert from 'node:assert/strict';
import test from 'node:test';
import { relaySingleSteps, type RelayModel } from '../src/sic/observed-relay-plan.ts';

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
