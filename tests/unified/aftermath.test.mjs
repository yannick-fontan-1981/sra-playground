import {test} from 'node:test';
import assert from 'node:assert/strict';
import {follow} from '../../scripts/unified/relational/aftermath-examples.mjs';
import {rebuild,messages} from '../../scripts/unified/relational/aftermath-transfer.mjs';
import {treatments} from '../../scripts/unified/relational/aftermath-controls.mjs';
import {cohort,applications,laws} from '../../scripts/unified/relational/facility-examples.mjs';
import {tests} from '../../scripts/unified/relational/facility-transfer.mjs';
import {rules} from '../../scripts/unified/relational/prior-receipts.mjs';
import {quality} from '../../scripts/unified/relational/service-workshop.mjs';
import {reuse} from '../../src/gsa/knowledge/common/evidence-preservation.mjs';
const jobs=cohort();

test('the same new sample can require opposite answers, and three requests need no further measurement in some contexts',()=>{
  const outcomes=new Map(),ignorance=new Map();
  for(const t of tests){
    const {task}=jobs[t];
    const memory={...task.memory,maintain:[rules('maintain')[task.current.b]]};
    for(const {key,sample,limits,truth}of follow(task)){
      assert(!('truth' in sample));
      assert.equal(quality(reuse({memory,sample,limits}),truth),'solved');
      const known=outcomes.get(key)??new Set();
      known.add(truth.state);
      outcomes.set(key,known);
      const atStart=quality(reuse({memory:task.memory,sample,limits}),truth);
      if(atStart==='solved')ignorance.set(key,(ignorance.get(key)??0)+1);
    }
  }
  assert.equal(outcomes.size,7);
  for(const k of ['delegated','reversed','chain','missing-link'])assert.equal(outcomes.get(k).size,2);
  assert.equal(ignorance.get('joint'),8);
  assert.equal(ignorance.get('independent'),8);
  assert.equal(ignorance.get('interrupted'),2);
});
test('rebuilding removes any opportunity to encode prior decisions in the memory',()=>{
  const t=jobs[tests[0]].task;
  const answer=rebuild(t.memory,t);
  assert.deepEqual(answer,t.memory);
  assert.notEqual(answer.maintain[0],t.memory.maintain[0]);
  assert.throws(()=>rebuild({...t.memory,maintain:[]},t));
  assert.throws(()=>rebuild({...t.memory,maintain:[...t.memory.maintain,t.memory.maintain[0]]},t));
  const law={...t.memory.maintain[0],handover:'outside'};
  assert.throws(()=>rebuild({...t.memory,maintain:[law]},t));
});
test('indices are assigned only on exact visible equality, never on a hidden answer',()=>{
  const size=applications().length*laws.length*tests.length;
  const rows=Array.from({length:size},(_,j)=>({memory:jobs[tests[j%tests.length]].task.memory}));
  const a=messages(rows,'initial',jobs);
  assert.equal(a.index.length,7*size);
  assert.equal(a.uncached.length,7*laws.length*tests.length);
  for(const v of a.unique)assert.deepEqual(Object.keys(v).sort(),['limits','memory','sample']);
  assert.equal(new Set(a.unique.map(q=>JSON.stringify(q))).size,a.unique.length);
  assert.deepEqual(treatments.neither[1],treatments.informed[1]);
  assert.deepEqual(treatments.protected[1],treatments.both[1]);
  assert.equal(treatments.both[0],treatments.informed[0]);
  assert.equal(treatments.protected[0],treatments.neither[0]);
});