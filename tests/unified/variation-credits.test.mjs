import test from 'node:test';
import assert from 'node:assert/strict';
import {extrapolationCounts} from '../../src/gsa/factors/role-composition.mjs';
import {Transit} from '../../src/gsa/factors/transit.mjs';
import {complete,transition,fluents} from '../../src/gsa/factors/completion.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {creditCounts,predictCredits,testCredits,newCreditRule,updateCredit,unseenCredit} from '../../src/gsa/factors/credit-association.mjs';
function positions(...ids){return ids.map(id=>({id,kind:'device'}))}
test('An aggregate is compatible with several causes until the number of copies differs from the number of types',()=>{
  const a=new Set(['old']);
  const x=positions('old','u','u','v'),r=predictCredits(a,x);
  assert.equal(r.copies,2);assert.equal(r.kinds,1);
  assert.equal(r.added,2);assert.equal(r.total,3);
  assert(testCredits(a,x,1,3).split);
  assert(testCredits(a,x,1,2).classOnly);
  assert(!testCredits(a,x,1,4).correct);
  assert(!testCredits(a,x,0,2));
  assert(!testCredits(a,x,1,0));
  assert.deepEqual([...a],['old']);
});
test('Validation requires a new example prepared before its outcome',()=>{
  const rule=newCreditRule();
  const review=(a,b,k=2)=>testCredits(new Set(),positions(a,b),0,k);
  assert(!unseenCredit(rule,[1,2]));
  assert.equal(updateCredit(rule,review(1,2)),'example');
  assert.equal(updateCredit(rule,review(2,1),true),'repeat');
  assert(!unseenCredit(rule,[2,3]));assert(unseenCredit(rule,[3,4]));
  assert.equal(updateCredit(rule,review(3,4),true),'tested');
  assert(!unseenCredit(rule,[4,5]));
  assert.equal(updateCredit(rule,review(5,6,1),true),'rejected');
  assert(!unseenCredit(rule,[7,8]));
});
function group(noCreditExport=false){
  const members=['','a','a','b','b','c','c',''].map((pattern,id)=>
    ({pattern,id,source:[id,0],p:[id,0]}));
  const [x,a,b,c,d,e,f,y]=members;
  const related=members.slice(1,7),obligations=new Set(related.map(t=>t.source.join(',')));
  const trace={visits:new Set(),obligations,step:2};
  const h={origin:'control',area:{cells:members,get:([i])=>members[i]},x,supported:true,
    reading:{trace,related}};
  const t=new Transit(extrapolationCounts(),{noCreditExport},creditCounts());
  const project=()=>{
    const pool=fluents(),laws=new Map(),relays=new Map();
    complete(pool,laws,related.slice(2).map(t=>t.id),y.id);
    const rules=t.mount(h,laws,relays,0n,pool);
    return {pool,laws,relays,rules};
  };
  return {t,project,h,x,a,b,c,d,e,f,y,trace};
}
test('One public counter can qualify an unrelated pair for simulation but does not grant actual visits in advance',()=>{
  const {t,project,h,a,b,c,d,e,f,y,trace}=group();
  assert.equal(project().rules.size,0);
  const m=t.countAfter(h,a,b.source,1,0,2);
  assert(m.split);assert(!m.transfer);
  assert.equal(trace.visits.size,2);
  const {laws,rules,relays}=project(),forecast=rules.get(c);
  assert.equal(forecast.status,'transferred');
  assert.equal(relays.get(c),d);
  assert.equal(trace.visits.size,2);
  const s=transition({at:0,flags:0n},{to:c.id},laws).state;
  assert.equal(s.at,d.id);
  assert(!transition(s,{to:y.id},laws));
  const w=transition(s,{to:e.id},laws).state;
  assert(transition(w,{to:y.id},laws));
  assert.equal(trace.visits.size,2);
  const r=t.countAfter(h,c,d.source,3,2,4,forecast);
  assert(r.transfer);assert.equal(trace.visits.size,4);
  assert(!t.countAfter(h,e,f.source,5,4,5,rules.get(e)));
  assert.equal(trace.visits.size,4);assert.equal(t.credits.failed,1);
  assert.equal(project().rules.size,0);
});
test('Wrong position, missing evidence and withdrawal rule out unearned transfer',()=>{
  const {t,h,project,trace,a,b,c,d}=group();
  assert(!t.countAfter(h,a,b.source,1,0,3));
  assert.equal(trace.visits.size,0);
  t.countAfter(h,a,b.source,1,0,2);
  t.countAfter(h,c,a.source,3,2,4,project().rules.get(c));
  assert.equal(t.credits.failed,1);assert.equal(trace.visits.size,2);
  assert(!project().rules.has(c));assert(!project().rules.has(d));
  const control=group(true);
  control.t.countAfter(control.h,control.a,control.b.source,1,0,2);
  assert.equal(control.trace.visits.size,2);assert.equal(control.project().rules.size,0);
  assert(configuration('factoredcopycredits').distinctCopies);
  assert(!configuration('factoredcopycreditswithoutcopycredits').distinctCopies);
  assert(configuration('factoredcopycreditswithoutredirectcreditexport').noCreditExport);
});
