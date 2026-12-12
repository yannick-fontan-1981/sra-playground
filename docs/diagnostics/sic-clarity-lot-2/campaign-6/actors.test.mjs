import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actorPrediction} from '../../../../src/sic/check-actor-en.ts';

const palette=['#000000','#ffffff','#f59e29','#50b848'];
const check = c => actorPrediction(c,palette,'expectation');
const base = () => ({criterion:'actors.measure_control_direction',capturedAt:{stepIndex:0}, evidence:['prior'],
  facts:{command:'ACTION4',actor:3,from:[6,2],index:0,actors:[{ink:3,cell:[6,2]}],directions:[],
    selection:{method:'ordered_admissible',selectedRank:0}, calibration:{mark:0,firstEligible:true}}});
test('An unmeasured direction can change only the mark. A return needs a measured, cited displacement.',()=>{
  const c=base();
  assert.match(check(c),/green piece at row 3, column 7.*Right.*only the black mark.*both unchanged/);
  c.facts.calibration.reversal={command:'ACTION3',from:[7,2],evidence:'prior'};
  assert.equal(check(c),undefined);
  c.facts.directions=[{action:'ACTION3',axis:[-1,0],evidence:'prior'}];
  assert.match(check(c),/back to row 3, column 8/);
  c.facts.directions.push({...c.facts.directions[0],axis:[1,0]});
  assert.equal(check(c),undefined);
  c.facts.directions.pop();
  c.evidence=[];
  assert.equal(check(c),undefined);
});
test('A foothold in the next cell is a test. Reuse requires the earlier placement and a compatible next step.',()=>{
  const c=base();
  c.criterion='actors.prepare_support_for_access';
  Object.assign(c.facts,{command:'ACTION2',to:[6,3],directions:[{action:'ACTION2',axis:[0,1],evidence:'prior'}],
    next:{actor:3,command:'ACTION2',from:[6,3],to:[6,4]},routeLeg:{actor:3,from:[6,2]},
    relay:{addedSupports:[[6,4]],future:{kind:'support',remaining:0,command:'ACTION2',at:[6,4],target:[6,3],objectFrom:[[6,3]]}}});
  assert.match(check(c),/foothold appear at row 5, column 7/);
  c.facts.relay.supportKnown='old';
  assert.equal(check(c),undefined);
  c.evidence.push('old');
  assert.match(check(c),/form again/);
  c.facts.next.to=[5,3];
  assert.equal(check(c),undefined);
  c.facts.next.to=[6,4];
  c.capturedAt.stepIndex=c.facts.index=1;
  c.continuation={matched:false};
  assert.equal(check(c),undefined);
});
