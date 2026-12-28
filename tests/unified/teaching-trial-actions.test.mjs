import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {stress} from '../../scripts/unified/trial-actions.mjs';
import {series,evaluate} from '../../scripts/unified/success-paired.mjs';

test('a successful local revision can still fail an independent withdrawal',()=>{
  const {scores}=stress();
  assert.deepEqual(scores.map(t=>[t.finished,t.levels,t.steps]),[[1,12,1012],[1,8,802],[0,6,858]]);
  assert.equal(scores[1].gains.length,1);assert.equal(scores[2].losses.length,1);
});
test('the complete pilot recovers all twelve original trajectories after revision',()=>{
  const [initial,adjusted]=['U216b','U216c'].map(tag=>{
    const rows=read(evidence+tag+'-paired.json.gz'),summary=read(evidence+tag+'-paired.json');
    assert.deepEqual(evaluate(rows,summary.policies,series[tag][2]),summary);
    return rows;
  });
  const controls=initial.filter(t=>t.row.policy.endsWith('withoutlearnedinputs'));
  const revised=adjusted.filter(t=>t.row.policy.endsWith('testedlessons'));
  assert.equal(controls.length,12);assert.equal(revised.length,12);
  for(const {row}of controls){
    const active=revised.find(t=>t.row.code===row.code&&t.row.view===row.view);
    assert.equal(active.row.hash,row.hash);
    assert(active.decisions.some(t=>t.modeling?.question?.anticipatedChange));
  }
});
