import assert from 'node:assert/strict';
import { test } from 'node:test';
import { relayPlatformAvailable, relaySingleSteps, type RelayModel, type RelayState } from '../src/sic/observed-relay-plan.ts';

const platform = { cell:129, control:128, activeWhenPressed:true };
const model:RelayModel = {
  floor:new Set([64,128,130]),
  water:new Set([129]),
  gates:[], plate:null, goals:[], arms:[[1,-64]],
  controls:[[{action:'ACTION4',axis:1}]], capacity:[0], pull:[true],
  platforms:[platform], trigger:'ACTION5',
};

test('withdrawal removes unoccupied equipment after the travelling actor leaves the support', () => {
  const before:RelayState={actors:[129],loads:[],reflectors:[128],supports:[]};
  assert.ok(relayPlatformAvailable(platform,before));
  assert.equal(relaySingleSteps(model,before).filter(step=>step.action==='ACTION4').length,0);
  const crossing=relaySingleSteps({...model,withdrawsEquipment:true},before).find(step=>step.action==='ACTION4');
  assert.deepEqual(crossing?.after.actors,[130]);
  assert.deepEqual(crossing?.after.reflectors,[-1]);
  assert.equal(relayPlatformAvailable(platform,crossing!.after),false);
});

test('withdrawal cannot strand a partner at the former foothold', () => {
  const before:RelayState={actors:[128,129],loads:[],reflectors:[],supports:[]};
  const hypotheses={...model,arms:[],controls:[[{action:'ACTION1',axis:-64}],[]],capacity:[0,0],
    withdrawsEquipment:true,pull:[false,false]};
  assert.ok(relayPlatformAvailable(platform,before));
  assert.deepEqual(relaySingleSteps(hypotheses,before),[]);
});
