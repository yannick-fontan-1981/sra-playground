import assert from 'node:assert/strict';
import test from 'node:test';
import { actorChoiceRationale, actorStopRationale, type ActorChoiceFacts, type ActorStopFacts } from '../src/sic/choice-actor-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const prior='actor-reasons:epoch:1:revision:3:frame:abcdef01';
const current='actor-reasons:epoch:1:revision:5:frame:abcdef02';
const evidence=[current,prior];
const base:ActorChoiceFacts={kind:'calibrate_actor_action',command:'ACTION2',actor:1,index:0,planned:1,from:[2,3],
  goals:[[8,2],[8,6]],unoccupied:[[8,2],[8,6]],actors:[{ink:1,cell:[2,3]},{ink:2,cell:[2,6]}],
  directions:[{action:'ACTION1',axis:[0,-1],evidence:prior}],role:{moved:true,contact:false,capacity:0}};
function render(facts:ActorChoiceFacts){
  const value=actorChoiceRationale(facts,evidence);
  assert.ok(value,`Missing source mechanism ${facts.kind}`);
  const captured=captureChoiceRationale(value,{observationRef:current,sequence:4,level:1,stepIndex:facts.index});
  assert.ok(captured);
  const text=resolutionSentence(captured.clause,[],captured);
  assert.ok(text,'Decision-time facts bind a causal clause even when its nouns have no display coordinate');
  return {text,choice:captured};
}

test('actor calibration distinguishes a visual recipient cue from a measured opposite movement',()=>{
  const first=render({...base,calibration:{mark:7,firstEligible:true}});
  const reverse=render({...base,knownSelection:prior,calibration:{mark:7,firstEligible:true,reversal:{command:'ACTION1',from:[2,4],evidence:prior}}});
  assert.match(first.text,/may mark.*needs.*measured movement/);
  assert.match(reverse.text,/marked.*Up moved.*check whether Down returns/);
  assert.doesNotMatch(first.text,/Up moved/);
  assert.deepEqual(reverse.choice.facts.calibration,(reverse.choice.facts.calibration));
});

test('hydraulic preparation names the untested surface effect and the real approach-cost comparison',()=>{
  const hydraulic:NonNullable<ActorChoiceFacts['hydraulic']>={control:[6,4],release:false,surfaces:[[8,4],[8,5]],supportEvidence:prior,cost:2,
    alternatives:[{actor:1,control:[6,4],cost:2},{actor:2,control:[6,4],cost:4}]};
  const matching=render({...base,kind:'test_observed_hydraulic_phase',planned:2,hydraulic});
  const unbound=render({...base,kind:'test_observed_hydraulic_phase',planned:2,hydraulic:{...hydraulic,surfaces:[],alternatives:[hydraulic.alternatives[0]!]}});
  assert.match(matching.text,/marked control.*2 marked surfaces share.*check whether.*activates.*test requires.*minimizes/i);
  assert.match(unbound.text,/marked control.*lacks the measured response/);
  assert.doesNotMatch(unbound.text,/share|minimizes|0 marked surfaces/);
  assert.equal((matching.choice.facts.hydraulic as any).alternatives[1].cost,4);
});

test('releasing an occupied hydraulic control checks persistence after an actual support response',()=>{
  const releasing:NonNullable<ActorChoiceFacts['hydraulic']>={control:[6,4],release:true,surfaces:[[8,4]],responseEvidence:prior,cost:1,alternatives:[]};
  const before=render({...base,hydraulic:{...releasing,release:false,responseEvidence:undefined}});
  const after=render({...base,hydraulic:releasing});
  assert.match(after.text,/occupies.*occupancy.*changed the support.*check whether the release preserves/i);
  assert.doesNotMatch(before.text,/changed the support/);assert.notEqual(before.choice.criterion,after.choice.criterion);
});

