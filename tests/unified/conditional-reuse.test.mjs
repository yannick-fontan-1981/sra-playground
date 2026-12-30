import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {edition} from '../../src/gsa/factors/editions.mjs';
import {ConditionalReuse,considerReuse} from '../../src/gsa/factors/conditional-reuse.mjs';
const a={d:4},b={d:2},menu=[1,2,3,4];
function scene(x){
  const m=Array.from({length:7},()=>Array(9).fill(0));m[3][x]=1;
  return scan(m);
}
const offer=(command,utility=.5)=>({relation:'response',command,utility});
const trees={reply:{p:.2},repeat:{p:.8},inverse:{p:.3}};
function run(cfg={}){
  const r=new ConditionalReuse({trees,apply:true,...cfg});
  r.observe(scene(1),a,scene(2),false,true);
  return r;
}
function choose(r,held=b,guard=false,options=[offer(a),offer(b)]){
  return r.decide(scene(2),menu,offer(held),options,c=>c,()=>false,guard);
}
test('alternative editions preserve the baseline and the other side of the forecast',()=>{
  assert(!edition('factoredcreditagreement').forecastReuse);
  assert(edition('factoredstudyreuse').forecastReuse);
  assert(!edition('factoredstudyreuse').allowReuse);
  assert(edition('factoredcontinuereuse').allowReuse);
  assert(edition('factoredpastreuse').pastReuse);
  assert(edition('factoredchangedreuse').changedReuse);
  assert(edition('factoredoppositereuse').oppositeReuse);
});
test('repeating the measured command is conditional on the new circumstances',()=>{
  const r=run(),q=choose(r);
  assert.equal(q.choice.command,a);assert(q.proof.facts.includes('continue/same terrain'));
  assert.equal(r.stats.repeats,1);assert.equal(r.stats.checked,0);
  r.observe(scene(2),a,scene(3),false,true);
  assert.equal(r.stats.checked,1);assert.equal(r.stats.confirmed,1);
  r.observe(scene(3),b,undefined,true,true);
  assert.equal(r.stats.later,1);assert.equal(choose(r),undefined);
  assert.equal(choose(run({control:true})),undefined);
  assert.equal(choose(run({reverse:true}),a).choice.command,b);
  assert.equal(choose(run({dispute:true})).choice.command,a);
  assert.equal(choose(run({dispute:true,trees:{...trees,reply:{p:.6}}})),undefined);
});
test('do not override a protected gesture, a previous trial or a stronger option',()=>{
  const r=run();
  assert.equal(choose(r,b,true),undefined);assert.equal(choose(r,b,false,[offer(a,-4)]),undefined);
  assert.equal(r.decide(scene(2),menu,offer(b),[offer(a)],t=>t,()=>true),undefined);
  assert.equal(r.decide(scene(2),menu,{...offer(b),route:[2]},[offer(a)],t=>t,()=>false),undefined);
  r.clear(true);assert.equal(choose(r),undefined);
  const audit=run({apply:false});assert.equal(choose(audit),undefined);
  assert.equal(audit.stats.suggested,1);assert.equal(audit.stats.used,0);
  assert(!considerReuse(.5,0));assert(!considerReuse(.6,1));assert(!considerReuse(NaN,0));
});
test('unexecuted plans are not credited and a still picture stops repetition',()=>{
  const r=run();choose(r);r.observe(scene(2),b,scene(2),false,false);
  assert.equal(r.stats.checked,0);assert.equal(r.stats.interrupted,1);assert.equal(choose(r,a),undefined);
});
