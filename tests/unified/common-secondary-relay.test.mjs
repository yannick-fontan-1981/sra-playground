import assert from 'node:assert/strict';
import test from 'node:test';
import {settings as f10,steeringTrial} from '../../scripts/unified/steering-relay.mjs';
import {settings as f11,arms,execute} from '../../scripts/unified/secondary-relay.mjs';
import {policies} from '../../scripts/unified/secondary-projects.mjs';

test('the relay changes only its model source, with a fixed reference and rule',()=>{
  assert.deepEqual(f11,{...f10,arms:['single','late'],policy:policies.model,prefix:'U808b'});
  assert.deepEqual(f11.policy.surface,{...f10.policy.surface,indirect:true,compound:true,remote:true});
  assert.deepEqual(f10.policy,policies.prior);
  assert.equal(f11.arms,arms);
});
test('an unregistered selector cannot even start an opening',async()=>{
  const chosen=steeringTrial(['single'],{},'never-opened');
  await assert.rejects(chosen('late',null),assert.AssertionError);
  await assert.rejects(execute('near',null),assert.AssertionError);
});