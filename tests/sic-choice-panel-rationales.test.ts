import test from 'node:test';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import assert from 'node:assert/strict';
import { panelChoice, type PanelChoiceFacts, type PanelChoicePhase } from '../src/sic/choice-panel-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
const ref='panel-review:epoch:2:revision:12:frame:abc';
const base={command:{action_ref:'ACTION6',data:{x:45,y:9}},target:[18,14,19,15] as const,peer:[4,8,5,9] as const,
  actor:[8,12,9,13] as const,routeLength:4,changedPixels:2,beforeDistance:8,afterDistance:4,
  selectorDepth:2,comparison:[{distance:6,depth:2},{distance:10,depth:1}],previousCommand:'ACTION6:49,9',
  bridge:{gain:12,cost:5,marker:[4,8,5,9] as const,support:[8,4,23,7] as const,compared:[{gain:12,cost:5},{gain:12,cost:7}]},source:{measuredReturn:ref}};
function explain(phase:PanelChoicePhase,fields:Partial<PanelChoiceFacts>={}){
  const raw=panelChoice({...base,phase,...fields},[ref]);
  const choice=captureChoiceRationale(raw,{observationRef:ref,sequence:11,level:2,stepIndex:0});assert.ok(choice);
  const why=resolutionSentence(choice.clause,[],choice);assert.ok(why);
  assert.notEqual(why,resolutionSentence(choice.goal,[],choice));return {choice,why};
}
const phases:PanelChoicePhase[]=['uncover_source','reach_bridge_control','reach_mechanism_control','reach_matching_marker','reach_floor_edge',
  'compare_marker','reuse_terrain_change','move_attached_support','align_support','test_new_control','retest_transient_control',
  'prepare_selector','test_new_terrain_context','measure_direction','test_landing_outline','select_matching_peer',
  'recheck_direction_after_click','recheck_prior_level_direction','test_panel_control','compare_non_point_control'];
for(const phase of phases)test(`panel premise ${phase} remains bound to prior evidence and distinct from its objective`,()=>{
  const {choice}=explain(phase);assert.equal(choice.criterion,'panel.'+phase);assert.deepEqual(choice.evidence,[ref]);
});
test('a color analogy and an earlier matching landing produce different preparation reasons',()=>{
  const analogy=explain('reach_matching_marker',{linked:false}),learned=explain('reach_matching_marker',{linked:true});
  assert.match(analogy.why,/color of the control/);assert.match(learned.why,/earlier landing/);
  assert.notEqual(analogy.why,learned.why);
});
test('the selected marker criterion changes from distance to preparation cost when distances tie',()=>{
  const distance=explain('prepare_selector'),cost=explain('prepare_selector',{comparison:[{distance:6,depth:2},{distance:6,depth:4}]});
  assert.match(distance.why,/6 pixels are less than 10 pixels/);assert.match(cost.why,/2 clicks are less than 4 clicks/);
});
test('an observed transient response is not made permanent by a changed test configuration',()=>{
  const unchanged=explain('retest_transient_control',{changedPixels:0}),changed=explain('retest_transient_control',{changedPixels:7});
  assert.notEqual(changed.why,unchanged.why);assert.match(changed.why,/7 pixels differ/);
  assert.match(changed.why,/may stay visible/);
});
test('an attached support stays an experiment until a crossing placement is planned',()=>{
  const experiment=explain('move_attached_support',{predicted:false}),crossing=explain('move_attached_support',{predicted:true});
  assert.match(experiment.why,/attachment requires the confirmation/);assert.match(crossing.why,/projected crossing requires/);
});
test('bridge access retains the additional reachable floor and measured preparation cost',()=>{
  const original=explain('reach_bridge_control');
  const changed=explain('reach_bridge_control',{bridge:{...base.bridge,gain:3,cost:8}});
  assert.match(original.why,/access of 12 additional footings/);
  assert.match(original.why,/selected route has 5 commands/);
  assert.match(changed.why,/access of 3 additional footings/);
  assert.match(changed.why,/selected route has 8 commands/);
  assert.notEqual(original.why,changed.why);
});

test('a recalled direction needs the preceding measurement and both unchanged returns',()=>{
  const prior='panel-review:epoch:1:revision:4:frame:def', click='panel-review:epoch:2:revision:11:frame:abc';
  const facts: PanelChoiceFacts = {phase:'recheck_prior_level_direction',command:{action_ref:'ACTION3',data:{}},
    source:{recalledDirection:{inputs:['ACTION3'],refs:[prior]},stationaryClickRefs:[click,ref]}};
  const draft=panelChoice(facts,[prior,click,ref]);
  assert.ok(draft.expected);
  const why=renderSentence(draft.clause);
  assert.match(why ?? '',/Left changed the board.*[2Tt].*clicks left this board unchanged.*SIC tests Left to check whether a shape moves/);
  assert.match(renderSentence(draft.expected) ?? '',/after Left.*a shape moves.*appearance.*board stays unchanged/);
  for (const evidence of [[prior,ref],[click,ref]]) assert.equal(panelChoice(facts,evidence).expected,undefined);
  assert.equal(panelChoice({...facts,source:{...facts.source,stationaryClickRefs:[ref,ref]}},[prior,ref]).expected,undefined);
});
