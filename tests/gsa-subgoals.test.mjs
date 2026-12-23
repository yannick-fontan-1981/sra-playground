import {test} from 'node:test';
import assert from 'node:assert/strict';
import {composeSubgoals} from '../src/gsa/subgoals.ts';
import {simulate} from '../src/gsa/deliberate.ts';
import {delivered} from '../src/gsa/delivery.ts';

function lane(axis, floor, load, goal) {
  const start=140;
  const ground={[start]:floor,[start+axis]:floor,[start+2*axis]:floor};
  return {grid:{roles:[{floor,load,goal}]},positions:[start],active:0,
    cells:{...ground,[start+axis]:load},
    delivery:{ground,targets:[[start+2*axis]],arrivals:[0],owner:0,sites:[]}};
}
test('one local obligation can be fulfilled despite an unreachable finish',()=>{
  for(const axis of [1,-64]){
    const p=lane(axis,2,3,500);
    const original=structuredClone(p);
    const r=composeSubgoals(p,1);
    assert.equal(r.complete,false);
    assert.deepEqual(r.steps,[axis]);
    const next=simulate(p,r.steps);
    assert.equal(next.cells[140+2*axis],3);
    assert.equal(delivered(next),false);
    assert.deepEqual(p,original);
  }
});
test('an arrival and a delivery must both be simulated for a joint forecast',()=>{
  const b=lane(64,9,1,204);
  assert.equal(composeSubgoals(b,0),undefined);
  const r=composeSubgoals(b,1);
  assert.equal(r.complete,true);
  assert.equal(delivered(simulate(r.pose,r.steps)),true);
});
test('neither moving an actor alone nor a blocked push establishes delivery',()=>{
  const b=lane(1,4,7,500);
  delete b.cells[142];
  assert.equal(composeSubgoals(b,5),undefined);
});
test('switching actor costs an action and only the subsequent push completes the objective',()=>{
  const b=lane(1,4,7,141);
  b.positions.push(300);
  b.grid.roles.push({floor:6,load:10,goal:300});
  b.cells[300]=6;
  b.delivery.targets.push([]);
  b.active=1;
  assert.equal(composeSubgoals(b,1),undefined);
  const plan=composeSubgoals(b,2);
  assert.deepEqual(plan.steps,[0,1]);
  assert.equal(delivered(simulate(plan.pose,plan.steps)),true);
});
