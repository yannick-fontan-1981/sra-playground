import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bundle,first,contexts,observe,arms} from '../../scripts/unified/relational/lease-controls.mjs';
import {memoryAt} from '../../scripts/unified/relational/lease-transfer.mjs';
import {population} from '../../scripts/unified/relational/measurement-series.mjs';
import {quality,expected} from '../../scripts/unified/relational/service-workshop.mjs';
import {future} from '../../scripts/unified/relational/reconsider-transfer.mjs';
import {bill} from '../../scripts/unified/relational/service-trials.mjs';
import {rules} from '../../scripts/unified/relational/prior-receipts.mjs';
import {student} from '../../src/gsa/knowledge/common/leased-observations.mjs';
import {reuse} from '../../src/gsa/knowledge/common/evidence-preservation.mjs';

const tasks=population(),layouts=contexts();
function attempt(j,i,k='active'){
  const {bench,actual=bench}=layouts[j],task=tasks[i];
  const input=first(task,bench,arms[k]);
  const pupil=student(input);
  let result=pupil.step(),available=Array(bench.width).fill(true);
  const events=[{result}];
  while(result.proposal){
    assert.throws(()=>pupil.step());
    const feedback=observe(task,actual,available,result.proposal);
    available=feedback.available;
    result=pupil.step(feedback);
    events.push({result});
  }
  bill(result.cost);
  assert.throws(()=>pupil.step());
  assert.equal(result.cost.spent.probes,events.length-1);
  assert.equal(result.cost.spent.investigations,events.length-1);
  const truth=expected(input.sample,task.next.origins,rules('allocate')[task.current.a],
    rules('maintain')[task.current.b]);
  const memory=memoryAt(events,task);
  const later=[false,true].map(backward=>{
    const {sample,limits,truth}=future(task,{},backward);
    return quality(reuse({memory,sample,limits}),truth);
  });
  return {events,first:events[0].result,answer:quality(result,truth),memory,later,result};
}
test('the initial message has no future sample, ranking or reference answer',()=>{
  assert.equal(layouts.length,70);
  const {manifest}=bundle();
  assert(!manifest.listing.some(([path])=>/school|examiner|controls|native|examples|\.json/.test(path)));
  const messages=tasks.map(t=>first(t,layouts[0].bench));
  assert.deepEqual(Object.keys(messages[0]).sort(),['bench','limits','memory','sample','settings']);
  assert(manifest.listing.some(([path])=>path.endsWith('/duration-of-need.mjs')));
  assert(manifest.listing.every(([path])=>!path.endsWith('/revocable-access.mjs')));
  const q=student(messages[0]);
  assert.throws(()=>q.step({received:'yes',available:[true,true]}));
});
test('one observation each, same correct answer, different posterior for the next question',()=>{
  const a=attempt(5,1),b=attempt(5,1,'disabled'),c=attempt(5,1,'permanent');
  assert.equal(a.answer,'solved');
  assert.equal(a.answer,b.answer);
  assert.equal(a.events.length,2);
  assert.equal(a.events.length,b.events.length);
  assert.deepEqual(a.first.cost,b.first.cost);
  assert.equal(a.first.decision.instrument,0);
  assert.equal(b.first.decision.instrument,1);
  assert.deepEqual(b.first.proposal,c.first.proposal);
  assert.equal(a.memory.maintain.length,1);
  assert.equal(b.memory.maintain.length,2);
  assert.deepEqual(a.later,['solved','solved']);
  assert(b.later.includes('unresolved'));
  assert.deepEqual(a.first.trace.selection.selected,['identity','present','immediate','live']);
});
test('a distinction still needed by the current answer can prevent a harmful selection',()=>{
  const a=attempt(24,0),b=attempt(24,0,'trade');
  assert.equal(b.answer,'unresolved');
  assert.equal(a.answer,'solved');
  assert.deepEqual(a.first.trace.selection.selected,['identity','present','withdraw','exposure','live']);
  assert.equal(b.first.decision.instrument,1);
  assert.equal(a.first.decision.instrument,0);
  assert(a.first.trace.candidates.find(v=>v.instrument===1).blocked>0);
  assert.deepEqual(a.first.cost,b.first.cost);
});
test('reuse an alternate instrument and change it on the next measurement',()=>{
  const a=attempt(67,1),b=attempt(67,1,'withdrawn');
  assert.deepEqual(a.events.slice(0,-1).map(t=>t.result.proposal.instrument),[2,0]);
  assert.equal(a.memory.maintain.length,1);
  assert.equal(b.memory.maintain.length,2);
  assert.deepEqual(a.first.trace.selection.selected,b.first.trace.selection.withheld);
  assert.deepEqual(a.later,['solved','solved']);
  assert.equal(a.answer,b.answer);
});
test('unexpected expiry invalidates the projection and can leave a question open',()=>{
  const a=attempt(65,5),b=attempt(65,5,'disabled');
  assert.equal(a.result.revision.expected,false);
  assert.equal(a.answer,'unresolved');
  assert.equal(b.answer,'solved');
  assert.deepEqual(first(tasks[5],layouts[5].bench),first(tasks[5],layouts[65].bench));
  assert.deepEqual(a.first,attempt(5,5).first);
});
test('independent direct selection, reversed index and order of candidate generation',()=>{
  for(const [j,i]of [[1,7],[5,1],[10,3],[24,0],[31,22],[64,1],[67,23],[68,3],[69,4]]){
    const a=attempt(j,i);
    for(const k of ['direct','reverse','reordered']){
      const b=attempt(j,i,k);
      assert.deepEqual(a.events.map(t=>t.result.proposal),b.events.map(t=>t.result.proposal));
      assert.deepEqual(a.memory,b.memory);
    }
  }
});
