import {test} from 'node:test';
import assert from 'node:assert/strict';
import {differences} from '../../scripts/unified/paid-diagnostic.mjs';

test('the end may agree again after unequal detours from one common prefix',()=>{
  const r=differences([{a:1},2,3,4],[{a:1},5,4]);
  assert.deepEqual(r,{prefix:1,suffix:1,left:[2,3],right:[5]});
});
test('matching steps never count twice on identical or repeated commands',()=>{
  assert.deepEqual(differences([1,1],[1,1]),{prefix:2,suffix:0,left:[],right:[]});
  assert.deepEqual(differences([1,1],[1,1,1]),{prefix:2,suffix:0,left:[],right:[1]});
  assert.deepEqual(differences([],[]),{prefix:0,suffix:0,left:[],right:[]});
});
test('an identical command with a different public response is a different step',()=>{
  const a={action:1,after:'older'},b={action:1,after:'newer'};
  assert.deepEqual(differences([a],[b]),{prefix:0,suffix:0,left:[a],right:[b]});
});
