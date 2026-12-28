import assert from 'node:assert/strict';
import test from 'node:test';
import {rectangle} from '../../src/gsa/factors/geometry.mjs';
import {firstGoal,alternatives,costGoal} from '../../src/gsa/factors/search.mjs';
import {recoverable,RevisableStudy} from '../../src/gsa/factors/revisable-study.mjs';
import {sameMembers,sameSequence,difference} from '../../src/gsa/factors/collections.mjs';
import {roleStock} from '../../src/gsa/factors/glyph-keys.mjs';
import {compare,definitions} from '../../scripts/unified/factor-overlap.mjs';

test('permutation, sequence and multiset remain different relations',()=>{
  assert(sameMembers([1,2],[2,1]));assert(!sameSequence([1,2],[2,1]));
  assert.deepEqual(difference([1,2,1],[2]),[1,1]);
  const a={form:'round',roles:['source']},b={...a,roles:['output']};
  assert.notDeepEqual(roleStock([a,b]),roleStock([a,a]));
  assert.deepEqual(roleStock([b,a]),roleStock([a,b]));
});
test('a measured restart can beat undo, with enough budget for the continuation',()=>{
  const b={o:{frame_hash:'c'},canUndo:true,canReset:true,left:8};
  const before={hash:'b'},start={hash:'a'},probe=new RevisableStudy('observed');
  assert.equal(probe.recovery(b,start,before),undefined);
  probe.resume={rejected:'x'};
  assert.equal(probe.recovery(b,start,before).host,'undo');
  const measure=o=>o===start?3:6;
  assert.deepEqual(recoverable(b,start,before,{measure}).map(t=>t.host),['reset','undo']);
  assert.deepEqual(recoverable({...b,left:3},start,before,{measure}),[]);
  assert.deepEqual(recoverable(b,start,before,{measure,accept:t=>t===before}).map(t=>t.host),['undo']);
  probe.restored();assert(probe.paused);
});
test('the first success keeps cheaper siblings, costs and independent orderings',()=>{
  const start=0,ops=[{command:4,project:()=>({state:1,cost:2})},
    {command:5,project:()=>({state:2,cost:1,risk:4})}];
  const q={identify:String,remaining:4,estimate:[s=>s,s=>-s]};
  const done=s=>s>0;
  const best=firstGoal(done).search(start,ops,q);
  assert.equal(best.paths[0].path[0].command,5);
  const safe=alternatives(start,ops,[costGoal(done,{risk:1})],q);
  assert.equal(safe.paths[0].path[0].command,4);
  assert.equal(firstGoal(done).search(start,ops,{...q,remaining:0}).paths.length,0);
});
test('a rectangular chart covers narrow and wide layouts with no wrap at an edge',()=>{
  for(const w of [1,2,5,12])for(const h of [1,3,8,19]){
    const c=rectangle(w,h);
    for(let i=0;i<w*h;i++)assert.equal(c.index(c.point(i)),i);
    assert.equal(c.index([w,0]),undefined);assert.equal(c.index([0,h]),undefined);
  }
});
test('candidate retrieval keeps operators, properties and literals and excludes local-only repetition',()=>{
  const x=definitions('x','const a=p=>p.value+1, b=p=>p.value+1;');
  assert.equal(compare(x).discoveries,0);
  const y=definitions('y','const k=q=>q.value+1, v=p=>p.other+1, d=p=>p.value-1;');
  assert.equal(compare([...x,...y]).discoveries,0);
  assert.equal(compare([...x,...y]).candidates,1);
});
