import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,sum} from '../../scripts/unified/harness.mjs';
import {certify} from '../../scripts/unified/teaching-cycle.mjs';
import {mending} from '../../scripts/unified/teaching-mending.mjs';
import {scopeEvidence,review} from '../../scripts/unified/success-cycles.mjs';

test('a reading of supports and an experiment on their boundaries are separate',()=>{
  let resolved=0,reversed=0;
  for(const code of ['FT09','DNOI','SYME']){
    const s=certify(code,mending());
    assert.equal(s.decisions,s.consultations);
    const {events}=read(evidence+'U211c/decisions/'+code+'.json.gz');
    for(const {observation:o,assessment:a} of events){
      assert(!o.detail.region?.contradiction);
      assert(a.revise.every(k=>['meter','allowance-if-reversed','control/boundary'].includes(k)));
      if(a.retained.includes('metric-if-reversed')){
        assert(a.revise.includes('allowance-if-reversed'));reversed++;
      }
      if(a.retained.includes('region'))resolved++;
    }
  }
  assert.equal(resolved,194);
  assert.equal(reversed,101);
});
test('the alternative accounts of a repeat make opposing predictions for a single extra gesture',()=>{
  const data=read(evidence+'U211q-paired.json.gz');
  const summaries=scopeEvidence(data);
  assert.equal(sum(summaries,t=>t.matched),423);
  assert(summaries.every(t=>!t.refuted));
  const results=review(data,read(evidence+'U211q-cycles.json.gz'));
  assert.equal(sum(results,t=>t.tests),125);
  assert(results.every(r=>!r.one&&r.two===r.tests&&r.same===r.tests&&r.isolated===r.tests));
});
