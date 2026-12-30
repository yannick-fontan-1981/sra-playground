import test from 'node:test';
import assert from 'node:assert/strict';
import {occurrences,mentions,concentrate,schedule} from '../../src/gsa/factors/contrast-focus.mjs';
import {measure,uniform} from '../../scripts/unified/compare-focus.mjs';

const laws=[{terms:[{x:[17,45]},{x:[4]}]},{terms:[{x:[17,45,7]},{x:[4]}]}];
const nodes=[{values:[4],depth:0},{values:[7,45],depth:2},{values:[7],depth:1}];
const delta=(old,value)=>({old,value});
const edits=[[delta([4],[]),delta([45],[])],[delta([45],[7]),delta([4,7],[4])],
  [delta([4],[7]),delta([45],[])]];
test('what is shared cancels, including multiplicities',()=>{
  assert.deepEqual([...occurrences([1,2,{others:[2,3]}])],[[1,1],[2,2],[3,1]]);
  assert.deepEqual([...mentions(delta([1,1,2],[1,2]))],[1]);
  assert.deepEqual([...mentions(delta([3,4],[4,3]))],[3,4]);
  assert.deepEqual([...mentions(undefined)],[]);
});
test('priority uses the participants, independent of their names',()=>{
  const base=concentrate(laws,nodes,edits);
  assert.deepEqual(base,{focus:[7],inputs:[2,1,0],pairs:[1,2,0]});
  const rename=x=>JSON.parse(JSON.stringify(x,(k,v)=>Number.isSafeInteger(v)&&k!=='depth'?100003-v:v));
  const next=concentrate(...rename([laws,nodes,edits]));
  assert.deepEqual(base.inputs,next.inputs);assert.deepEqual(base.pairs,next.pairs);
  assert.notDeepEqual(concentrate(laws,nodes,edits,{displace:true}).focus,base.focus);
});
test('changing the priority preserves the search space',()=>{
  const a=[...schedule([0,1],[0,1,2])],b=[...schedule([0,1],[0,1,2],'inputs')];
  assert.equal(a.length,6);assert.deepEqual(a.slice().sort(),b.slice().sort());
  assert.throws(()=>[...schedule([],[],'wrong')]);
});
test('fair random comparator uses sampling without replacement',()=>{
  assert.equal(uniform(10,0,4),0);assert.equal(uniform(10,1,16),1);
  assert(Math.abs(uniform(5,2,2)-.7)<1e-9);
  assert(Math.abs(uniform(10,1,3)-.3)<1e-9);
  assert.throws(()=>uniform(1,2,3));
});
test('memoization only shares controls at identical inputs and stops at the first success',()=>{
  const r=measure(schedule([0,1],[0,1,2],'inputs'),2,[0,0,0,0,1,0],[[0,1],[0,2],[1,2]],[1,2,4,8]);
  assert.deepEqual(r.first,{i:0,j:2,rank:3});
  assert.deepEqual(r.costs,[8,12,14,14]);
  const no=measure(schedule([],[]),0,[],[],[1,2]);
  assert.deepEqual(no.costs,[0,0]);
});
