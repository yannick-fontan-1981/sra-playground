import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {evaluate} from '../../scripts/unified/variation-cooperation.mjs';
const load=()=>read(evidence+'U308b-cooperation.json.gz');
test('The unmodified controller adopts a previously rejected route when its visit operation is preserved',()=>{
  const {rows,results}=load();assert.deepEqual(evaluate(rows),results);
  const [a,b]=results.games;
  assert.equal(a.diff,null);
  assert.deepEqual([b.diff.level,b.diff.gesture],[6,11]);
  assert.equal(b.diff.before.executed.length-b.diff.after.executed.length,3);
  assert.equal(b.diff.before.candidate.base.accepted,3);
  assert.equal(b.diff.after.models.agreement,4);
  assert.equal(b.gateChanged,false);assert.equal(b.cooperating,false);
  assert.equal(b.interaction,0);assert.equal(a.interaction,0);
});
test('A claim that a different simulated path achieved the shorter public trace fails the comparison',()=>{
  const {rows}=load();
  const target=rows.find(t=>t.policy.endsWith('operatorvisitswithoutoperatorvisits')&&t.paired?.diverged);
  const d=target.decisions.find(t=>t.comparison?.result==='unconfirmed');
  d.comparison.after.steps[0]=0;
  assert.throws(()=>evaluate(rows));
});
