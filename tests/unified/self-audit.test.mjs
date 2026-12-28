import test from 'node:test';
import assert from 'node:assert/strict';
import {SelfAudit} from '../../src/gsa/factors/self-audit.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {AccessChanges} from '../../src/gsa/factors/access-changes.mjs';
import {aggregateOnly} from '../../scripts/unified/graduate-test.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';

const menu=['a','b','c'].map(id=>({id,utility:1,forecast:{b:{f:'u',last:{},pre:'p'}}}));
const id=t=>t.id;
function predict(t,b){
  if(!b)return {x:.9,y:.1,z:.2};
  return {x:.9,y:b.last.x&&t.id!=='c'?(t.id==='a'?.99:.85):.1,z:b.last.x&&t.id==='c'?.8:.2};
}
const trial=(agent,options=menu,tried=()=>false,left=2)=>agent.compare(options,left,id,tried,predict);
function prepare(agent,options=menu){
  const {choice,proof}=trial(agent,options);
  assert.equal(proof.recipient,'a');
  agent.observe(choice.id,{x:true},false,'image',proof);
  return proof;
}
test('the off switch restores U252 and the candidate is recognized by the examiner',()=>{
  assert(supportedPolicy('counted-factoredselfaudit'));
  assert.deepEqual(configuration('factoredselfauditwithoutselfaudit'),configuration('factoredaccesschanges'));
  assert.deepEqual(configuration('factoredselfauditwithoutaccesscontrast'),configuration('factoredrivalgoals'));
  assert(configuration('factoredselfaudit').selfAudit);
  const a=trial(new AccessChanges()),b=trial(new SelfAudit());
  const {alternatives,...proof}=b.proof;
  assert.deepEqual(a.proof,proof);
  assert.deepEqual(alternatives.map(t=>[t.recipient,t.feature]),[['b','y'],['c','z']]);
});
test('an absent instrument triggers a different precommitted experiment, only its prediction learns',()=>{
  const agent=new SelfAudit();
  prepare(agent);
  trial(agent,[menu[2]]);
  const r=agent.observe('c',{y:false,z:true},false,'result');
  assert.equal(r.audit.reason,'absent');
  assert.equal(r.audit.feature,'z');
  assert.equal(agent.audit.otherQuestion,1);
  assert(!agent.reliability.has('u/y'));
  assert.equal(agent.reliability.get('u/z').n,1);
  assert.equal(agent.counts.measured,1);
});
test('a later ranking changes after a missed target and never retries a disallowed command',()=>{
  const agent=new SelfAudit();
  prepare(agent,menu.slice(0,2));
  agent.observe('b',{y:false},false,'result');
  assert.equal(agent.audit.bypassed,1);
  assert.equal(agent.audit.recovered,1);
  prepare(agent,menu.slice(0,2));
  const retry=trial(agent);
  assert.equal(retry.choice.id,'b');
  agent.observe('b',{y:true},false,'again',retry.proof);
  assert.equal(agent.audit.reranked,1);
  prepare(agent,menu.slice(0,2));
  assert.equal(trial(agent,menu,t=>t.id==='b'),undefined);
  agent.interrupt();
  assert.equal(agent.pending,undefined);
  assert.equal(agent.review,undefined);
  assert.equal(new SelfAudit().coverage.size,0);
});
test('missing, unrelated or terminal responses cannot update any response model',()=>{
  for(const [recipient,facts,credit] of [['c',{y:true},false],['d',{y:true},false],['b',{y:true},true],['a',null,false]]){
    const a=new SelfAudit();
    prepare(a);
    a.observe(recipient,facts,credit,'result');
    assert.equal(a.counts.measured,0);
    assert.equal(a.reliability.size,0);
    assert.equal(a.audit.abstained,1);
    if(credit||!facts)assert.equal(a.coverage.size,0);
  }
});
test('masked diagnostics retain only aggregate counters',()=>{
  const a=new SelfAudit();
  prepare(a);
  a.observe('d',{y:true},false,'private');
  const r={learning:{selfAudit:{...a.audit,raw:'private'}}};
  const result=aggregateOnly([r,r],2);
  assert.equal(result.selfAudit.losses,2);
  assert(!JSON.stringify(result).includes('private'));
  assert.throws(()=>aggregateOnly([r],2));
});

test('withdrawing the history leaves the precommitted branches and their reliability intact',()=>{
  assert(supportedPolicy('counted-factoredselfauditwithoutreadhistory'));
  assert.deepEqual(configuration('factoredselfauditwithoutreadhistory'),
    {...configuration('factoredselfaudit'),forgetCoverage:true});
  const a=new SelfAudit();
  a.forgetCoverage=true;
  prepare(a,menu.slice(0,2));
  a.observe('b',{y:false},false,'result');
  assert.equal(a.audit.recovered,1);
  assert.equal(a.reliability.get('u/y').n,1);
  prepare(a,menu.slice(0,2));
  assert.equal(trial(a,menu.slice(0,2)),undefined);
  assert(!a.review.learned);
});
