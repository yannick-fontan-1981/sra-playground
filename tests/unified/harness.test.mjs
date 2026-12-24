import test from 'node:test';
import assert from 'node:assert/strict';
import { baseline, capture, check, compare, factorial, matchSet, totals, digest, game, selected } from '../../scripts/unified/harness.mjs';

test('the common benchmark counts actual credits, including failure costs', () => {
  assert.deepEqual(totals(baseline),{games:138,finished:40,won:300,levels:931,gestures:11901});
  assert.deepEqual([selected.transformed.length,selected.partial.length,selected.unopened.length],[22,28,70]);
  assert.equal(compare(baseline,baseline).shared.from,6992);
  assert.throws(()=>matchSet(baseline.slice(1),selected.all));
  assert.throws(()=>matchSet([baseline[0],baseline[0]],[baseline[0].code,baseline[0].code]));
});

test('one public action, one receipt, the same initial state and no hidden credit', () => {
  const a=baseline.find(g=>g.finished);
  const g=game.get(a.code);
  const wrong=(patch)=>check({...a,...patch});
  assert.throws(()=>wrong({state:'NOT_FINISHED'}));
  assert.throws(()=>wrong({seed:a.seed+1}));
  assert.throws(()=>wrong({won:a.won-1}));
  assert.throws(()=>wrong({opening:baseline.find(r=>r!==a).opening}));
  const overshoot=a.cost.slice();
  overshoot[0]=g.budgets[0]+1;
  assert.throws(()=>wrong({cost:overshoot}));
  const steps=a.steps.slice();
  steps[0]={...steps[0],level:2};
  assert.throws(()=>wrong({steps,hash:digest(steps)}));
  assert.throws(()=>capture({...g,summary:{mode:'gsa-only',authority:1}},'native','trial'));
  assert.throws(()=>compare([a],[{...a,view:'combined'}]));
});

test('complementarity, interaction, regression and joint necessity are different questions', () => {
  const sample=(won,cost=1)=>[{code:'x',view:'synthetic',seed:0,opening:'=',levels:2,won,
    hash:digest([won,cost]),finished:won===2,steps:Array(cost),cost:[cost,0]}];
  assert.deepEqual(factorial(sample(0),sample(2),sample(0),sample(2)).effects,[]);
  const v=factorial(sample(0),sample(1),sample(1),sample(2));
  assert.deepEqual(v.jointWins,['x']);
  assert.equal(v.effects[0].levels,0);
  assert.equal(v.effects[0].wins,1);
  assert.deepEqual(factorial(sample(0),sample(2),sample(1),sample(1)).belowBest,['x']);
  assert.deepEqual(factorial(sample(0),sample(0),sample(0),sample(0,2)).jointWins,[]);
});
