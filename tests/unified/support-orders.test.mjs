import assert from 'node:assert/strict';
import test from 'node:test';
import {supportOrders} from '../../src/gsa/factors/support-orders.mjs';

const sequence=[null,null,0].map((support,item)=>({item,support}));
test('a lost link does not by itself establish that the omitted item is required',()=>{
  const problem={accept:t=>t.includes(2),options:(s,i)=>i===2?s:[null]};
  const result=supportOrders(sequence,problem);
  assert.equal(result.omissions[0].blocked,2);
  assert.equal(result.contrasts[0].status,'avoidable');
  assert.equal(result.contrasts.find(t=>t.role.kind==='rebind').witness.at(-1).support,1);
  assert(!supportOrders(sequence,{...problem,limit:2}).complete);
});
test('a support no longer present in the goal can still be a precondition',()=>{
  const x=supportOrders(sequence,{accept:t=>t.includes(2),options:(s,i)=>i===2?s.filter(j=>j===0):[null]});
  assert.equal(x.contrasts[0].status,'required in model');
  assert.equal(x.contrasts.find(t=>t.role.kind==='omit'&&t.role.item===1).status,'avoidable');
});