test('linked transport preparation distinguishes a fresh control test from required reflection alignment',()=>{
  const pressure:NonNullable<ActorChoiceFacts['pressure']>={purpose:'independent_test',control:[4,6],outcome:'either',reserved:[[8,6]],clear:[],
    barriers:[[9,2],[9,7]],alignment:[{stance:[4,6],destination:[11,2],ray:[[6,4],[9,2]]},{stance:[4,8],destination:[11,7],ray:[[6,7],[9,7]]}],
    routeCost:3,score:847,alternatives:[{kind:'test_independent_pressure_before_transport',score:847,control:[4,6],routeCost:3}],evidence:[prior]};
  const trial=render({...base,kind:'test_independent_pressure_before_transport',pressure});
  const alignment=render({...base,kind:'prepare_actor_and_load_path_to_linked_control',pressure:{...pressure,purpose:'transport_alignment',outcome:'actor',clear:[[2,5]]}});
  assert.match(trial.text,/marked control.*lacks the recorded test.*check whether.*changes.*test requires the occupancy/i);
  assert.match(alignment.text,/modeled rays cross 2 gated passages.*modeled transfer requires the alignment of 2 pieces.*reserved control.*release of 1 other control/i);
  assert.doesNotMatch(alignment.text,/lacks the recorded test/);
  assert.notEqual(trial.choice.criterion,alignment.choice.criterion);
});

test('a persistent weight and an auxiliary release make different parts of the same transfer possible',()=>{
  const pressure:NonNullable<ActorChoiceFacts['pressure']>={purpose:'persistent_weight',control:[4,6],outcome:'load',reserved:[[8,6]],clear:[],barriers:[[9,2]],alignment:[],
    routeCost:2,score:898,alternatives:[{kind:'place_weight_for_shared_gate',score:898,control:[4,6],routeCost:2},{kind:'other',score:795,control:[4,8],routeCost:5}],evidence:[prior]};
  const weight=render({...base,pressure});
  const release=render({...base,pressure:{...pressure,purpose:'auxiliary_release',outcome:'release',reserved:[]}});
  assert.match(weight.text,/crossing requires.*check whether.*object holds.*free both pieces.*preserves/i);
  assert.match(release.text,/closed passage blocks.*check whether.*release.*opens/i);
  assert.doesNotMatch(release.text,/preserves the occupancy/);assert.notEqual(weight.choice.criterion,release.choice.criterion);
});

test('a contact above measured capacity stays a trial, and one-object contact is a different question',()=>{
  const contact={at:[3,3] as const,stance:[2,3] as const,rowLength:3,unknownCommand:false,observedCapacity:2,withdrawal:false};
  const larger=render({...base,kind:'test_extended_chain_capacity',contact});
  const individual=render({...base,kind:'test_reachable_object_contact',contact:{...contact,rowLength:1}});
  assert.match(larger.text,/3 objects.*moved 2 objects.*check whether.*moves 3 objects/i);
  assert.doesNotMatch(individual.text,/moved 2 objects/);
  assert.notEqual(larger.choice.criterion,individual.choice.criterion);
  const withdrawal=render({...base,kind:'test_displacement_on_withdrawal',contact:{...contact,rowLength:1,withdrawal:true}});
  assert.match(withdrawal.text,/check whether.*follows.*withdrawal/i);
});

test('contact preparation cites the needed stance and an earlier remote exchange when it exists',()=>{
  const contact={at:[3,3] as const,stance:[2,3] as const,rowLength:1,unknownCommand:true,observedCapacity:0,withdrawal:false};
  const approach=render({...base,kind:'test_observed_object_interaction',planned:4,contact});
  const contrast=render({...base,kind:'test_observed_object_interaction',planned:4,contact:{...contact,contrastEvidence:prior}});
  assert.match(approach.text,/planned contact requires.*position/);
  assert.match(contrast.text,/other command exchanged the remote patterns/);
  assert.doesNotMatch(approach.text,/remote patterns/);
  assert.equal((contrast.choice.facts.contact as any).contrastEvidence,prior);
});

