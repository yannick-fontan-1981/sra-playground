import {test} from 'node:test';
import assert from 'node:assert/strict';
import {teach,attempt} from '../../src/gsa/knowledge/common/service-session.mjs';
import {recall} from '../../src/gsa/knowledge/common/induce-services.mjs';
import {equivalentHere} from '../../src/gsa/knowledge/common/compose-services.mjs';
import {syllabus,rules} from '../../scripts/unified/relational/prior-receipts.mjs';
import {quality,tasks} from '../../scripts/unified/relational/service-workshop.mjs';
import {bill,samples,group} from '../../scripts/unified/relational/service-trials.mjs';

const rows=tasks(),{examples}=syllabus(),clocks=rules('maintain'),sources=rules('allocate');
const memory=v=>teach(examples(v.a,v.b)).memory;
const specimen=(b,label='chain')=>rows.find(r=>r.b===b&&r.label===label);
const answer=(b,label,control)=>{const v=specimen(b,label);return attempt(memory(v),v.sample,control)};

test('recover all and only compatible laws from other receipts, regardless of order',()=>{
  assert.equal(group(rows).length,33);
  assert.equal(new Set(rows.map(v=>v.a)).size,24);
  assert.equal(new Set(rows.map(v=>v.b)).size,28);
  for(const [v]of group(rows)){
    const prior=examples(v.a,v.b);
    const {state,memory:m,cost}=teach(prior);
    assert.equal(state,'consistent');
    assert.deepEqual(m,{allocate:[sources[v.a]],maintain:v.clocks.map(k=>clocks[k])});
    assert.deepEqual(m,teach(prior.toReversed()).memory);
    assert.equal(cost.calls,prior.length);
    bill(cost);
  }
});

test('memory cannot carry a route and contradictory receipt cannot select a rule',()=>{
  const receipts=examples(5,6),e=receipts[0],m=teach(receipts).memory;
  assert.throws(()=>recall({...m,plan:[1,2,3]}));
  m.allocate[0].hint=2;
  assert.throws(()=>recall(m));
  const conflict=teach([e,{...e,received:e.received==='yes'?'no':'yes'}]);
  assert.equal(conflict.state,'contradicted');
  assert.deepEqual(conflict.memory,{});
  assert.equal(attempt({},specimen(5).sample).state,'unknown');
});

test('change the producer when warrants differ, withholding an answer if identities are hidden',()=>{
  const [a,b,c]=[4,5,6].map(i=>answer(i,'chain'));
  assert.deepEqual([a,b,c].map(v=>v.state),['yes','no','yes']);
  for(const t of [5,6])assert.deepEqual(specimen(t).sample,specimen(4).sample);
  assert.equal(a.trace.order[0],'cardinality');
  assert.equal(b.trace.order[0],'trace');
  assert.equal(c.trace.order[0],'trace');
  assert.ok(a.trace.order.includes('closure'));
  assert.equal(a.trace.queried[0].state,'conditional');
  assert.ok(a.trace.reverse.some(t=>t.consumer==='eligible'&&t.state==='supported'));
  assert.ok(a.trace.requests.some(([,n,m])=>n===2&&m===2));
  assert.equal(answer(4,'hidden').state,'yes');
  assert.equal(answer(4,'hidden',{inherited:true}).state,'unknown');
  assert.equal(answer(5,'hidden').state,'unknown');
  assert.equal(answer(6,'hidden').state,'unknown');
  assert.equal(answer(6,'opposite').state,'no');
});

test('a change in population can revoke equivalence',()=>{
  const disputed=rows.filter(t=>t.label==='wider'&&t.truth.state==='unknown');
  assert.equal(disputed.length,6);
  for(const v of disputed){
    const m=memory(v);
    assert.equal(m.maintain.length,3);
    assert.equal(equivalentHere(m.maintain,3).why,'attendees-must-overlap');
    assert.equal(equivalentHere(m.maintain,4),undefined);
    assert.equal(attempt(m,v.sample).state,'unknown');
  }
});

test('do not invent an origin or satisfy contradictory readings',()=>{
  const v=specimen(4),m=memory(v);
  for(const pairs of [[],[[0,1,1],[1,2,1],[0,2,0]],[[0,3,0]]]){
    assert.equal(attempt(m,{...v.sample,pairs}).state,'unknown');
  }
  const copy=structuredClone(v.sample);
  copy.hold.frames[0]=[-1,1,0];
  assert.equal(attempt(m,copy).reason,'contradictory-instruments');
  const q=structuredClone(v.sample);
  q.stamps=[0,0,1];
  assert.equal(attempt(m,q).reason,'conflicting-origins');
});

test('one budget for the whole composition, check each proposed allocation and each negative',()=>{
  assert.equal(samples(rows).length,348);
  for(const cluster of group(rows)){
    const m=memory(cluster[0]);
    for(const v of cluster){
      for(const arm of [{},{reverse:true},{direct:true}]){
        const result=attempt(m,v.sample,arm);
        bill(result.cost);
        assert.equal(result.cost.calls,1);
        assert.equal(quality(result,v.truth),v.truth.state==='unknown'?'abstain':'solved');
      }
    }
  }
});
