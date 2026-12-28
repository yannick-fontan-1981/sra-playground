import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {DeferredUses} from '../../src/gsa/factors/deferred-uses.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';

const pair=(a,b)=>({x:a,y:b});
const names=['x','y'];
const options=[
  {id:'first',utility:1,p:pair(.95,.05)},
  {id:'other',utility:.96,p:pair(.94,.95)}
];
const ask=(l,remaining=4,plans=options)=>l.compare(plans,remaining,t=>t.id,()=>false,t=>t.p);
function evidence(delay){
  const v=new DeferredUses(names);
  function note(features,credit,ref){
    v.interrupt();
    v.observe('source',features,false,ref+'/input');
    for(let i=1;i<delay;i++)v.observe('gap',{},false,ref+'/'+i);
    v.observe('recipient',credit?undefined:{},credit,ref);
  }
  note(pair(false,true),false,'left');
  note(pair(true,false),false,'right');
  assert.equal(ask(v),undefined);
  note(pair(true,true),true,'together');
  return {v,note};
}
test('the deferred trial and its withdrawal are distinct from the immediate trial',()=>{
  const old=configuration('factoredrivalgoals');
  assert.deepEqual(configuration('factoreddeferreduses'),{...old,deferredUses:true});
  assert.deepEqual(configuration('factoreddeferreduseswithoutdelayedends'),old);
  assert.deepEqual(configuration('factoredpossibleends'),{...old,possibleEnds:true});
  assert(supportedPolicy('counted-factoreddeferreduses'));
});
test('each allowed delay is inferred without a designated winning operation or preassigned timing',()=>{
  for(const d of [1,2,3]){
    const {v}=evidence(d);
    const q=ask(v);
    assert.equal(q.proof.delay,d);assert.equal(q.proof.recipient,'recipient');
    assert.equal(q.choice.id,'other');
    assert.equal(ask(v,d),undefined);
    assert.equal(ask(v,4,[{...options[0],route:[1,2]},options[1]]),undefined);
    const step=v.observe('source',pair(true,true),false,'actual',q.proof);
    assert(step.realized);assert.equal(v.counts.atTerm,0);
    for(let i=1;i<d;i++)v.observe('gap',{},false,'between/'+i);
    assert.equal(v.counts.atTerm,0);
    const receipt=v.observe('recipient',undefined,true,'paid');
    assert.deepEqual(receipt.adjudicated,[{source:'actual',same:true,credit:true}]);
    assert.equal(v.counts.creditAtTerm,1);
  }
});
test('a deferred explanation is defeasible, never marks an erased final frame as an effect',()=>{
  const {v,note}=evidence(2);
  const trial=ask(v);
  assert(trial);
  const unknown=v.observe('source',undefined,true,'missing',trial.proof);
  assert.equal(unknown.realized,null);assert.equal(v.promises.length,0);
  note(pair(true,true),false,'counterexample');
  assert(!ask(v));
});
test('a restoration cuts time, retains prior evidence locally, and no memory enters another learner',()=>{
  const {v}=evidence(3);
  v.observe('source',pair(true,true),false,'a',ask(v).proof);
  v.interrupt();assert.equal(v.counts.broken,1);
  assert(!v.history.length);assert(ask(v));
  const other=new DeferredUses(names);
  assert(!ask(other));assert.equal(other.bank.size,0);
  other.observe('source',pair(true,true),false,'b');
  other.interrupt();
  other.observe('recipient',undefined,true,'c');
  assert(other.bank.get('recipient').every(t=>t.positives.length===0));
});
