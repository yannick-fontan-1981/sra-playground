import test from 'node:test';
import assert from 'node:assert/strict';
import {focusedView as v,replacement,compareReplacements} from '../../src/gsa/factors/selection.mjs';

const a=v('a',['x']),b=v('a',['y']),z=v('a',[]);
const choices=[{control:0,marks:['x']},{control:1,marks:['y']}];
test('no untested direct replacement beats a checked alternative',()=>{
  const plan=replacement(a,0,choices,z);
  assert.equal(compareReplacements(plan,{direct:[a],release:[z,b]}).preferred,'release');
  assert.equal(compareReplacements(plan,{direct:[b],release:[z,b]}).preferred,'direct');
  assert.equal(compareReplacements(plan,{undo:[z,b]}).preferred,'undo');
  const back=replacement(a,0,choices,b,1);
  assert.equal(back.tests[2].actions.length,1);
  assert.equal(compareReplacements(back,{undo:[b]}).preferred,'undo');
  assert.equal(compareReplacements(plan,{release:[a,b]}).preferred,null);
});
test('the visible switch can hide a consumption, alias or undo of a real change',()=>{
  const changed=v('b',[]);
  const plan=replacement(a,0,choices,changed);
  const result=compareReplacements(plan,{direct:[v('c',['y'])],undo:[changed,b],release:[z]});
  assert.deepEqual(result.results.map(t=>t.status),['interaction','unknown','interaction']);
  const repeated=replacement(a,0,[...choices,{control:2,marks:['y']}],z,1);
  assert.equal(compareReplacements(repeated,{direct:[b]}).preferred,null);
  assert.equal(replacement(a,0,[choices[1]],z),undefined);
});