test('control appearance motivates a hypothesis until the earlier occupancy test supplies evidence',()=>{
  const control={at:[4,3] as const,passages:[[5,3] as const],evidence:[] as string[],release:false,matchingAppearance:true};
  const candidate=render({...base,kind:'test_linked_control_effect',control});
  const known=render({...base,kind:'verify_distant_response_on_releasing_control',control:{...control,evidence:[prior],release:true}});
  assert.match(candidate.text,/share the color.*check whether the occupancy/i);
  assert.doesNotMatch(candidate.text,/changed/);
  assert.match(known.text,/occupancy.*changed.*check whether the release/i);
  assert.notEqual(candidate.choice.criterion,known.choice.criterion);
});

test('an object holding a control remains hypothetical until an independent retention return',()=>{
  const control={at:[4,3] as const,passages:[[5,3] as const],evidence:[prior],release:false,heldByObject:true};
  const first=render({...base,kind:'place_weight_for_shared_gate',control});
  const retained=render({...base,kind:'measure_gate_retained_after_actor_leaves',control:{...control,independentlyRetained:true}});
  assert.match(first.text,/movable object may hold/);
  assert.match(retained.text,/movable object can hold/);
  assert.match(retained.text,/release both pieces to use/);
});

test('transfer preparation describes measured gain while the projected landing remains unexecuted',()=>{
  const alignment={mirror:[4,4] as const,stance:[2,4] as const,destination:[4,6] as const,gain:3};
  const near=render({...base,kind:'approach_a_visible_transfer_alignment',alignment});
  const farther=render({...base,kind:'approach_a_visible_transfer_alignment',alignment:{...alignment,gain:1}});
  assert.match(near.text,/transfer.*requires the alignment.*projected landing reduces.*3 cells/);
  assert.match(farther.text,/1 cell/);
  const trial=render({...base,kind:'verify_visible_transport_destination',alignment,reflection:{landings:[[4,6]],visible:true}});
  assert.match(trial.text,/visible outline matches.*check whether.*reaches/i);
  assert.doesNotMatch(trial.text,/piece reached/);
  const selection=render({...base,command:'ACTION6',select:2,kind:'select_actor_for_relay_plan',
    reflection:{landings:[[4,6]],visible:true,knownCommand:'ACTION5',evidence:prior}});
  assert.match(selection.text,/Space produced the transfer/);
  assert.doesNotMatch(selection.text,/Click produced the transfer/);
  const movedMirror=render({...base,kind:'test_reflector_move_for_access',alignment:{...alignment,gain:-4,distanceToMarks:4}});
  assert.match(movedMirror.text,/leaves 4 cells before the marked destination/);
  assert.doesNotMatch(movedMirror.text,/reduces.*-4/);
});

test('a changed preparation fact alters whether coverage is preserved or first completed',()=>{
  const coverage={controls:[[2,2] as const,[3,2] as const],gate:[4,2] as const,purpose:'maintain_control_coverage',openBefore:true,openAfter:true,changedPieces:[]};
  const held=render({...base,kind:'maintain_measured_coverage_between_actors',coverage});
  const newlyHeld=render({...base,kind:'maintain_measured_coverage_between_actors',coverage:{...coverage,openBefore:false}});
  assert.match(held.text,/keeps all controls occupied/);
  assert.match(newlyHeld.text,/check whether the simultaneous occupancy opens/i);
  assert.doesNotMatch(newlyHeld.text,/keeps all controls occupied/);
  const trial=render({...base,kind:'measure_motion_for_cooperative_coverage',coverageCalibration:{nearby:3,approach:2,unmeasuredDirection:true}});
  assert.match(trial.text,/3 nearby pieces.*2 preparatory commands.*needs.*measured effect/);
  const initial=render({...base,kind:'verify_controller_for_cooperative_coverage',select:2,coverageSelection:{controls:3,blockedPassages:1}});
  const lessMeasured=render({...base,kind:'compare_controller_for_cooperative_coverage',select:2,
    coverageSelection:{controls:3,blockedPassages:1,activeReturns:5,selectedReturns:2}});
  assert.match(initial.text,/3 marked controls and 1 closed passage need.*measured relation/);
  assert.match(lessMeasured.text,/5 observed returns.*2 observed returns/);
  assert.notEqual(initial.choice.criterion,lessMeasured.choice.criterion);
});

