import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explainPushAccessStep } from '../src/sic/observed-push-access.ts';
import { explainPullCircuitStep } from '../src/sic/pull-circuit-explanation.ts';
import { explainBoundExchangeStep, explainExchangeTrialStep, explainExchangeSeriesStep } from '../src/sic/observed-exchange.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { coveragePlanChoice, travelChoice } from '../src/sic/choice-transport-rationales.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
const fixtures=JSON.parse(readFileSync(new URL('./fixtures/sic-choice-transport-decisions.json',import.meta.url),'utf8')).decisions;
function raw(row:any) {
  return (row.kind==='push'?explainPushAccessStep(row.plan,row.index,row.evidence)
    :row.kind==='circuit'?explainPullCircuitStep(row.plan,row.index,row.evidence)
    :row.kind==='exchange_bound'?explainBoundExchangeStep(row.plan,row.index,row.evidence)
    :row.kind==='exchange_series'?explainExchangeSeriesStep(row.extra,row.index,row.evidence,row.plan)
    :explainExchangeTrialStep(row.plan,row.extra,row.evidence)).choice!;
}
function explain(row:any) {
  const value=raw(row),choice=captureChoiceRationale(value,{observationRef:row.ref,sequence:row.sequence,level:row.level,stepIndex:row.index});
  assert.ok(choice,value.criterion);const why=resolutionSentence(choice.clause,[],choice);
  assert.ok(why);assert.notEqual(why,resolutionSentence(choice.goal,[],choice));return {choice,why};
}
for(const row of fixtures)test(`pre-command ${row.game} L${row.level} action ${row.sequence}: ${row.criterion}`,()=>{
  const {choice}=explain(row);assert.equal(choice.criterion,row.criterion);
  assert.ok(choice.evidence.every(ref=>row.evidence.includes(ref)));
});
test('creating a support is a prediction; only the source interaction is in the past',()=>{
  const row=fixtures.find((r:any)=>r.criterion==='push.create_required_foothold'),{why}=explain(row);
  assert.match(why,/earlier contact formed/);assert.match(why,/projected crossing requires/);
  assert.doesNotMatch(why,/movable piece formed/);
});
test('retaining the actual blocked walking frontier changes the cause for a push',()=>{
  const row=structuredClone(fixtures.find((r:any)=>r.criterion==='push.reuse_push_for_feasible_route'));
  const without=explain(row).why;row.plan.selection.initialWalkingAccess=false;
  const withFrontier=explain(row);assert.notEqual(withFrontier.why,without);
  assert.match(withFrontier.why,/actor does not have the route/);
  assert.equal(withFrontier.choice.facts.selection.initialWalkingAccess,false);
});
test('an unmeasured pressure mark is not described as an established gate dependency',()=>{
  const row=structuredClone(fixtures.find((r:any)=>r.criterion==='exchange.prepare_linked_pressure'));
  const measured=explain(row);row.plan.field.unresolvedControls=[row.plan.pressureTarget];
  const unmeasured=explain(row);assert.equal(unmeasured.choice.criterion,'exchange.approach_unmeasured_control');
  assert.notEqual(unmeasured.why,measured.why);assert.match(unmeasured.why,/did not identify|do not identify/);
  assert.match(unmeasured.why,/does not hold.*so the projected route can hold.*to test/);
  row.plan.pressureProbe={pathLength:7,initiallyHeld:false,terminal:row.plan.steps.at(-1).after,visitedPoses:41};
  assert.match(explain(row).why,/projected route of 7 commands/);
});
test('the reason distinguishes a certain exchange from an uncertain route interaction',()=>{
  const row=structuredClone(fixtures.find((r:any)=>r.criterion==='exchange.test_uncertain_route_interaction'));
  const before=explain(row);row.plan.route[row.index].certain=true;
  const after=explain(row);assert.notEqual(after.choice.criterion,before.choice.criterion);
  assert.doesNotMatch(after.why,/requires the confirmation/);
});
test('complete coverage changes the question from placement to testing access',()=>{
  const f={actor:'0,0',bodyCount:2,held:1,marks:['3,3','6,3'],motion:'pull' as const,exit:'9,3',verify:false,retained:false,routeCommands:8,command:'ACTION4'};
  const incomplete=coveragePlanChoice(f,['session:epoch:1:revision:1:frame:abc']);
  const complete=coveragePlanChoice({...f,held:2},incomplete.evidence);
  assert.equal(incomplete.criterion,'coverage.prepare_simultaneous_coverage');
  assert.equal(complete.criterion,'coverage.test_exit_with_full_coverage');
  assert.notDeepEqual(incomplete.clause,complete.clause);
});
test('contact ranking exposes an actual cost difference or the retained tie order',()=>{
  const f={command:'ACTION4',actor:'0,0',target:'3,0',active:{cell:'3,0',score:10,goal:false,cost:6,near:1,switchBonus:0},
    runner:{cell:'0,3',score:12,goal:false,cost:8,near:1,switchBonus:0}};
  const first=travelChoice('rank_contact',f,['session:epoch:1:revision:1:frame:abc']);
  const equal=travelChoice('rank_contact',{...f,runner:{...f.runner,score:10}},first.evidence);
  assert.match(resolutionSentence(first.clause)!,/10 points are less than 12 points/);
  assert.match(resolutionSentence(equal.clause)!,/order of the search/);
});
