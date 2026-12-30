import {test} from 'node:test';
import assert from 'node:assert/strict';
import {control,margin,replies} from '../../scripts/unified/directional-contrast.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
const change={d:4,before:[0,0],after:[3,0]};
test('a common drift is compatible with distinct absolute motions',()=>{
  const x=control(change,[{d:2,before:[0,1],after:[3,1]}]);
  assert.equal(x.different,false);assert.equal(x.unchanged,false);
  assert.equal(control(change,[]).others,0);
});
test('an inversion with orientation distinguishes two responses, an unaffected direction is an additional control',()=>{
  const reversal={...change,d:3,after:[-3,0]},same={d:2,before:[0,1],after:[0,1]};
  const t=control(change,[reversal,same]);
  assert(t.aligned&&t.different&&t.unchanged&&t.breaks);
  assert(!control({...change,d:1},[reversal]).aligned);
});
test('the full mask and intermediate lattice sites count when measuring the unchanged vicinity',()=>{
  const t={x:3,y:4,mask:[[0,0],[0,1]]};
  assert(!margin(t,change,[[4,5]]).untouched);
  assert(!margin(t,change,[[4,6]]).ring);
  assert(margin(t,change,[[4,7]]).ring);
  assert(!margin(t,change,[[4,8]]).far);
  assert(margin(t,change,[[4,9]]).far);
  assert(margin(t,change,[]).far);
});
test('a command which loses the stationary witness cannot serve as a control',()=>{
  const view=scan([[0,0,0],[0,1,0],[0,0,0]]);
  const empty=scan(Array.from({length:3},()=>[0,0,0]));
  const t=view.label([1,1]);
  const r=replies(t,[{d:1,first:view,second:view},{d:2,first:view,second:empty}]);
  assert.deepEqual(r,[{d:1,before:[0,0],after:[0,0]}]);
});