test('support placement cites a witnessed material effect only when it is retained',()=>{
  const relay={goals:[[8,2] as const,[8,6] as const],remaining:5,addedSupports:[[4,3] as const],movedLoads:[],finalActors:[[8,2] as const,[8,6] as const]};
  const trial=render({...base,kind:'compose_reflection_and_support_access',relay});
  const known=render({...base,kind:'compose_reflection_and_support_access',relay:{...relay,supportKnown:prior}});
  assert.match(trial.text,/check whether the movable object forms the foothold/i);
  assert.match(known.text,/movable object formed the foothold/);
  assert.doesNotMatch(known.text,/check whether the movable object forms/);
});

test('a later transfer or contact supplies a distinct prerequisite for intermediate route steps',()=>{
  const relay={goals:[[8,2] as const,[8,6] as const],remaining:5,addedSupports:[],movedLoads:[],finalActors:[[8,2] as const,[8,6] as const],
    future:{kind:'transfer' as const,at:[3,4] as const,target:[6,4] as const,remaining:3,command:'ACTION5',evidence:prior}};
  const align=render({...base,kind:'compose_group_destination_after_access',relay});
  const contact=render({...base,kind:'compose_group_destination_after_access',relay:{...relay,future:{...relay.future,kind:'contact',
    objectFrom:[[4,4]],objectTo:[[5,4]]}}});
  assert.match(align.text,/measured transfer requires the alignment.*can project the landing/);
  assert.match(contact.text,/displacement of 1 movable object requires the contact.*may prepare the clearance/);
  assert.match(contact.text,/2 matching destinations stay empty.*model.*predicts the simultaneous occupancy/);
  assert.doesNotMatch(contact.text,/route requires|route leads/);
});

test('battery restoration uses witnessed returns, while an unmeasured inverse stays a test',()=>{
  const battery={phase:'return' as const,from:'b',anchor:'a',command:{action_ref:'ACTION2',data:{}},prediction:'restore',
    recovery:'witnessed_return_path',alternatives:2,returnCommands:3,evidence:[prior]};
  const known=render({...base,kind:'restore_reference_for_element_tests',battery});
  const inverse=render({...base,kind:'restore_reference_for_element_tests',battery:{...battery,recovery:'test_one_predicted_inverse',returnCommands:1}});
  assert.match(known.text,/2 untested inputs need.*observed route of 3 commands can restore/);
  assert.match(inverse.text,/check whether Down reverses/i);
  assert.doesNotMatch(inverse.text,/observed route/);
});

test('battery input selection exposes a return-cost criterion or a changed-condition comparison',()=>{
  const battery={phase:'measure' as const,from:'a',anchor:'a',command:{action_ref:'ACTION2',data:{}},prediction:'compare',
    recovery:'witnessed_return_from_predicted_outcome',alternatives:2,returnCommands:2,evidence:[prior],
    selection:{contrast:false,risk:'clear_step' as const,returnCost:2,alternatives:[]}};
  const cost=render({...base,kind:'compare_element_responses',battery});
  const comparison=render({...base,kind:'compare_element_responses',battery:{...battery,comparison:{anchor:'b',evidence:prior,condition:'selected_actor'}}});
  assert.match(cost.text,/ranks first by the cost of 2 return commands/);
  assert.match(comparison.text,/before the change of the recipient.*check whether.*preserves/i);
  assert.notEqual(cost.choice.criterion,comparison.choice.criterion);
});

