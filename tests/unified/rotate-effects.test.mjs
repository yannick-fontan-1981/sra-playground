import {test} from 'node:test';
import assert from 'node:assert/strict';
import {proposed,measure,balance} from '../../scripts/unified/rotate-effects.mjs';
function scene(x,y,i,j){
  const v=Array.from({length:8},()=>Array(8).fill(0));v[y][x]=2;
  if(i!==undefined)v[j][i]=5;
  return v;
}
const start=scene(2,2),first=scene(4,2),second=scene(2,2,3,3);
const left=scene(4,2,5,3),right=scene(4,2,3,3);
const evaluate=f=>measure(proposed(...[start,first,second].map(f)),f(start),f(left),f(right));
test('one anchored relative edit, four equally large displacements, one right value',()=>{
  const q=evaluate(x=>x);
  assert.equal(q.matched,1);
  assert.deepEqual(q.scores.map(t=>t.exact),[1,0,0,0]);
  assert.equal(q.scores[0].specific,1);
  assert.deepEqual(q,evaluate(x=>x.map(row=>row.map(k=>9-k))));
  assert.deepEqual(q,evaluate(x=>x.map(row=>row.slice().reverse())));
  const t=balance([{code:'first',...q},{code:'first',...q},{code:'second',...q}]);
  assert.equal(t.groups,2);assert.equal(t.metrics.exact.universes.mean,1);
});
test('do not use a clipped control or a changed anchor to infer direction',()=>{
  const b=scene(2,2,1,3);
  const q=measure(proposed(start,first,b),start,left,right);
  assert.equal(q.matched,0);assert(q.size>0);
  const r=proposed(start,second,second);
  assert.equal(r.left.length+r.right.length,0);
  const t=measure(proposed(start,first,second),start,left,left);
  assert.equal(t.scores[0].common,1);assert.equal(t.scores[0].exact,0);
});
