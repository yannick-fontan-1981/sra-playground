import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from '../../scripts/unified/variation-control.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
const fetch=()=>read(evidence+'U300b-observation-control.json.gz');
test('Replayed positive controls keep the action stream and cross-fitted memory fixed',()=>{
  const {scores,rows}=fetch();
  assert.deepEqual(analyze(rows),scores);
  assert.equal(rows.reduce((a,r)=>a+r.steps.length,0),825);
  const [a,b]=scores;
  assert.deepEqual(a.controls,[6,3,3,6,6,3]);
  assert.deepEqual(b.controls,[6,0,0,6,6,0]);
  assert.equal(a.observation.after,4);assert.equal(a.changeOfPlan,5);assert.equal(a.changeOfAction,6);
  assert.equal(b.changeOfAction,6);
});
test('The diagnostic rejects gaps in the trace and contamination between controls',()=>{
  for(const mutate of [
    xs=>xs.pop(),xs=>xs[0].steps.pop(),xs=>xs[1].memory=undefined,
    xs=>xs[0].decisions[39].relay.to[0]++,xs=>xs[2].run.physical='missing',
    xs=>xs[10].activity.eligible++
  ]){
    const {rows}=fetch();
    mutate(rows);
    assert.throws(()=>analyze(rows));
  }
});
