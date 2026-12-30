import assert from 'node:assert/strict';
import test from 'node:test';
import {timedStarts,check} from '../../scripts/unified/alternative-measures.mjs';
import {possibleTests} from '../../src/gsa/factors/possible-tests.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

test('the next action, level number, and duration do not select a fork',()=>{
  assert.deepEqual([...timedStarts([1,1,1,2,3,3,3,3],[0,2])],[[0,0],[2,2],[3,0],[4,0],[6,2]]);
  assert.deepEqual([...timedStarts([4,4,4],[0,2])],[[0,0],[2,2]]);
});
test('independent visible choices have a finite point menu and preserve available keys',()=>{
  const frame=Array.from({length:11},()=>Array(12).fill(0));
  for(const [x,y,v]of [[1,1,4],[3,1,4],[1,9,4],[4,4,2],[8,8,3]])frame[y][x]=v;
  const s=scan(frame);
  const a=possibleTests(s,[1,2,2,4,5,6,7],4);
  assert.deepEqual(a.slice(0,4),[1,2,4,5].map(d=>({d})));
  assert.equal(a.length,8);assert.equal(new Set(a.slice(4).map(c=>c.p.join())).size,4);
  assert.equal(new Set(a.slice(4,7).map(c=>s.label(c.p).kind)).size,3);
  assert.deepEqual(possibleTests(scan(frame.map(t=>t.map(v=>9-v))),[1,2,4,5,6],4),a);
  assert.deepEqual(possibleTests(s,[1,7]),[{d:1}]);
  assert.deepEqual(possibleTests(scan([[1,1],[1,1]]),[6]),[{d:6,p:[1,1]}]);
});
test('the examiner rejects a changed source, a hidden result and a wrong reference action outcome',()=>{
  const p={offsets:[0],maxPoints:8};
  const o={frame:[[0]],level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[1]};
  const n={...o,levelsCompleted:1,state:'WIN'},before=digest(o),after=digest(n);
  const m={code:'fixture',levels:1,opening:before,steps:[{action:1,after}]};
  const t={i:0,offset:0,before,origin:o,results:[{c:{d:1},view:n,after,credit:true,returnBy:'prefix'}]};
  const visit=(a,row=m)=>check(row,p,{observations:[a],proof:digest([a]),discarded:0,costs:{paid:2,repeated:0,attempted:0}});
  assert.equal(visit(t).records[0].outcomes[0].same,true);
  assert.throws(()=>visit({...t,before:'other'}));
  assert.throws(()=>visit({...t,results:[]}));
  assert.throws(()=>visit(t,{...m,steps:[{action:1,after:'wrong'}]}));
});