test('detached control preparation states what must be loaded before the known control changes',()=>{
  const detached={target:[5,3] as const,required:[3,3] as const,payload:true,finish:false,arrives:false,known:true};
  const payload=render({...base,kind:'prepare_payload_under_measured_control',detached});
  const isolated=render({...base,kind:'test_control_separate_from_observed_receiver',detached:{...detached,payload:false}});
  assert.match(payload.text,/test.*requires.*object.*before the change/);
  assert.match(isolated.text,/surface.*matches.*check whether.*changes the receiver.*stays occupied/i);
});

test('a changed premise explicitly revises the reason and preserves its earlier proof',()=>{
  const facts={...base,kind:'bring_actor_to_unoccupied_destination',to:[3,3] as const};
  const unchanged=render(facts);
  const revised=render({...facts,revision:{kind:'changed_appearance',at:[3,3],evidence:[prior],remaining:4}});
  assert.doesNotMatch(unchanged.text,/changed/);
  assert.match(revised.text,/appearance.*changed so.*requires a new route|appearance.*changed so.*requires the new route/);
  assert.deepEqual((revised.choice.facts.revision as any).evidence,[prior]);
});

test('selection and joint destinations preserve the already occupied target',()=>{
  const selected=render({...base,kind:'verify_transfer_of_control',select:2,selectionTargets:[[8,2],[8,6]],preserved:[8,2],unoccupied:[[8,6]]});
  const moving=render({...base,kind:'bring_actor_to_unoccupied_destination',preserved:[8,2],unoccupied:[[8,6]]});
  assert.match(selected.text,/2 similar pieces match 2 destinations/);
  assert.match(moving.text,/simultaneous occupancy.*1 matching destination stays empty.*preserves the occupancy/);
});

test('an unrecognized actor mechanism is an explicit coverage gap',()=>{
  assert.equal(actorChoiceRationale({...base,kind:'unrecognized_choice'},evidence),undefined);
});

test('a witnessed exchange justifies an access model but reversing it remains a new test',()=>{
  const reversal=render({...base,exchangeTrial:{from:[2,3],to:[7,3],evidence:prior}});
  const access=render({...base,relay:{goals:base.goals,remaining:3,addedSupports:[],movedLoads:[],swap:'actor',
    finalActors:[[8,2],[8,6]],future:{kind:'transfer',at:[5,3],target:[8,2],remaining:2,command:'ACTION5',evidence:prior}}});
  assert.equal(reversal.choice.criterion,'actors.test_reverse_exchange');
  assert.match(reversal.text,/remote patterns exchanged.*check whether Down restores/i);
  assert.equal(access.choice.criterion,'actors.exchange_for_access');
  assert.match(access.text,/measured exchange can allow.*other region.*measured transfer requires.*alignment/);
  assert.doesNotMatch(reversal.text,/Down restored/);
});

test('object placement and held access explain the later physical dependency rather than only the route',()=>{
  const relay:NonNullable<ActorChoiceFacts['relay']>={goals:base.goals,remaining:4,addedSupports:[],movedLoads:[[3,3]],
    finalActors:[[8,2],[8,6]],future:{kind:'contact',at:[4,3],remaining:2,command:'ACTION4',objectFrom:[[5,3]],objectTo:[[6,3]]}};
  const placement=render({...base,relay,objectMove:{from:[[3,3]],to:[[4,3]]}});
  assert.equal(placement.choice.criterion,'actors.prepare_object_placement');
  assert.match(placement.text,/displacement of 1 movable object requires.*contact.*prepare the clearance/);
  const hold={...relay,movedLoads:[],held:{control:[4,5] as const,before:true,after:true}};
  const preserved=render({...base,relay:hold});
  const released=render({...base,relay:{...hold,held:{...hold.held,after:false}}});
  assert.equal(preserved.choice.criterion,'actors.preserve_conditional_access');
  assert.match(preserved.text,/crossing open while.*control.*stays occupied/);
  assert.doesNotMatch(preserved.text,/check whether.*release/);
  assert.match(released.text,/check whether the release.*preserves the loaded footholds/i);
});

