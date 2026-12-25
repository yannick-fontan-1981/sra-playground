import test from 'node:test';
import assert from 'node:assert/strict';
import {arrangement,shortest,compileTransfers,transaction,supportingRole} from '../../src/gsa/ordered-transactions.mjs';

function scene(n,p,target=1,source=0){
  const sizes=Array.from({length:n},(_,i)=>2*(n-i)+1),stacks=Array.from({length:p},(_,i)=>i===source?sizes.slice():[]);
  const initial={stacks,held:-1,spent:0};
  return {sizes,target,initial,meter:{w:40}};
}
test('normalized recursive schedules agree with a reverse graph under relabeling',()=>{
  const memo=new Map();
  for(const p of [3,4,5])for(const n of [1,2,3,4,5]){
    const m=scene(n,p,p-2,p-1),s=m.initial;
    const recursive=arrangement(n,p,memo),plan=compileTransfers(m,s,memo,80);
    assert.equal(recursive.moves.length,shortest(m,s.stacks,40).length);
    assert.equal(plan.actions.length,2*recursive.moves.length);
    assert.equal(plan.proof.map[0],p-1);
    assert.equal(plan.proof.map[1],p-2);
  }
});
test('the same material needs different decompositions as available posts change',()=>{
  const cache=new Map();
  assert.equal(arrangement(4,3,cache).moves.length,15);
  assert.equal(arrangement(4,4,cache).moves.length,9);
  assert.equal(arrangement(4,2,cache),undefined);
});
test('exposing the base and keeping the destination clear are separate requirements',()=>{
  const m=scene(3,3);
  const s=transaction(m,transaction(m,m.initial,0).s,1).s;
  assert.deepEqual(supportingRole(m,s),{secured:0,required:7,from:0,above:[5],blocking:[3]});
  const p=compileTransfers(m,s,new Map(),20);
  assert.equal(p.finite,6);
});
test('an empty source, a retained illegal deposit, cancellation and reset are distinct',()=>{
  const m=scene(2,3),s=m.initial;
  assert.equal(transaction(m,s,2).kind,'refuse');
  const q=transaction(m,transaction(m,s,0).s,2).s;
  const held=transaction(m,q,0).s;
  const refused=transaction(m,held,2);
  assert.equal(refused.kind,'refuse');assert.deepEqual(refused.s,held);
  assert.deepEqual(transaction(m,held,0).s,q);
  assert.deepEqual(transaction(m,held,-1).s,s);
});
test('a held transfer can be resumed from its destination without double selection',()=>{
  const m=scene(3,3);
  const held=transaction(m,m.initial,0).s;
  assert.equal(compileTransfers(m,held,new Map(),13).actions.length,13);
  assert.equal(compileTransfers(m,held,new Map(),12),undefined);
});
test('winning completion takes priority but is not required by the strict schedule',()=>{
  const m=scene(1,3);
  m.meter.w=1;
  const s={...m.initial,spent:1,held:0};
  assert.equal(compileTransfers(m,s,new Map(),5),undefined);
  assert.ok(transaction(m,s,1).won);
  assert.equal(transaction(m,s,2).kind,'overflow');
  assert.deepEqual(transaction(m,s,2).s,m.initial);
});
