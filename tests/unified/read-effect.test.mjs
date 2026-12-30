import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ReadEffect} from '../../src/gsa/factors/read-effect.mjs';
import {edition} from '../../src/gsa/factors/editions.mjs';

const pic=(...dots)=>{
  const r=Array.from({length:13},()=>Array.from({length:17},()=>0));
  for(const [x,y,t]of dots)r[y][x]=t;
  return scan(r);
};
const click=(x,y=3)=>({d:6,p:[x,y]});
const empty=pic(),a=pic([5,3,1]),b=pic([5,3,1],[7,3,2]),c=pic([5,3,1],[7,3,2],[11,3,1]);
const plan={command:click(2),relation:'responseTo'},fresh=()=>false;
function primed({agreement=false,...config}={}){
  const m=new ReadEffect({apply:true,...config});
  m.observe(empty,click(1),a,false,true);
  m.observe(a,click(7),b,false,true);
  m.boundary();
  m.observe(b,click(agreement?7:4),c,false,true);
  return m;
}
function idle(m){
  m.observe(c,click(14),c,false,false);m.observe(c,click(15),c,false,false);return m;
}
test('an earlier change can still nominate after two silent trials',()=>{
  const m=primed();
  assert.equal(m.ask(c,[6],plan,6,fresh),undefined);
  idle(m);
  const q=m.ask(c,[6],plan,4,fresh);
  assert.deepEqual(q.p,[13,3]);
  assert.equal(q.proof.silent,2);
  m.observe(c,q,c,false,false);
  assert.equal(m.stats.silent,1);
  assert.equal(m.ask(c,[6],plan,3,fresh),undefined);
});
test('the two explanations can make different predictions',()=>{
  const m=idle(primed({command:true}));
  assert.deepEqual(m.ask(c,[6],plan,4,fresh).p,[10,3]);
  const n=idle(primed({consensus:true}));
  assert.equal(n.ask(c,[6],plan,4,fresh),undefined);
  assert.equal(n.stats.incompatible,1);
});
test('early proposals need both derivations and must respect the current menu',()=>{
  const m=primed({early:true,agreement:true});
  assert.equal(m.ask(c,[1],plan,4,fresh),undefined);
  assert.equal(m.ask(c,[6],plan,0,fresh),undefined);
  assert.equal(m.ask(c,[6],plan,4,()=>true),undefined);
  assert.equal(m.ask(c,[6],plan,4,fresh,false,true),undefined);
  assert.equal(m.ask(c,[6],{...plan,route:[6]},4,fresh),undefined);
  const q=m.ask(c,[6],plan,4,fresh);
  assert(q.proof.agreement&&q.proof.immediate);
  m.observe(c,q,undefined,true,true);
  assert.equal(m.stats.earned,1);
  assert.equal(m.memory.previous,undefined);
});
test('an issued proposal differs from an opportunity or an interrupted one',()=>{
  const m=idle(primed({apply:false}));
  assert.equal(m.ask(c,[6],plan,4,fresh),undefined);
  assert.equal(m.stats.accepted,1);assert.equal(m.stats.stepped,0);
  const n=idle(primed());n.ask(c,[6],plan,4,fresh);
  n.observe(c,click(12),undefined,true,true);
  assert.equal(n.stats.interrupted,1);assert.equal(n.stats.earned,0);
});
test('recovery breaks temporal scope yet retains reusable relations',()=>{
  const m=idle(primed());
  const count=m.memory.lessons.length;
  const q=m.ask(c,[6],undefined,4,fresh,true);
  assert(q);m.boundary(true);
  assert.equal(m.stats.interrupted,1);
  assert.equal(m.memory.lessons.length,count);
  assert.equal(m.ask(c,[6],undefined,4,fresh,true),undefined);
});
test('an immediate response and later progress are distinct',()=>{
  const m=idle(primed());
  const q=m.ask(c,[6],undefined,4,fresh,true);
  m.observe(c,q,b,false,true);m.observe(b,click(12),undefined,true,true);
  assert.equal(m.stats.visible,1);assert.equal(m.stats.earned,0);
  assert.equal(m.stats.laterCredit,1);
});
test('the incumbent and isolated arms retain their own scopes',()=>{
  assert(!edition('factoredcreditagreement').studyOperand);
  const study=edition('factoredstudyoperand'),joint=edition('factoredearlyoperand');
  assert(study.studyOperand&&!study.applyOperand);
  assert(joint.studyOperand&&joint.applyOperand&&joint.earlyOperand&&joint.agreeOperand);
  assert(!joint.inputOperand);
});
