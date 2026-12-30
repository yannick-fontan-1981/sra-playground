import test from 'node:test';
import assert from 'node:assert/strict';
import {PaidInquiry,reassign} from '../../src/gsa/factors/paid-inquiry.mjs';
import {describeMenu} from '../../src/gsa/factors/consequence-questions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {pack} from '../../scripts/unified/compile-action-roles.mjs';
import {edition} from '../../src/gsa/factors/editions.mjs';

const s=scan(Array.from({length:8},()=>Array(8).fill(0)));
const menu=[1,2,3,4],actions=menu.map(d=>({d}));
const survey=describeMenu(s,actions);
const plan=i=>({command:actions[i],relation:'response',utility:.5});
const world=labels=>[pack({survey,effects:labels.map(n=>({facts:n?['visible change']:[],
  count:n,active:n,pixels:n*.2,pigments:n*2}))})];
const models=[world([0,0,1,0]),world([1,1,0,0]),world([1,1,0,0])];
const choose=(r,guard=false)=>r.decide(s,menu,plan(1),[plan(1),plan(2)],c=>c,()=>false,guard);
function learn(params={}){
  const r=new PaidInquiry({models,apply:true,...params});
  r.observe(s,actions[0],s,false,false,menu);
  return r;
}
test('a previous question can displace the unconditioned preference before trying another action',()=>{
  const r=learn(),p=choose(r);
  assert.deepEqual(p.choice.command,actions[2]);assert(p.proof.comparison.emerging);
  assert.equal(r.stats.used,1);assert.equal(r.stats.checked,0);
  r.observe(s,actions[2],s,false,false,menu);assert.equal(r.stats.checked,1);
  assert.equal(r.stats.quiet,1);r.observe(s,actions[0],undefined,true,true,menu);
  assert.equal(r.stats.outcome,1);assert.equal(choose(r),undefined);
  assert.equal(choose(learn({control:true})),undefined);
  assert.equal(choose(learn(),true),undefined);
  assert.equal(choose(learn({apply:false})),undefined);
});
test('do not reward another agent for an unexecuted command, a repeated test or a restoration',()=>{
  const r=learn();assert(choose(r));
  r.observe(s,actions[0],undefined,true,true,menu);assert.equal(r.stats.credited,0);assert.equal(r.stats.interrupted,1);
  const other=learn();assert.equal(other.decide(s,menu,plan(0),[plan(1)],c=>c,()=>false),undefined);
  other.clear(true);assert.equal(choose(other),undefined);assert.equal(other.stats.reset,1);
});
test('do not use a lexical tie to replace an action or discard stronger evidence',()=>{
  const ranks=[.3,.7,.7].map(p=>({'before/active':1-p,'permission/active':p}));
  assert.equal(reassign([plan(1),plan(2),plan(3)],ranks),undefined);
  assert.equal(reassign([plan(1),{...plan(2),utility:-1}],ranks.slice(0,2)),undefined);
  assert(!edition('factoredcreditagreement').readPaid);
  assert(edition('factoredusepaid').readPaid);assert(edition('factoredmixedpaid').mixedPaid);
});
test('compilation strips source identifiers, old and later choices and addresses',()=>{
  const t=pack({...models[0][0],code:'hidden',i:55,preceding:{},other:[1,2],label:1});
  assert.deepEqual(Object.keys(t),['survey','effects']);
  assert(!JSON.stringify(t).includes('hidden'));
});
