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
  const h={origin:'control',area:{cells:members,get:([i,j])=>j===0?members[i]:undefined},x,supported:true,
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
import {Relations,TransferredCredit,analogueShape} from '../../src/gsa/factors/credit-transfer.mjs';
test('Only the relationship crosses a boundary. Uncertain and contradictory histories abstain',()=>{
  const shape=[['unit','uncovered'],['display','cell']];
  const m=new Relations(),origin=Symbol(),other=Symbol();
  assert(!m.predict(other,shape));
  m.acquire(origin,shape,true);
  assert.equal(m.predict(origin,shape),undefined);
  assert.equal(m.predict(other,[['unit','covered'],['display','cell']]),undefined);
  assert.equal(m.predict(other,shape),true);
  m.acquire(origin,shape,false);
  assert.equal(m.predict(other,shape),undefined);
  m.invalidate(shape);
  assert.equal(m.predict(other,shape),undefined);
});
test('A first exposure is inadequate, a validated local generalization can be projected and revoked in a new scene',()=>{
  const memory=new Relations(),current=group(),second=group();
  current.t.inherited=new TransferredCredit(memory,memory.counts);
  second.t.inherited=new TransferredCredit(memory,memory.counts);
  const {t,h,a,b,c,d}=current;
  t.countAfter(h,a,b.source,1,0,2);
  assert.equal(memory.store.length,0);
  const prediction=current.project().rules.get(c);
  t.countAfter(h,c,d.source,3,2,4,prediction);
  assert.equal(memory.store.length,1);
  const borrowed=second.project().rules.get(second.c);
  assert(borrowed.borrowed);
  second.t.countAfter(second.h,second.c,second.d.source,1,0,1,borrowed);
  assert.equal(memory.counts.disproved,1);
  assert(!second.project().rules.size);
  assert.equal(second.trace.visits.size,0);
});
test('Independent direction checks allow a useful transition when its opposite has no landing',()=>{
  for(const oneSided of [true,false]){
    const field=group();
    const {t,a,b,c,d,h}=field;
    const memory=new Relations();
    t.inherited=new TransferredCredit(memory,memory.counts,{oneSided});
    a.core={vector:[-1,0]};b.core={vector:[1,0]};
    c.core={vector:[0,1]};d.core={vector:[1,0]};
    assert(t.countAfter(h,a,c.source,1,0,2));
    const {rules,laws}=field.project();
    assert.equal(!!rules.get(c),oneSided);
    assert.equal(!!laws.get(d.id).blocked,oneSided);
    if(oneSided)assert.deepEqual(rules.get(c).landing,field.e.source);
  }
});
test('A new forecast is counted separately from the immediate arrival and the confirmed second effect',()=>{
  const memory=new Relations(),u=group();
  const {h,t,c,d}=u;
  t.inherited=new TransferredCredit(memory,memory.counts);
  memory.acquire(Symbol(),analogueShape(c,d),false);
  const proof={...u.project().rules.get(c),index:0};
  t.use([proof]);
  assert.equal(memory.counts.joint,0);
  t.countAfter(h,c,d.source,1,0,2,proof);
  t.record(h,c,d.source,proof);
  assert.equal(memory.counts.joint,1);assert.equal(memory.counts.location,1);
  assert.equal(memory.counts.used,1);
});
import {retentionCounts} from '../../src/gsa/factors/credit-transfer.mjs';
import {recheckCounts,affectedBy} from '../../src/gsa/factors/revisit-relation.mjs';
test('A previously admitted person can connect to a fresh one without generating an extra visit',()=>{
  for(const rev of [true,false]){
    const {t,project,h,a,b,c,d,trace}=group();
    t.inherited=new TransferredCredit(undefined,retentionCounts(),{oneSided:true});
    t.rechecks=recheckCounts();
    t.countAfter(h,a,b.source,1,0,2);
    t.record(h,a,b.source);
    a.pattern='b';d.pattern='a';
    const current=[a,b,c,d].map(t=>({place:t.source.join(','),kind:t.pattern}));
    assert.deepEqual(affectedBy(current,'1,0'),['1,0','3,0']);
    const from=rev?a:c,to=rev?c:a;
    const {rules,laws}=project();
    const event=rules.get(from);
    assert.equal(event.status,'rebound');assert.equal(event.increment,1);
    assert.deepEqual(event.landing,to.source);
    assert.equal(transition({at:0,flags:0n},{to:from.id},laws).state.at,to.id);
    t.countAfter(h,from,to.source,2,2,3,event);
    assert.equal(trace.visits.size,3);
    assert.equal(t.rechecks.verified,1);
    assert.equal(project().rules.get(from).increment,0);
  }
});
test('Recalculation of current links neither keeps stale partners nor marks a predicted benefit as acquired',()=>{
  const {t,project,h,a,b,c,d,trace}=group();
  t.inherited=new TransferredCredit(undefined,retentionCounts());t.rechecks=recheckCounts();
  t.countAfter(h,a,b.source,1,0,2);
  t.record(h,a,b.source);
  a.pattern='b';
  assert(!project().rules.get(a));
  d.pattern='a';
  const choice=project().rules.get(a);
  assert(choice.changed);
  assert(!t.countAfter(h,a,c.source,2,2,2,choice));
  assert.equal(trace.visits.size,2);
  assert.equal(t.rechecks.rejected,1);
  assert(!project().rules.get(a));
});
test('A second interpretation learns a shared observation without claiming a rescue or posting a second visit',()=>{
  const {t,h,a,b,c,d,trace,project}=group();
  assert.equal(t.countAfter(h,a,b.source,2,0,2),undefined);
  assert.equal(t.rules.size,0);
  const q=t.countAfter(h,a,b.source,2,0,2,undefined,true);
  assert.equal(q.units,2);assert.equal(t.credits.recovered,0);
  assert.equal(trace.visits.size,0);
  for(const id of q.addresses)trace.visits.add(id);
  assert.equal(trace.visits.size,2);
  assert.equal(project().relays.get(c),d);
});
