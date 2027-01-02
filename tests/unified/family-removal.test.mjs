import test from 'node:test';
import assert from 'node:assert/strict';
import {families,gate,withdraw} from '../../scripts/unified/readiness/family-removal.mjs';

const persistent={};
class Memory {constructor(input){this.input=input;this.map=new Map()}}
class Counter{constructor(tree){this.tree=tree;this.count=0}}
class Access{constructor(prior,purposes,options){Object.assign(this,{prior,purposes,options})}}
function source(){
  const a={courses:{},pursuit:{},memory:new Memory(),prospects:new Memory(),
    meanings:{local:new Counter(undefined),transferred:new Counter(persistent),filled:[1]},
    credits:new Map([[0,1]]),evidence:new Map([[2,3]]),space:new Access(persistent,'cooperate',{}),
    transmitted:{},inferences:{local:[],lessons:persistent},budget:{walks:2},options:{},costs:74};
  a.meanings.local.count=3;return a;
}
test('The intervention can occur only after the first earned credit',()=>{
  const a=source(),g=gate(['courses']);
  const retained=a.pursuit,old=a.courses;
  g.enter(a);g.observe(false);g.enter(a);
  assert.equal(a.courses,old);assert.throws(()=>g.report());
  g.observe(true);g.enter(a);assert.equal(g.report().at,3);
  assert.equal(a.courses,undefined);assert.equal(a.pursuit,retained);
  const next=a.courses={};g.enter(a);g.observe(true);g.enter(a);
  assert.equal(a.courses,next);
});
test('The union retains original priors, resource rights and role references',()=>{
  const a=source(),key=a.meanings,budget=a.budget;
  assert.deepEqual(withdraw(a,families),families);
  assert.equal(a.meanings,key);assert.equal(key.local.count,0);
  assert.equal(key.transferred.tree,persistent);assert.equal(a.space.prior,persistent);
  assert.equal(a.inferences.lessons,persistent);assert.equal(a.inferences.local,undefined);
  assert.equal(a.budget,budget);assert.equal(a.budget.walks,2);
  assert.equal(a.costs,74);assert.equal(a.prospects.input,a.memory);
  assert.throws(()=>withdraw(a,['rights']));
});
