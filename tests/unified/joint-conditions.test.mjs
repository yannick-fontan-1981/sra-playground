import test from 'node:test';
import assert from 'node:assert/strict';
import {disjoint,squares,jointWitness,simultaneous} from '../../src/gsa/factors/joint-conditions.mjs';
import {interventions} from '../../src/gsa/factors/shared-conditions.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';

const laws=[{keep:false,supply:false,mode:false},{keep:false,supply:false,mode:true}];
function choice(k){
  const delta={path:[k],old:false,value:true};
  return {delta,left:{...laws[0],[k]:true},right:{...laws[1],[k]:true}};
}
const u=choice('keep'),v=choice('supply');
const both={left:{...u.left,supply:true},right:{...u.right,supply:true}};
const generate=h=>{
  const out=new Map();
  for(const {delta}of [u,v])if(!h[delta.path[0]])out.set(encoded(delta),{
    delta,alt:{...h,[delta.path[0]]:true}});
  return out;
};
test('two independent addresses must not include each other',()=>{
  assert(disjoint(['a','0'],['a','1']));
  for(const [a,b]of [[[],[]],[['a'],['a','1']],[['a','1'],['a']],[['a','1'],['a','1']]])
    assert(!disjoint(a,b));
});
test('a missing reverse operation in either world invalidates the square',()=>{
  const q=[...squares([u,v],generate)];
  assert.equal(q.length,1);
  assert.equal([...squares([v,u],generate)].length,1);
  assert.equal([...squares([u,v],h=>h.mode&&h.supply?new Map():generate(h))].length,0);
});
test('two shared changes can expose a contrast only after a different input',()=>{
  const nodes=[{values:[0],depth:0},{values:[1],depth:1}];
  const project=([x],h)=>[Number(x&&h.mode&&h.keep&&h.supply)];
  const r=jointWitness(nodes,laws,{u,v,both},project);
  assert(r.separate&&r.triple&&r.silent);
  assert.deepEqual(r.controls,[[0],[0],[0]]);
  assert.deepEqual(r.result,[[0],[1]]);
  const missing=(x,h)=>h.mode&&h.keep&&!h.supply?undefined:project(x,h);
  assert.equal(jointWitness(nodes,laws,{u,v,both},missing),undefined);
  const single=(x,h)=>[Number(h.mode&&h.keep)];
  assert.equal(jointWitness(nodes,laws,{u,v,both},single),undefined);
});
test('a partial original input is not evidence that all three changes were needed',()=>{
  const nodes=[{values:[0],depth:0},{values:[1],depth:1}];
  const project=([x],h)=>x?[Number(h.mode&&h.keep&&h.supply)]:undefined;
  const r=jointWitness(nodes,laws,{u,v,both},project);
  assert(r);assert.equal(r.triple,false);
});
test('a lost distinction can be both deleted and recreated by a later step',()=>{
  const a={steps:[{keep:[0],acquire:[2]},{keep:[0,2],acquire:[3]}]};
  const b={steps:[{keep:[0,3],acquire:[2]},a.steps[1]]};
  const nodes=[[0,1],[1,3]].map((values,depth)=>({values,depth}));
  const samples=[{values:[0,1],law:a},{values:[1,3],law:b}];
  const r=simultaneous('retention',nodes,a,b,interventions('retention',samples,0));
  assert(r.triple);assert.equal(r.separate,undefined);
  for(const n of nodes)assert.deepEqual(derive('retention',n.values,a),derive('retention',n.values,b));
});
