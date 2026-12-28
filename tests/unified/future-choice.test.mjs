import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';
import {nextContext,experience,votes,remember} from '../../src/gsa/factors/conditions.mjs';
import {Forecaster} from '../../src/gsa/factors/forecaster.mjs';
import {FutureChoice,divergence,variations} from '../../src/gsa/factors/future-choice.mjs';

const binding={f:'action',d:1,last:{x:false},older:{x:true},operands:'o',place:'p',pre:'before',
  tests:[{name:'x',used:true,probability:.99}]};
const options=[{id:'u',utility:1,forecast:{b:binding}},{id:'v',utility:.94,forecast:{b:{...binding,d:2}}}];
function forecast(t,context){
  if(!context)return {x:t.id==='v' ? .9 : .1,y:t.id==='u' ? .2 : .1};
  return {y:context.last.x&&t.id==='v' ? .9 : .1};
}
const solve=(q,plans=options,f=forecast,left=3)=>q.compare(plans,left,t=>t.id,()=>false,f);
test('only the new policy can intervene and removal restores the reference',()=>{
  const ref=configuration('factoredrivalgoals');
  assert.deepEqual(configuration('factoredfuturechoice'),{...ref,futureChoice:true});
  assert.deepEqual(configuration('factoredfuturechoicewithoutprojectiontrial'),ref);
  assert.deepEqual(configuration('factoredpossibleuses'),{...ref,possibleUses:true});
  assert(supportedPolicy('counted-factoredfuturechoice'));
});
test('all polarities and both orders of the alternatives represent the same prospective distinction',()=>{
  for(const a of [.08,.92])for(const flip of [false,true]){
    const output=flip?[1-a,a]:[a,1-a];
    const d=divergence([a,a,...output]);
    assert.equal(d.responding,+!flip);
    assert(Math.abs(d.worth-.84)<1e-10);
  }
  for(const v of [[.9,.1,.9,.1],[.1,.1,.9,.9],[.4,.4,.5,.8],[.2,.2,undefined,.9],[.1,-1,.9,.2]])
    assert.equal(divergence(v),undefined);
  assert.deepEqual(variations({x:.3,b:.5,y:.8},{x:.9,b:.2,y:.7}),{
    common:{y:true},choices:[{name:'x',expected:true,support:.4}]});
});
test('an imagined context has no external test results, writes no experience and advances time exactly once',()=>{
  const x=nextContext(binding,'preparing',{x:true});
  assert.equal(x.pre,'preparing');assert.equal(x.earlier,'before');
  assert.deepEqual(x.older,binding.last);assert.equal(x.tests,undefined);
  assert.equal(binding.tests.length,1);assert.equal(binding.last.x,false);
  const f=new Forecaster();
  const empty=structuredClone(f.memory);
  f.slate(x,{d:x.d});
  assert.deepEqual(f.memory,empty);
  const old=experience();
  remember(old,x,{shifted:true});
  const v=structuredClone(old);assert(votes(old,x,'shifted')[0]>0);assert.deepEqual(v,old);
});
test('re-evaluate the prospective recipient, never force it on renewed dissent',()=>{
  const t=new FutureChoice();
  const r=solve(t);
  assert.equal(r.choice.id,'v');assert.equal(r.proof.recipient,'v');
  assert.equal(r.proof.change.name,'x');assert.equal(r.proof.answer,'y');
  assert(!solve(t,options,forecast,1));
  const initial=t.observe('v',{x:true},false,'earlier',r.proof);
  assert.equal(initial.matched,true);
  assert(!solve(t));
  assert(!solve(t,[options[0]]));
  const next=solve(t,options,()=>({y:.9}),1);
  assert.equal(next.choice.id,'v');assert.equal(next.proof.stage,'measure');
  assert.equal(t.observe('v',{y:false},false,'next',next.proof).matched,false);
  assert.equal(t.counts.refuted,1);assert.equal(t.counts.reordered,1);
  assert(!t.pending);
});
test('an uncertain, costly, interrupted or unsupported contrast gives no evidence for a transition',()=>{
  const q=new FutureChoice();
  const r=solve(q);
  assert(!solve(q,[{...options[0],route:[1]},options[1]]));
  assert(!solve(q,[options[0],{...options[1],utility:0}]));
  assert(!solve(q,options,()=>({y:.7})));
  assert(!solve(q,[options[0],{...options[1],forecast:{b:{...binding,f:'different'}}}]));
  q.observe('v',{},false,'a',r.proof);assert.equal(q.counts.unknown,1);assert(!q.pending);
  q.observe('v',{x:true},false,'b',r.proof);q.interrupt();
  assert(!q.pending);assert.equal(q.counts.interrupted,1);
  q.observe('v',{x:true},false,'c',r.proof);
  assert.equal(q.observe('v',{y:true},true,'d').matched,null);
  assert.equal(q.counts.verified,0);assert.equal(q.counts.credit,1);
});
