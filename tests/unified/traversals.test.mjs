import test from 'node:test';
import assert from 'node:assert/strict';
import {coveragePrice} from '../../src/gsa/factors/visit-costs.mjs';
import {Traversals} from '../../src/gsa/factors/traversals.mjs';
import {product} from '../../src/gsa/factors/products.mjs';
import {slices} from '../../src/gsa/factors/continuations.mjs';

const graph=domains=>({...product(domains.map(n=>Array(n)),domains.map((n,i)=>({p:[4,i],bbox:[1,i,4,i]}))),domains});
test('A prior traversal is bound to new axes and tested after every change of layer',()=>{
  const a=new Traversals(),m=graph([3,2]);
  assert(!a.recall(m,6));
  assert(!a.accept([2,2],[1,1,0],1));
  assert.deepEqual(a.accept(m.domains,slices(m,5).path.map(t=>t.factor),'ok'),[[3],[3,2]]);
  const larger=graph([2,4,3]);
  const b=a.recall(larger,23);
  assert.deepEqual(b.construction.reused,{source:'ok',axes:[2,0],steps:5,copies:4});
  assert.equal(new Set([0,...b.path.map(t=>t.to)]).size,24);
  assert(!a.recall(larger,22));
  // No remembered program may erase the check at a subsequent layer.
  for(const t of larger.edges[0])t.to=0;
  assert(!a.recall(larger,99));
});
test('An affordable connection can require going back through an old vertex',()=>{
  const m=graph([2,2,2]);
  const p=[0];
  for(const j of [0,1,2,0,2])p.push(m.edges[p.at(-1)][j].to);
  const price=coveragePrice(m,p);
  assert.equal(price.cost,3);assert.equal(price.lower,2);assert.equal(price.connectors,1);
  assert.equal(coveragePrice(m,p,{remaining:2}).feasible,false);
  assert.equal(coveragePrice(m,p,{fresh:true}).feasible,false);
  assert.equal(coveragePrice(m,p,{limit:0}).feasible,null);
  assert.equal(coveragePrice(m,p,{remaining:1}).feasible,false);
});
test('A proposed word must follow actual edges and reach its declared exit',()=>{
  const m={edges:[[{to:1}],[{to:2}],[{to:0}]],required:[1,2],goal:0};
  const p=coveragePrice(m,[0],{suffix:[m.edges[0][0],m.edges[1][0]]});
  assert.equal(p.cost,3);assert.equal(p.certificate,'search');
  assert.equal(coveragePrice({...m,goal:2},[0],{suffix:p.path.slice(0,2)}).certificate,'tight');
  assert(!coveragePrice(m,[]));
});
