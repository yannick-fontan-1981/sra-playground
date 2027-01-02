import assert from 'node:assert/strict';
import {test} from 'node:test';
import {streams} from '../../scripts/unified/relational/changing-obligations.mjs';
import {courses,reserve,bundle} from '../../scripts/unified/relational/forecast-school.mjs';
import {environment as limits} from '../../scripts/unified/relational/useful-missions.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {laboratory,foresee} from '../../src/gsa/knowledge/common/prospective-classes.mjs';
import {firstLook,prepareInquiry} from '../../src/gsa/knowledge/common/prospective-inquiry.mjs';

const data=streams(),groups=courses(data);
function learn(group){
  const lab=laboratory();
  let last;
  for(const [t,[a,b]]of group){
    const ledger=session();
    const issue=ledger.call(c=>firstLook(t.memory,a.sample,limits,c).issue);
    last=ledger.call(c=>lab.observe(issue,firstLook(t.memory,b.sample,limits,c).issue,c));
    assert.equal(ledger.cost().cuts,0);
  }
  return last.rule;
}
const rule=learn(groups.xy);
const run=(t,options={},r=rule)=>prepareInquiry(t.memory,t.pre.sample,limits,r,options).start();
test('the reader cannot import the order of tasks or the private laws',()=>{
  const {manifest}=bundle();
  const files=manifest.listing.map(([k])=>k);
  assert(files.some(v=>v.endsWith('/descriptive-classes.mjs')));
  assert(files.every(v=>v.endsWith('/prospective-reader.mjs')||v.startsWith('src/gsa/knowledge/common/')));
  assert.equal(data.length,24);
  assert.equal(data.filter(reserve).length,16);
  assert.equal(Object.keys(groups).filter(k=>k.startsWith('omit')).length,8);
  for(const t of data){
    assert.notDeepEqual(t.later.sample,t.pre.sample);
    assert.equal(t.pre.sample.hold.people,7);
    assert.equal(t.later.sample.hold.people,9);
  }
});
test('two regimes falsify a rule induced with only one regime',()=>{
  const early=learn(groups.xy.slice(0,4));
  const t=data.find(v=>v.grace&&v.spare);
  assert.equal(early.need.support[0].law,'partition');
  assert.equal(rule.need.support[0].law,'predicate');
  assert(run(t,{},early).proposal);
  assert(!run(t).proposal);
  assert(!JSON.stringify(rule).match(/offers|frames|answer|authority|sample|observations|mask/));
  const alt=learn(groups.yx);
  for(const u of data){
    const q=run(u);
    assert.equal(!!q.proposal,u.matters);
    assert.deepEqual(q.proposal,run(u,{},alt).proposal);
    assert.equal(q.cost.cuts,0);
    assert.equal(q.cost.spent.probes,+u.matters);
    assert.equal(q.cost.calls,1);
    assert(q.cost.peak<=32);
  }
});
test('out of scope, missing, inconsistent or malformed summaries cannot authorize a probe',()=>{
  const t=data[2],q=run(t);
  assert(q.proposal);
  assert(!run(t,{inherited:true}).proposal);
  assert(!run(t,{},null).proposal);
  for(const change of [
    r=>r.axis='identity',r=>r.fixed.strength='individual',r=>r.names.reverse(),
    r=>r.blocked=[null],r=>r.need.support[0].conditions=null,
    r=>r.need.support[0].conditions[0].left=['question'],
    r=>r.effect.support[0].labels=[0,100],r=>r.examples=[],
    r=>r.effect.support[1].labels.reverse()
  ]){
    const x=structuredClone(rule);
    change(x);
    assert(!run(t,{},x).proposal);
  }
  const ledger=session();
  const value=ledger.call(c=>{c.assess(32,0);return foresee(rule,q.trace.issue,c)});
  assert.equal(value,undefined);
  assert(ledger.cost().cuts>0);
});
test('a reversal within one observed class blocks exactly its own context',()=>{
  const revision=learn(groups.conflict);
  assert.equal(revision.blocked.length,1);
  const veto=[];
  for(const [i,t]of data.entries()){
    const q=run(t,{},revision);
    if(q.trace.estimate?.reason==='contradicted-context'){
      veto.push(i);
      assert(!q.proposal);
    }else assert.deepEqual(q.proposal,run(t).proposal);
  }
  assert.deepEqual(veto,[2,6,10]);
});
test('the inferred partition can change which experiment is attempted',()=>{
  const t=data.find(v=>v.grace&&!v.spare);
  const q=run(t),now=run(t,{followCurrent:true});
  assert.notDeepEqual(q.proposal,now.proposal);
  assert.deepEqual(q.response,now.response);
  const waived=run(t,{withhold:true});
  assert.deepEqual(waived.trace.withheld,q.proposal);
  assert(!waived.proposal);
  assert.deepEqual(waived.cost,{...q.cost,spent:{...q.cost.spent,investigations:0,probes:0}});
  const agent=prepareInquiry(t.memory,t.pre.sample,limits,rule);
  assert.throws(()=>agent.receive('yes'));
  assert(agent.start().proposal);
  assert.throws(()=>agent.start());
  const next=agent.receive('yes');
  assert.equal(next.cost.calls,2);
  assert.equal(next.cost.spent.probes,1);
  assert.throws(()=>agent.receive('no'));
});
test('reordering the latent alternatives changes the indices, not the intended question',()=>{
  for(const t of data.filter(t=>t.matters)){
    const m=structuredClone(t);
    m.memory.maintain.reverse();
    const r=run(m),s=run(t);
    assert.deepEqual(r.trace.estimate.wanted,s.trace.estimate.wanted.slice().reverse());
    assert.deepEqual(r.proposal,s.proposal);
  }
});
