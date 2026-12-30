import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {validate} from '../../scripts/unified/effect-admissions.mjs';

const proof=()=>read('docs/unified/evidence/U596e-admissions.json.gz');

test('Public cohort ledgers separate fitting, judging, reuse and choosing',()=>{
  const v=proof(),{status:s,qualities:q,extended:x,historical:h,responses:r}=v.totals;
  assert(validate(v));
  assert.equal(v.data.length,60);
  assert.equal(v.summary.won,400);
  assert.deepEqual(v.changed,[]);
  assert.equal(s.commands,10557);
  assert.equal(s.asked,r.sparse+r.alias+r.unexplained+s.models);
  assert.equal(s.models,s.guarded+s.compared);
  assert.equal(s.changed,0);
  assert.equal(s.reused,1);
  assert.equal(s.accurateReuse,0);
  assert.deepEqual([q.total,h.total,x.total],[251,69,182]);
  assert.deepEqual([x.truePositive+x.trueNegative,x.last,x.majority],[163,165,160]);
  assert.equal(Object.values(v.totals.levels).reduce((s,x)=>s+x.passed,0),400);
});

test('A different roster, transformed input, receipt or subgroup invalidates the comparison',()=>{
  for(const change of [
    v=>v.data.pop(), v=>v.manifest.view='other', v=>v.data[0].input='other',
    v=>v.data[0].measurements.status.issued++,v=>v.data[0].counters.accurate++,
    v=>v.totals.extended.last++,v=>v.totals.levels.aligned.passed++,
    v=>v.totals.responses.aligned++,v=>v.totals.status.changed++
  ]){
    const v=proof();change(v);
    assert.throws(()=>validate(v),assert.AssertionError);
  }
});
