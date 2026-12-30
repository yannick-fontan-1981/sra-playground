import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Correspondence,Contributions,decode} from '../../src/gsa/factors/read-after-write.mjs';
import {diagnosis} from '../../scripts/unified/audit-rewrites.mjs';
const scene=(...v)=>({w:v.length,h:1,rows:[v]});
const press={d:5},right={d:4};
const origins=(m,i)=>decode(m.read([i]),m.operations);
test('an observed permutation remains provisional and a collision retracts it',()=>{
  const a=new Correspondence();
  assert.equal(a.observe(1,2),false);assert.equal(a.observe(2,1),true);
  assert.equal(a.observe(3,3),true);assert.equal(a.observe(1,1),false);
  assert.equal(a.observe(1,2),false);
  const b=new Correspondence();
  b.observe(4,2);assert.equal(b.observe(3,2),false);
});
test('two opposite writes at a previously changed place have the correct potential ancestry',()=>{
  const m=new Contributions();
  m.update(scene(0,2),press,scene(1,2),5);
  m.update(scene(1,2),press,scene(0,3),6);
  assert.deepEqual(Object.keys(origins(m,0).get(5)),['same','reverse','mapping','shared','any','broadcast']);
  assert.deepEqual(Object.keys(origins(m,1).get(5)),['shared','broadcast']);
  assert(origins(m,0).get(6).last);
  m.update(scene(0,3),press,scene(0,3),7);
  m.update(scene(0,3),press,scene(1,3),8);
  assert.equal(origins(m,0).get(5).mapping,undefined);
  assert(origins(m,0).get(5).reverse);
  m.update(scene(1,3),right,scene(0,3),9);
  assert.deepEqual(Object.keys(origins(m,0).get(5)),['any','broadcast']);
});
test('a long sequence does not alias origins or cross boundaries',()=>{
  const m=new Contributions();
  for(let i=0;i<83;i++)m.update(scene(i%2),press,scene((i+1)%2),i);
  assert.equal(origins(m,0).size,83);
  m.update(scene(0),press,scene(1,2),84);
  assert.equal(origins(m,0).size,0);
  assert.throws(()=>decode([{i:1,mask:['1']}],[]));
});
test('a query distinguishes missing control, equal value and a relevant difference',()=>{
  assert.equal(diagnosis([2],undefined,[[1,2,3]],3),'missing');
  assert.equal(diagnosis([2],[[0,2,3]],[[1,2,3]],3),'equal');
  assert.equal(diagnosis([0,2],[[0,2,3]],[[1,2,3]],3),'altered');
});
