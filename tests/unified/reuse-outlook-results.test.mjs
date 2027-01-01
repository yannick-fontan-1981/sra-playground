import test from 'node:test';
import assert from 'node:assert/strict';
import {track} from '../../scripts/unified/reuse-results.mjs';
import {examineStop} from '../../scripts/unified/outlook-results.mjs';

function experiment(){
  const before={search:0,walks:0,edges:3,investigations:1,probes:1,tests:0};
  const cost=n=>({branches:1,spent:{...before,edges:n,probes:n,investigations:n},
    left:{...before,edges:3-n,probes:1-n,investigations:1-n}});
  const from=[3,2],at=[4,2],command={d:4};
  return {won:1,steps:[command],events:[{before,
    proof:{inputs:['response'],command,cost:cost(0),
      requests:[{effect:'apply-change'}],attempts:[{expanded:0}],
      project:{uses:{from,expected:at,inquiry:true,probe:true}},
      forecasts:[{from,at,within:1,alternative:'silent'}]},
    applied:{cost:cost(1)},review:{cost:cost(1),credit:true,
      reads:[{relation:'response',status:'unmeasured',terminal:true}]}}]};
}
test('A terminal credit spends the probe but does not confirm the arrival',()=>{
  const row=track(experiment());
  assert.deepEqual(row.credits,[1]);
  assert.equal(row.uses[0].status,'unmeasured');
  const x=experiment();
  x.events[0].review.reads[0].status='confirmed';
  assert.throws(()=>track(x));
});
test('A late debit, an altered destination or an excessive branch count invalidates the record',()=>{
  for(const disturb of [
    e=>e.applied.cost=e.proof.cost,
    e=>e.proof.forecasts[0].at=[4,3],
    e=>e.review.cost.branches=33
  ]){
    const r=experiment();
    disturb(r.events[0]);
    assert.throws(()=>track(r));
  }
});
test('Count the skipped requests only against a matching prefix and enforce the stock limit',()=>{
  const x={q:{outlook:{stock:1,capacity:1,reason:'local-support'},queries:['x']},
    reason:'defer-to-local',prep:{edges:5}};
  const y={q:{queries:['x','z']},prep:{edges:8}};
  assert.deepEqual(examineStop(x,y),{samePrefix:true,more:1,later:'assembled',balance:3});
  y.q.queries.reverse();
  assert.equal(examineStop(x,y).samePrefix,false);
  assert.equal(examineStop(x).samePrefix,false);
  x.q.outlook.stock++;
  assert.throws(()=>examineStop(x,y));
});
