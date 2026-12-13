import assert from 'node:assert/strict';
import test from 'node:test';
import { choiceReasonClause, type CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence, action, noun } from '../src/sic/reasoning-english.ts';
import { measuredEdit, measuredStepReason } from '../src/sic/measured-step-reason.ts';
import { splitMaterialStep } from '../src/sic/split-material-step.ts';
import { composeCrossingReturn, readCrossingReturn } from '../src/sic/crossing-return.ts';
import { observedCodeReturn } from '../src/sic/code-route-return.ts';

const old = 'room:epoch:1:revision:4:frame:aaa', now = 'room:epoch:1:revision:9:frame:bbb';
const afterRef = 'room:epoch:1:revision:10:frame:ccc';
const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC',
  '#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#895D3B','#4FCC30','#A356D6'];
function capture(criterion: string, facts: Record<string,unknown>): CapturedChoiceRationale {
  return { schema:'sic.choice.v1', capturedAt:{level:1,sequence:8,stepIndex:0,observationRef:now},
    clause:action('test',{object:noun('pattern')}), expected:action('test',{object:noun('change')}),
    criterion, facts, evidence:[now,old] };
}
const render = (c: CapturedChoiceRationale) => {
  const why = measuredStepReason(c);
  assert.ok(why && isReasoningClause(why));
  assert.deepEqual(why,choiceReasonClause(c));
  return renderSentence(why,palette);
};
const effect = { motion:[0,0], hue:9, ref:old };
const edit = {phase:'edit', program:['1','0'], wanted:['1','7'], column:1, bit:0, columns:2, nextOn:true,
  routeSelection:{kind:'fewest_edits',edits:3}, effect, effects:[{...effect,word:'7'}], settingCount:3,
  remainingEdits:3, settingBox:[2,7,4,7], selected:[3,7], target:[1,2], goalPose:{hue:9} };
const program = (f={}) => capture('code.prepare_measured_route',{...edit,...f});

test('an instruction identifies its switch, its effect on a later run and its outstanding edits',()=>{
  const first = program(), last = program({bit:2,program:['1','6'],remainingEdits:1});
  assert.match(render(first),/instruction at step 2 requires all 3 switches active.*blue target.*3 edits remain.*switch 1 at row 8, column 4/i);
  assert.match(render(last),/1 edit remains.*complete the measured pattern/);
  const move={motion:[-1,0],ref:old};
  assert.match(render(program({effect:move,effects:[{...move,word:'7'}],goalPose:undefined})),/leftward move/);
  for(const patch of [{bit:1},{column:0},{nextOn:false},{remainingEdits:2},{settingBox:[2,7,6,7]},
    {projected:true},{effects:[...edit.effects,...edit.effects]},{goalPose:{hue:8}}])
    assert.equal(measuredStepReason(program(patch)),undefined);
  assert.equal(measuredEdit({...first,evidence:[now]}),undefined);
});

test('only a matched edit can report how many switches are left to change',()=>{
  const before = Array.from({length:9},()=>Array(9).fill(0)), after=structuredClone(before);
  after[7]![3]=7;
  const receipt={sequence:9,fromLevel:1,toLevel:1,command:6,clickPosition:[3,7],
    nativeCheck:{reason:'program_edit_observed',matched:true,observationRef:afterRef,observationFacts:{
      schema:'sic.program-return.v1',beforeRef:now,afterRef,point:[3,7],values:[0,7],actor:[0,0,1,1],kind:'edit'}}};
  const result=()=>observedCodeReturn(program(),receipt as never,false,{before,after});
  assert.match(renderSentence(result()!),/became active.*piece stayed unchanged.*2 edits remain at step 2/);
  after[0]![0]=7;
  assert.equal(result(),undefined);
});

test('several fitting models and earlier successful color changes are different counts',()=>{
  const trials=[{address:'2,3',expected:8,actual:8,ref:old,hypotheses:['observed_local_rewrite']}];
  const f={point:[1,1],fits:2,support:2,before:11,expected:9,unchangedSources:true,
    sources:[{point:[1,3],value:9},{point:[3,1],value:9}],candidates:[{point:[1,1],support:2},{point:[2,2],support:2}],
    priorRewrites:trials,effectSupportScope:{initialColor:11,independentReturns:1,matchingTargetReturns:0,requiredIndependentReturns:2},
    sameColor:0,stepEffectKnown:false};
  const cell = (patch={})=>capture('field-repair.model-consensus-and-independent-rewrite.v1',{...f,...patch});
  assert.match(render(cell()),/2 retained models predict blue.*yellow cell at pixel \(2, 2\).*2 tied repairs.*An earlier click produced red from yellow.*This click tests/);
  for(const patch of [{priorRewrites:[...trials,...trials]},{stepEffectKnown:true},{sameColor:1},
    {continuation:true},{candidates:f.candidates.slice().reverse()}]) assert.equal(measuredStepReason(cell(patch)),undefined);
  assert.equal(measuredStepReason({...cell(),evidence:[now]}),undefined);
});

test('a shared color cannot distinguish the two lines, and a stationary attempt proves no advance',()=>{
  const base = {schema:'sic.crossing-return.v1',beforeRef:now,afterRef,kind:'advanced',cell:[1,2],axis:0,ink:9,
    peerInk:9,visible:9,target:9,prior:0,changed:true,matches:6,total:6};
  const text=(patch={})=>renderSentence(composeCrossingReturn(readCrossingReturn({...base,...patch},now,afterRef)!),palette);
  assert.match(text(),/shared blue.*cannot identify.*level remained open/);
  assert.doesNotMatch(text(),/from the (row|column)|completed/);
  assert.match(text({completion:{level:1,frameIndex:1}}),/in frame 2.*completed level 1/);
  assert.match(text({peerInk:10,kind:'unchanged',visible:0,changed:false,matches:2}),/did not reach.*center remained white.*remains unconfirmed/);
});

test('a reserved square and a measured pair require a unique comparison and an intact recipe',()=>{
  const a={box:[1,2,1,2],point:[1,2],side:1,color:10}, b={...a,box:[5,2,5,2],point:[5,2]};
  const kept={...a,box:[8,2,8,2],point:[8,2],color:14};
  const next={box:[2,1,3,2],point:[2.5,1.5],side:2,color:6};
  const recipe={input:10,inputSide:1,output:6,outputSide:2,evidence:old};
  const option={gap:4,input:a,partner:b,recipe,sharedClickUnavailable:false};
  const selection={criterion:'distance_order_preserve_supply',compared:[option],gap:4,immediate:true,supplyPreserved:true,reserved:1};
  const c=capture('merge-for-demand.material-compatibility-and-preservation.v1',{variant:'split',intent:'merge',criterion:selection.criterion,
    before:[a,b,kept],projected:[kept,next],gap:4,totalPieces:3,compatibleInputs:true,recipeKnown:true,recipe,reserved:1,selection});
  assert.deepEqual(splitMaterialStep(c)?.point,[3,2]);
  assert.match(render(c),/cyan squares.*should form.*magenta square.*Preserve 1 reserved square/);
  assert.equal(splitMaterialStep({...c,evidence:[now]}),undefined);
  for(const patch of [{projected:[next]},{selection:{...selection,compared:[option,option]}},{recipeInduced:true}])
    assert.equal(splitMaterialStep({...c,facts:{...c.facts,...patch}}),undefined);
});
