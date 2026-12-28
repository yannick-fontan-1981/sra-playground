import test from 'node:test';
import assert from 'node:assert/strict';
import {itineraryUses,laterUses,resumption} from '../../src/gsa/factors/future-use.mjs';
import {plan} from '../../src/gsa/factors/arrangements.mjs';

test('Concurrent requirements share a next use, not one another',()=>{
  const rows=laterUses([[{site:['dock',7],role:'visit'},{site:['dock',7],role:'inspect'}],[],
    [{site:['dock',7],role:'loan'},{site:['dock',7],role:'charge'}]]);
  assert.deepEqual(rows[0].map(t=>t.next),Array(2).fill({at:2,roles:['loan','charge']}));
  assert(rows[2].every(t=>!t.next));
  const route=itineraryUses([0,[2]],[[1,[2]],[2,[3]],[3,[4]]]);
  assert.equal(route.walks,1);assert.equal(route.first.approach,1);assert.equal(route.first.support,1);
  assert.equal(route.transfers,2);assert(route.switches>0);
});
test('A restored assignment still needs a current access path, budget and goal',()=>{
  const cells=Array.from({length:12},(_,i)=>({p:[i%4,Math.floor(i/4)]}));
  const ids=new Map(cells.map((t,i)=>[String(t.p),i]));
  const model={actor:0,places:[5],target:[7],ids,floors:cells.map(()=>true),m:{cells},contract:{h:[1,0],k:[2,0]}};
  const menu=[1,2,3,4],commands=[2,4,4];
  const initial={actor:0,objects:[5],aim:[7],witness:['rope','cargo'],pattern:[[1,0],[2,0]]};
  const expected={...initial,commands,future:[[4,[5]],[5,[6]],[6,[7]]]};
  const actual=resumption(expected,initial,3);
  const resume={commands:actual.commands,proof:path=>actual.verify(path.map(({edge:{state:s}})=>[s.actor,s.items]))};
  const ask=(m,b=3,no)=>plan(m,menu,b,no,{resume});
  assert(ask(model).resumed);
  assert(actual.review.verified);
  assert(!ask(model,2)?.resumed);
  assert(!ask(model,3,new Set(['2']))?.resumed);
  assert(!ask({...model,floors:cells.map((_,i)=>i!==4)})?.resumed);
  for(const item of [{actor:1},{objects:[6]},{aim:[6]},{witness:['rope','other']},{pattern:[[0,1],[1,1]]}])
    assert(!resumption(expected,{...initial,...item},3).commands);
  assert(!resumption(expected,initial,2).commands);
  const update=resumption(expected,initial,7);
  assert(!update.verify([[4,[5]],[5,[2]],[6,[7]]]));
  assert.equal(update.review.mismatch,1);
});
