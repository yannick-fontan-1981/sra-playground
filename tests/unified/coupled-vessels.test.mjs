import test from 'node:test';
import assert from 'node:assert/strict';
import {ready,stock,components,itinerary,operators,advance,meets,assignments} from '../../src/gsa/vessel-route.mjs';

const make=(h,caps,owners,connections,passages,goals)=>{
  const m={tanks:caps.map((cap,id)=>({id,cap,loadedCap:cap})),state:{h,owners},
    valves:connections.map(([a,b],i)=>({a,b,left:[0,i],right:[1,i]})),
    gates:passages.map(([a,b,x,y],i)=>({a,b,required:[x,y],point:[2,i]})),
    labels:goals.map(g=>({sides:g.map(([id,height])=>({id,height}))})),refused:new Set(),blocked:new Set()};
  m.parts=components(m);
  m.controls=operators(m);
  return m;
};
test('a relay smaller than the demand supports successive batches',()=>{
  const m=make([4,0,0],[4,1,4],[2],[[0,1],[1,2]],[],[[[1,3],[2,3]]]);
  const plan=itinerary(m,6);
  let s=m.state;
  assert.equal(plan.actions.length,6);
  assert.equal(itinerary(m,5),undefined);
  for(const t of plan.actions){
    s=advance(m,s,t);
    assert.deepEqual(stock(m.parts,s.h),[4]);
    assert(s.h[1]<=1);
  }
  assert(meets(s,plan.goal));
});
test('a bank may supply another without giving a passage to its occupant',()=>{
  const m=make([2,2],[4,4],[0],[[0,1]],[],[[[1,3]]]);
  assert.equal([...assignments(m)].length,1);
  assert.equal(itinerary(m,8),undefined);
  m.gates.push({a:0,b:1,required:[1,3],point:[2,0]});
  m.controls=operators(m);
  assert(!ready(m.gates[0],m.state.h));
  assert.equal(advance(m,m.state,m.controls[2]),undefined);
  assert.equal(itinerary(m,2).actions.at(-1).gate,m.gates[0]);
});
test('a temporary distribution enables a two-sided exchange followed by restoration',()=>{
  const m=make([1,3],[4,4],[1,0],[[0,1]],[[0,1,2,2]],[[[0,1]],[[1,3]]]);
  const plan=itinerary(m,3);
  assert.equal(plan.actions.length,3);
  const [a,b,c]=plan.actions;
  assert.equal(a.from,c.to);
  const readyState=advance(m,m.state,a);
  assert.deepEqual(readyState.owners,[1,0]);
  const moved=advance(m,readyState,b);
  assert.deepEqual(moved.h,readyState.h);
  assert.deepEqual(moved.owners,[0,1]);
  assert(meets(advance(m,moved,c),plan.goal));
});
test('separate stocks are not a shared reserve even when one gate spans both',()=>{
  const m=make([2,3,3,1],[6,6,6,6],[1],[[0,1],[2,3]],[[1,2,3,3]],[[[2,5]]]);
  assert.deepEqual(stock(m.parts,m.state.h),[5,4]);
  assert.equal([...assignments(m)].length,0);
});
