import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explainPushAccessStep } from '../src/sic/observed-push-access.ts';
import { explainPullCircuitStep } from '../src/sic/pull-circuit-explanation.ts';
import { explainBoundExchangeStep, explainExchangeTrialStep, explainExchangeSeriesStep } from '../src/sic/observed-exchange.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { pushAccessChoice, coveragePlanChoice, coverageMovementChoice, fieldCarryChoice, travelChoice } from '../src/sic/choice-transport-rationales.ts';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';
import type { CoverageMovementStep } from '../src/sic/observed-coverage.ts';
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
  const base=pushAccessChoice(row.plan,row.index,{newSupport:raw(row).facts.newSupport as string},row.evidence);
  const initial=resolutionSentence(base.clause)!;
  assert.match(initial,/earlier contact formed/);assert.match(initial,/projected crossing requires/);
  assert.match(why,/can form a foothold at pixel .* on the water/);
  assert.doesNotMatch(why,/movable piece formed/);
});
test('retaining the actual blocked walking frontier changes the cause for a push',()=>{
  const row=structuredClone(fixtures.find((r:any)=>r.criterion==='push.reuse_push_for_feasible_route'));
  const without=explain(row).why;row.plan.selection.initialWalkingAccess=false;
  const withFrontier=explain(row);assert.notEqual(withFrontier.why,without);
  assert.match(resolutionSentence(pushAccessChoice(row.plan,row.index,{},row.evidence).clause)!,/actor does not have the route/);
  assert.match(withFrontier.why,/controlled piece cannot reach .* without a push/);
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
test('the same pressure contact explains opening and closure with opposite physical consequences',()=>{
  const row=structuredClone(fixtures.find((r:any)=>r.criterion==='circuit.press_linked_gate'));
  const closed=explain(row);assert.match(closed.why,/passage.*can close when the actor holds/);
  const gateIndex=row.plan.field.gates.findIndex((gate:any)=>gate.marks.includes(row.plan.steps[row.index].after.actor));
  row.plan.field.gates[gateIndex].closesOnContact=false;
  row.plan.steps[row.index-1].after.closed[gateIndex]=true;
  row.plan.steps[row.index].after.closed[gateIndex]=false;
  const opened=explain(row);assert.match(opened.why,/passage.*can open when the actor holds/);
  assert.notEqual(opened.why,closed.why);
});
test('a pressure contact retains the later pull that its issued prefix prepares',()=>{
  const row=structuredClone(fixtures.find((r:any)=>r.criterion==='circuit.press_linked_gate'));
  const previous=explain(row);
  row.plan.choicePath=[...row.plan.steps,{action:{action_ref:'ACTION1',data:{}},
    after:{actor:'26,29',bodies:['23,23','26,32'],closed:[true,true]}}];
  const withDependency=explain(row);
  assert.match(withDependency.why,/measured pull requires the adjacent piece.*free landing/);
  assert.match(withDependency.why,/prepare.*to pull/);
  assert.equal(withDependency.choice.facts.futurePiece,'26,35');
  assert.notEqual(withDependency.why,previous.why);
  assert.deepEqual(row.plan.steps.at(-1).after.actor,'26,32');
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

const proof=['source-fixture:epoch:1:revision:9:frame:abc'];
const words=(value:ReturnType<typeof fieldCarryChoice>)=>{
  assert.equal(value.invalid,undefined);
  const captured=captureChoiceRationale(value,{observationRef:proof[0]!,sequence:8,level:1,stepIndex:0});assert.ok(captured);
  const sentence=resolutionSentence(captured.clause,[],captured);assert.ok(sentence);return sentence;
};
function carryPlan():FieldCarryPlan {return {
  memory:{profile:{}} as FieldCarryPlan['memory'],start:{actor:'0,0',bodies:['3,0','6,0']},
  steps:[{action:{action_ref:'ACTION4',data:{}},after:{actor:'1,0',bodies:['3,0','6,0']}}],
  target:'9,0',label:'Fixture selected route',marks:{'3,0':'held'},evidence:proof,observe:false,
} as FieldCarryPlan;}
const plain={placed:[],addedSupport:false,movedSupport:false,onSupport:false};
test('joint contact keeps failed exit search separate from a measured interaction effect',()=>{
  const plan=carryPlan();plan.composition={signatures:['a','b'],key:'a:b',target:['3,0','4,0'],
    searches:[{kind:'exit',found:false,commands:null},{kind:'interaction',found:true,commands:7}]};
  const preparing=fieldCarryChoice(plan,0,plain),before=words(preparing);
  assert.equal(preparing.criterion,'carry.prepare_joint_contact');
  assert.match(before,/search did not find the route to the exit/);
  assert.match(before,/projected route can form the contact of 2 pieces without the release of 1 held control/);
  assert.match(before,/effect of the contact requires the measurement/);
  const selected={...plan,composition:{...plan.composition,at:0,searches:[{kind:'interaction' as const,found:true,commands:7}]}};
  const contact=fieldCarryChoice(selected,0,plain);assert.equal(contact.criterion,'carry.test_joint_effect');
  assert.doesNotMatch(words(contact),/did not find/);
  assert.notEqual(before,words(contact));
});
test('carry branches distinguish a direction probe, an unmeasured mark, and learned support',()=>{
  const plan=carryPlan();
  const unknown=fieldCarryChoice({...plan,observe:true},0,plain);
  const holder=fieldCarryChoice({...plan,gateProbe:true},0,plain);
  const supported=fieldCarryChoice(plan,0,{...plain,onSupport:true});
  assert.match(words(unknown),/requires the measurement/);
  assert.match(words(holder),/does not have the available piece.*actor may hold/);
  assert.match(words(supported),/measured foothold supports/);
  assert.notEqual(words(unknown),words(holder));assert.notEqual(words(holder),words(supported));
});
test('a reflection stays hypothetical until its command has a measured counterpart',()=>{
  const plan=carryPlan();plan.reflectionTrial=true;
  const trial=fieldCarryChoice(plan,0,plain);assert.match(words(trial),/may reach/);
  delete plan.reflectionTrial;plan.memory.mirror={action:'ACTION4'} as NonNullable<typeof plan.memory.mirror>;
  const known=fieldCarryChoice(plan,0,plain);assert.match(words(known),/measured reflection supports/);
  assert.notEqual(trial.criterion,known.criterion);assert.notEqual(words(trial),words(known));
});
test('coverage preparation names the free destination of the object for a push and of the actor for a pull',()=>{
  const leg=(actor:string,afterActor:string,before:string,after:string)=>({command:{action_ref:'ACTION4',data:{}},
    before:{actor,arrangement:before},after:{actor:afterActor,arrangement:after},landing:afterActor,substrate:'floor',changed:[]}) as CoverageMovementStep;
  const push=[leg('0,0','1,0','3,0','3,0'),leg('2,0','3,0','3,0','4,0')];
  const pull=[leg('0,0','1,0','3,0','3,0'),leg('2,0','1,0','3,0','2,0')];
  const pushes=coverageMovementChoice(push,'push',0,['4,0'],proof),pulls=coverageMovementChoice(pull,'pull',0,['2,0'],proof);
  assert.equal(pushes.facts.nextLanding,'4,0');assert.equal(pulls.facts.nextLanding,'1,0');
  assert.match(words(pushes),/measured push requires.*free landing at pixel \(5, 1\)/);
  assert.match(words(pulls),/measured pull requires.*free landing at pixel \(2, 1\)/);
  assert.notEqual(words(pushes),words(pulls));
  const gained=coverageMovementChoice(push,'push',1,['4,0'],proof);
  assert.equal(gained.criterion,'coverage.hold_new_mark');assert.match(words(gained),/after the movement of the actor/);
  const intermediate=coverageMovementChoice(push,'push',1,['8,0'],proof);
  assert.equal(intermediate.criterion,'coverage.prepare_remaining_placement');assert.notEqual(words(gained),words(intermediate));
  const exit=coverageMovementChoice([leg('0,0','1,0','3,0','3,0')],'push',0,['3,0'],proof);
  assert.equal(exit.criterion,'coverage.preserve_coverage');assert.match(words(exit),/preserves 1 of 1 held marks/);
});
