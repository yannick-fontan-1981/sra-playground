import test from 'node:test';
import assert from 'node:assert/strict';
import {evidenceOfTransfer} from '../../scripts/unified/operator-comparison.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('Do not conflate a distinct operand, operator, alternative or repeated action',()=>{
  const f=(candidate,source,alternative)=>evidenceOfTransfer({candidate,witnesses:[{input:source}],alternative});
  assert.deepEqual(f('1','3','1'),{comparable:false,sameInput:false,sameAlternative:true});
  assert.deepEqual(f('6@1,2','6@2,1','4'),{comparable:true,sameInput:false,sameAlternative:false});
  assert.equal(f('2','2','4').sameInput,true);
  assert.throws(()=>evidenceOfTransfer({witnesses:[]}));
});
test('The complete admission comparison replicates the selective loss and accounts for every gesture',()=>{
  const {summaries:s,pairs}=read('docs/unified/evidence/U605i-intent.json.gz');
  assert.deepEqual(s.map(a=>a.won),[400,394,400]);
  assert.deepEqual(s.map(a=>a.gestures),[10540,10450,10555]);
  for(const a of s){
    assert.equal(a.counts.prepared+a.undo+a.reset,a.gestures);
    assert.equal(a.counts.held+a.counts.refuted,a.counts.judged);
    assert.equal(a.counts.recovered,541);
    assert.equal(a.counts.contrary,15);
    assert.equal(a.results.length,60);
    assert.equal(new Set(a.results.map(t=>t.code)).size,60);
  }
  assert.equal(pairs[1].changes.length,2);
  assert.equal(pairs[2].changes.length,1);
  assert(pairs[2].changes[0].protected);
});
test('Restoring operator identity recovers the incumbent gestures at equal score and retains transfer between operands',()=>{
  const r=read('docs/unified/evidence/U607d-operator.json.gz');
  assert.equal(r.summaries.length,2);
  assert.deepEqual(r.summaries.map(t=>t.won),[50,50]);
  assert.deepEqual(r.summaries.map(t=>t.gestures),[2179,2164]);
  assert.deepEqual(r.summary.map(t=>t.unmatched),[4,0]);
  assert.equal(r.summary[1].reproduced,7);
  assert.equal(r.summary[1].distinct,36);
  assert.equal(r.pairs[0].changes.reduce((n,t)=>n+t.cost,0),-15);
  const original=read('docs/unified/evidence/U605i-intent.json.gz').summaries.at(-1);
  for(const x of r.summaries[0].results)assert.equal(x.hash,original.results.find(t=>t.code===x.code).hash);
});
