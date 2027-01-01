import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,attest,results} from '../../scripts/unified/matched-relay-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const data=read(asset),report=data.report;
test('the same decisions, clocks and new level permit a memory contrast',()=>{
  assert.deepEqual(results(data),report);
  assert.deepEqual(Object.values(report.cases).map(t=>t.keep.agreed),[51,0,1,0]);
  assert.deepEqual(Object.values(report.cases).map(t=>t.keep.conflict),[null,1,2,1]);
  const {keep,erase}=report.cases.SS02;
  assert.deepEqual([keep.modelSteps,keep.modelCredits,keep.won,erase.won],[51,2,8,3]);
  assert.equal(keep.versusH,null);
  assert.equal(keep.questions,1);
  assert.equal(keep.changes.at,96);
  assert.equal(erase.versusH.at,96);
  for(const [v,n,s]of [[report.summary.keep,28,1582],[report.summary.erase,23,1328]])
    assert.deepEqual([v.observed,v.attempted,v.levels,v.steps],[52,55,n,s]);
});
test('a non-matching choice cannot silently borrow another observation',()=>{
  const prior=f=>read('docs/unified/evidence/'+f+'.json.gz').items.find(t=>t.origin.code==='SS02'&&t.arm==='model').result;
  const first=structuredClone(data.items.find(t=>t.arm==='keep'&&t.origin.code==='SS02').result);
  first.history.preparation.observations[1].choice.request.actionId=99;
  const cold=prior('U785b-relay'),k=prior('U786b-isolated');
  assert.throws(()=>attest(first,cold,k,{intervention:'retain'}),/deep-equal/);
});