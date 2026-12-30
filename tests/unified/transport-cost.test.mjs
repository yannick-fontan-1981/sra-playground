import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {order,contrast,report} from '../../scripts/unified/transport-cost.mjs';

const folder='docs/unified/transport/';
const samples=()=>read(folder+'cost-samples.json.gz');

test('the second and third pairs have the active process first, deltas always mean active minus control',()=>{
  assert.deepEqual(order,['control','active','active','control','active','control','control','active']);
  assert.deepEqual(contrast([10,9,5,8,7,7,2,30]),
    {control:7.5,active:8,medianDelta:-0.5,pairedDeltas:[-1,-3,0,28]});
  assert.throws(()=>contrast([9,2]));
});

test('time includes every decision in each native public episode as archived at HT07',()=>{
  const trials=samples(),r=report(trials);
  assert.deepEqual(r,read(folder+'couts.json'));
  assert.equal(r.commands,186*8);
  for(const metric of ['cpuUs','decisionUs']){
    const deltas=code=>r.results[code][metric].pairedDeltas;
    for(const [i,n] of deltas('total').entries()){
      assert.equal(n,deltas('HANO')[i]+deltas('THER')[i]+deltas('ZIPP')[i]);
    }
  }
});

test('do not count repeated receipts, mismatched trajectories, missing readings or a changed order',()=>{
  const trials=samples();
  const mutate=f=>{const t=structuredClone(trials);f(t);assert.throws(()=>report(t))};
  mutate(t=>t.pop());
  mutate(t=>t[0].id='active');
  mutate(t=>t[0]=t[3]);
  mutate(t=>t[0].rows[1].proof=t[1].rows[1].proof);
  mutate(t=>t[0].rows[0].decisionUs.pop());
  mutate(t=>t[0].rows[2].decisionUs[0]=-1);
  mutate(t=>t[2].rows[1].cpuUs=NaN);
});
