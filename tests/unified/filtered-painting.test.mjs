import test from 'node:test';
import assert from 'node:assert/strict';
import {applyInk,changed,solved,pigmentState,affected} from '../../src/gsa/pigment-graph.mjs';
import {pigmentOrder,relays} from '../../src/gsa/pigment-orders.mjs';

function star(capacity=5){
  const leaves=Array.from({length:capacity},(_,i)=>i+1);
  const regions=[{kind:'shell',neighbors:leaves},...leaves.map(()=>({kind:'pocket',neighbors:[0]}))];
  return {regions,wells:[3,5,6,8].map(value=>({value})),need:[5,...leaves.map(()=>6)],
    s:{ink:3,values:[8,...leaves.map(()=>3)]}};
}
test('filtering after the flood transmits across a differently classified support',()=>{
  const m=star(3),s=applyInk(m,m.s,{seed:0});
  assert.deepEqual(affected(m,s.values,2,'restricted'),[2]);
  assert.deepEqual(affected(m,s.values,2,'connected'),[0,1,2,3]);
  assert.deepEqual(affected(m,s.values,2,'filtered'),[1,2,3]);
  assert.deepEqual(m.s.values,[8,3,3,3]);
});
test('a useful adjustment can have no immediate surface effect',()=>{
  const m=star(),s=applyInk(m,m.s,{select:5});
  assert.deepEqual(changed(m.s,s),[]);
  assert.equal(applyInk(m,s,{seed:0}).values[0],5);
});
test('borrowing a carrier saves actions only after its repair is included',()=>{
  const m=star(),plan=pigmentOrder(m,m.s);
  assert.equal(plan.loans.length,1);
  assert.ok(plan.path.length<plan.plain);
  assert.equal(plan.plain,pigmentOrder(m,m.s,'filtered',false).path.length);
  const series=[m.s];
  for(const op of plan.path)series.push(applyInk(m,series.at(-1),op));
  assert.equal(series[1].values[0],3);
  assert.equal(series.at(-1).values[0],5);
  assert.ok(solved(m,series.at(-1)));
  assert.ok(!solved(m,series.at(-2)));
});
test('a nontransmitting law cannot profit from a temporary bridge',()=>{
  const m=star();
  assert.deepEqual(relays(m,m.s,'restricted'),[]);
  assert.deepEqual(pigmentOrder(m,m.s,'restricted').loans,[]);
});
test('preserved residues are not offered as speculative carriers',()=>{
  const m=star();
  m.regions[0].kind='preserve';m.need[0]=8;
  assert.deepEqual(relays(m,m.s,'filtered'),[]);
  m.wells=m.wells.filter(t=>t.value!==8);
  const damaged=applyInk(m,m.s,{seed:0});
  assert.equal(pigmentOrder(m,damaged),undefined);
});
test('a support split after painting suspends the quotient representation',()=>{
  const m=star();
  m.regions=[{cells:[[0,0],[1,0]]}];m.wells=[];
  assert.equal(pigmentState(m,[[5,8]]),undefined);
});