test('an observed retained support differs from a newly proposed joint contact',()=>{
  const retained=render({...base,detached:{target:[5,3],required:[3,3],payload:false,finish:true,arrives:false,known:true}});
  assert.equal(retained.choice.criterion,'actors.use_retained_control_effect');
  assert.match(retained.text,/held control preserved the observed support.*simultaneous occupancy/);
  const joint=render({...base,contact:{at:[3,3],stance:[2,3],rowLength:2,unknownCommand:false,observedCapacity:0,withdrawal:false}});
  const bounded=render({...base,contact:{at:[3,3],stance:[2,3],rowLength:2,unknownCommand:false,observedCapacity:1,withdrawal:false}});
  assert.equal(joint.choice.criterion,'actors.test_joint_contact');
  assert.match(joint.text,/reachable row contains 2 objects.*check whether Down moves 2 objects/i);
  assert.doesNotMatch(joint.text,/moved 1 object/);
  assert.match(bounded.text,/moved 1 object.*earlier test/);
});

test('bound experiments distinguish a witnessed loss, a proposed holder and an established access relation',()=>{
  const loss=render({...base,experiment:{goal:'separate_from_loss_risk',terminal:false,effect:'control',lossEvidence:prior}});
  const access=render({...base,experiment:{goal:'gain_access',terminal:false,effect:'control',destination:[4,4],passage:[6,4],holder:'reflector'}});
  const destinations=render({...base,experiment:{goal:'occupy_destinations',terminal:true,effect:'control',knownAccess:prior}});
  assert.equal(loss.choice.criterion,'actors.separate_from_loss_risk');
  assert.match(loss.text,/earlier approach ended the trial.*avoids the repeated pattern/);
  assert.equal(access.choice.criterion,'actors.gain_access');
  assert.match(access.text,/share the color.*check whether the reflector holds.*releases both pieces/i);
  assert.doesNotMatch(access.text,/reflector kept/);
  assert.equal(destinations.choice.criterion,'actors.occupy_destinations');
  assert.match(destinations.text,/reflector kept the passage open.*simultaneous occupancy/);
});

test('source recoveries distinguish consumed material, cyclic motion and an available route from the entry',()=>{
  const cases:ActorStopFacts[]=[
    {reason:'material_loss',before:3,remaining:2,unexpected:['4,3'],expected:[],command:'ACTION2',beforeRef:prior},
    {reason:'motion_cycle',cycle:['a','b'],visits:['a','b','a','b','a','b','a'],repetitions:3,recovered:0},
    {reason:'support_recovery',entry:prior,route:[{actor:0,action:'ACTION2'},{actor:1,action:'ACTION3'}],cost:3,budget:10,currentSearchExhausted:true},
    {reason:'control_recovery',entry:prior,route:[{actor:0,action:'ACTION2'}],currentRouteRefuted:true},
    {reason:'revision_restart',checked:2,previousMirrors:'a',currentMirrors:'b',laws:3},
    {reason:'terminal_movement',route:'observed-route'},
  ];
  const rendered=cases.map(facts=>{
    const choice=actorStopRationale(facts,evidence);
    const captured=captureChoiceRationale(choice,{observationRef:current,sequence:4,level:1,stepIndex:0});
    assert.ok(captured);
    return resolutionSentence(captured.clause,[],captured)!;
  });
  assert.match(rendered[0]!,/from 3 objects to 2 objects.*1 unplanned foothold/);
  assert.match(rendered[1]!,/2 positions.*3 cycles/);
  assert.match(rendered[2]!,/initial arrangement.*2 steps.*3 commands fit 10 remaining commands/);
  assert.match(rendered[3]!,/current arrangement cannot reach.*initial arrangement/);
  assert.match(rendered[4]!,/2 tested arrangements.*3 measured rules/);
  assert.match(rendered[5]!,/earlier movement ended the game/);
});
