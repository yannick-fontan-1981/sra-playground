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

import {visibleFaces,rebind,rootOrders} from '../../src/gsa/factors/lattice-faces.mjs';
import {projection,sample} from '../../src/gsa/factors/lattice-projection.mjs';
test('an omitted support can expose a legal seed at a different depth',()=>{
  const axes=[[0,-4],[4,2],[-4,2]],space=projection(axes);
  const sides=axes.map((p,i)=>({ink:i,p:p.map(x=>x/2),cells:[p.map(x=>x/2)]}));
  const input={axes,space,sample:sample(axes),model:{board:[0,0,60,60],anchors:[[16,16],[20,10]],sides}};
  const t=rebind(input,[],[20,8],[16,16]);
  assert.equal(t.depth,0);assert.deepEqual(t.cell,[1,0,-1]);
  const alternative=space.cell([4,-6],3);
  assert.deepEqual(alternative,[2,1,0]);
  assert.deepEqual(space.project(t.cell),space.project(alternative));
  assert(rootOrders(input).includes(-1));
  assert(visibleFaces(input,[t],-1).size===3);
});
