import test from 'node:test';
import assert from 'node:assert/strict';
import {assess} from '../../scripts/unified/question-fit.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('Two tied effects in a decision can both miss the focus',()=>{
  const q={steps:[{action:1,changed:true}],unified:{decisions:[{modeling:{question:{relation:'response',
    condition:{name:'shifted'},inferences:['ahead','offAxis'].map(name=>({name,answer:{dissent:1,other:1}}))}},
    modelReceipt:{observed:[{matched:false},{matched:null},{matched:true}]}}]}};
  let v=assess(q);
  assert.equal(v.counts.tied,2);assert.equal(v.counts.chosenTied,1);
  assert.equal(v.counts.tiedFocus,0);assert.equal(v.counts.available,0);
  assert.equal(v.counts.disproved,1);assert.equal(v.counts.unopposed,0);
  q.unified.decisions[0].modeling.question.condition.name='ahead';
  v=assess(q);assert.equal(v.counts.eligibleTied,1);assert.equal(v.counts.tiedFocus,1);
  assert.equal(v.counts.available,1);
});
test('The reference contains only admitted successes, missed forecasts and unknowns kept separate',()=>{
  const v=read('docs/unified/evidence/U595a-demand.json.gz');
  assert.equal(new Set(v.observations.map(x=>x.code)).size,60);
  assert.equal(v.summary.finished,60);assert.equal(v.summary.won,400);
  for(const [k,n] of Object.entries(v.totals))assert.equal(n,v.observations.reduce((s,x)=>s+x.counts[k],0));
  const {steps,decisions,queries,tied,tiedFocus,aboutFocus,focusTrue,focusFalse,focusUnknown}=v.totals;
  assert.equal(steps,10557);assert.equal(focusTrue+focusFalse+focusUnknown,decisions);
  assert.equal(decisions,10551);assert.equal(queries,11719);
  assert.equal(tied,1104);assert.equal(aboutFocus,83);assert.equal(tiedFocus,3);
  assert.deepEqual(v.effects.shifted,{requested:7854,available:0,forecast:0});
});
