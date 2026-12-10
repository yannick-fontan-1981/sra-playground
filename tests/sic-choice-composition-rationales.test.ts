import test from 'node:test';
import assert from 'node:assert/strict';
import { sequenceCompositionChoice, relationalCompositionChoice, rewriteCompositionChoice,
  operandCompositionChoice, fieldCompositionChoice } from '../src/sic/choice-composition-rationales.ts';
import { chooseSequence } from '../src/sic/test-observed-compositions.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { Step } from '../src/sic/composition-context.ts';
import type { Rewrite } from '../src/sic/rewrite-composition.ts';
import type { OperandPlan } from '../src/sic/operand-composition.ts';
import type { FieldForecast } from '../src/sic/compose-field-relations.ts';
const current='composed-choice:epoch:1:revision:9:frame:abcdef09',prior='composed-choice:epoch:1:revision:3:frame:abcdef03';
const refs=[current,prior],control=(id:number)=>({action_ref:'ACTION'+id,data:{}});
function text(choice:ChoiceRationale){
  const captured=captureChoiceRationale(choice,{observationRef:current,sequence:9,level:1,stepIndex:0});
  assert.ok(captured,JSON.stringify(choice));const why=resolutionSentence(choice.clause,[],captured);assert.ok(why);
  assert.notEqual(why,resolutionSentence(choice.goal,[],captured));return why;
}
const score=(values:number[])=>({command:control(2),score:values});
test('the source ranking callback records the actual current-board comparison before a return exists',()=>{
  const history:Step[]=[{source:'board',target:'board',key:'ACTION1',effect:'unchanged',repeated:false,evidence:prior}];
  let source:ChoiceRationale|undefined;
  const first=chooseSequence(history,'board',[control(1),control(2)],(chosen,alternative,depth)=>{
    source=sequenceCompositionChoice(chosen,alternative,depth,refs);
  });
  assert.deepEqual(first,control(2));assert.equal(source?.criterion,'composition.untried_current_board');
  assert.match(text(source!),/does not have the test of Down/);
  const before=text(source!);
  history.push({source:'board',target:'board',key:'ACTION2',effect:'unchanged',repeated:false,evidence:current});
  chooseSequence(history,'board',[control(1),control(2)],(chosen,alternative,depth)=>{
    source=sequenceCompositionChoice(chosen,alternative,depth,refs);
  });
  assert.notEqual(source?.criterion,'composition.untried_current_board');
  assert.notEqual(text(source!),before,'A newly observed fact changes the causal ranking explanation');
});
for(const [difference,criterion] of [[1,'fewer_current_board_trials'],[2,'fewer_matching_suffix_trials'],
  [3,'fewer_matching_suffix_trials'],[4,'fewer_total_trials'],[5,'fewer_total_trials'],[6,'retained_sequence_preference']] as const){
  test(`sequence ranking preserves the separating score dimension: ${criterion} ${difference}`,()=>{
    const a=[1,2,2,2,2,2,-0.8],b=[...a];b[difference]=difference===6?-0.5:3;
    const choice=sequenceCompositionChoice(score(a),{command:control(4),score:b},2,refs);
    assert.equal(choice.criterion,'composition.'+criterion);assert.ok(text(choice));
    assert.equal(choice.facts.difference,difference);
    const tied=sequenceCompositionChoice(score(a),{command:control(4),score:a},2,refs);
    assert.equal(tied.criterion,'composition.retained_input_order');assert.notEqual(text(choice),text(tied));
  });
}
test('one admitted command is reported as a domain limit rather than a winning comparison',()=>{
  const only=sequenceCompositionChoice(score([0,0,0,0,-0.5]),undefined,1,refs);
  assert.equal(only.criterion,'composition.only_admitted_command');assert.match(text(only),/1 eligible command/);
  assert.doesNotMatch(text(only),/less than|before Right/);
});
const relation={command:control(4),goal:{gap:8,actor:'a',target:'b'},score:[0,1,0,7,8],alternative:[1,1,0,7,8],priority:0};
test('a reducing movement stays hypothetical, while its previous observed convergence can authorize continuation',()=>{
  const ongoing=relationalCompositionChoice(relation,refs),first=relationalCompositionChoice({...relation,priority:null,alternative:undefined},refs);
  assert.match(text(ongoing),/earlier return reduced the gap/);assert.match(text(ongoing),/may reduce the gap/);
  assert.doesNotMatch(text(first),/earlier return reduced the gap/);assert.notEqual(ongoing.criterion,first.criterion);
});
for(const priority of [1,2,3,4,-1])test(`relational comparison retains separating criterion ${priority}`,()=>{
  const alternative=[...relation.score];if(priority>=0)alternative[priority]=(relation.score[priority]??0)+1;
  const choice=relationalCompositionChoice({...relation,alternative,priority},refs);assert.ok(text(choice));
  assert.notEqual(choice.criterion,'composition.continue_observed_convergence');
});
const rewrites:Rewrite[]=[{op:'ACTION1',ref:1,count:2,size:1,changes:[[4,0,1]]},
  {op:'ACTION2',ref:2,count:2,size:1,changes:[[4,1,2]]}];
test('a preparation names the cell state needed by the next rewrite, and loses that claim without the dependency',()=>{
  const enabled=rewriteCompositionChoice({steps:rewrites,index:0,origin:'same-board'},refs);
  assert.match(text(enabled),/Down requires 1 changed cell/);assert.match(text(enabled),/Up can prepare/);
  const unrelated=structuredClone(rewrites);unrelated[1]!.changes=[[8,1,2]];
  const noLink=rewriteCompositionChoice({steps:unrelated,index:0,origin:'same-board'},refs);
  assert.equal(noLink.criterion,'composition.test_composed_rewrite');assert.match(text(noLink),/unverified effect/);
  assert.doesNotMatch(text(noLink),/requires 1 changed cell/);
});
test('the final rewrite does not claim an already observed joint effect',()=>{
  assert.match(text(rewriteCompositionChoice({steps:rewrites,index:1,origin:'same-board'},refs)),/unverified effect after 1 observed step/);
});
test('operand preparation exposes the actor-position dependency before testing a preserved local result',()=>{
  const operand={key:'public-role',role:'sprite',target:[4,4,4,4],before:'0',after:'1',kept:[[7,7,7,7]],keptRefs:[[prior]],
    sourceRefs:[prior],correspondence:1,steps:[{input:'ACTION4',at:[3,4]}],index:0} as OperandPlan;
  const prep=operandCompositionChoice(operand,refs);assert.match(text(prep),/measured change requires the actor/);
  const test=operandCompositionChoice({...operand,steps:[{input:'ACTION6:4,4'}]},refs);
  assert.match(text(test),/local test can preserve/);assert.notEqual(prep.criterion,test.criterion);
});
test('field predictions distinguish visible examples from a transferred relative-layout model',()=>{
  const field={origin:'current_examples',cues:[[1,1,1,1]],examples:[[2,2,2,2]],obligations:[],
    target:{box:[4,4,4,4],equal:[2],different:[]},before:1,held:[{box:[6,6,6,6],equal:[2],different:[]}],key:'current'} as FieldForecast;
  const visible=text(fieldCompositionChoice(field,refs));
  const transferred=text(fieldCompositionChoice({...field,origin:'learned_relative_layout',examples:[]},refs));
  assert.match(visible,/1 visible example supports/);assert.match(transferred,/model of the relative layout predicts/);
  assert.notEqual(visible,transferred);
});
