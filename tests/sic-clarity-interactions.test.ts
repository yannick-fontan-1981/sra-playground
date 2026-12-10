import assert from 'node:assert/strict';
import test from 'node:test';
import { interactionFinding } from '../src/sic/clarity-interactions.ts';
import { fieldRepairChoice } from '../src/sic/choice-spatial-rationales.ts';
import { compartmentRecallRationale } from '../src/sic/choice-recalled-rationales.ts';
import { renderSentence, type Clause } from '../src/sic/reasoning-english.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

const beforeRef = 'case:epoch:2:revision:7:frame:abcd', afterRef = 'case:epoch:2:revision:8:frame:bcde';
const refs = { beforeRef, afterRef };
const capturedAt = { observationRef:beforeRef, sequence:6, level:2, stepIndex:0 };
const text = (q: Clause|undefined) => q ? renderSentence(q, ['#000000','#ffffff','#ff0000']) : '';
const after = [[0,2,0,2,0,2]], before = [[0,2,0,2,0,0]];
function finding(criterion: string, facts: Record<string,unknown>, m: Record<string,unknown>, won=true, frames=[after]){
  const receipt = {sessionId:'case', sequence:7, fromLevel:2,toLevel:won?3:2,command:6,clickPosition:[1,2],
    nativeCheck:{reason:won?'official_boundary':'observe_next_submission_context',matched:true,observationRef:afterRef,
      observationFacts:{...refs,...m},experimentVerdict:'supported'}} as unknown as DirectionalReturn;
  const c = {criterion,capturedAt,facts,evidence:[beforeRef]} as unknown as CapturedChoiceRationale;
  return interactionFinding(receipt,c,won,{before,after,frames});
}
test('single eligible repair explains the earlier rewrite without predicting an identical outcome',()=>{
  const f={point:[3,4],sources:[{point:[5,4],value:2}],expected:2,before:0,unchangedSources:true,
    fits:3,support:1,effectKnown:false,priorRewrites:[{address:'2,1',ref:beforeRef,expected:1}],
    candidates:[{point:[3,4],support:1}],continuation:true,modelInputs:{}};
  const why = text(fieldRepairChoice(f,[beforeRef]).clause);
  assert.match(why,/An earlier click changed/);
  assert.match(why,/Check whether this click/);
  assert.doesNotMatch(why,/highest|first among/);
  assert.doesNotMatch(text(fieldRepairChoice(f,[]).clause),/An earlier click changed/);
});
test('separate access to resources, growth and an equal-size encounter',()=>{
  const f = {areas:[4],reference:5,gate:[1,2],rooms:[0,1],food:2,grower:1,
    feeding:[{participants:3,resources:2,links:1,score:6},{participants:2,resources:1,links:1,score:2}]};
  const feed = compartmentRecallRationale({...f,phase:'feed'},[beforeRef]);
  assert.match(text(feed.clause),/3 small pieces/);
  assert.match(text(feed.expected),/opens and the small pieces use/);
  assert.equal(compartmentRecallRationale({...f,phase:'feed',feeding:[...f.feeding,f.feeding[0]!]},[beforeRef]).expected,undefined);
  assert.match(text(compartmentRecallRationale({...f,phase:'grow',feeding:[]},[beforeRef]).clause),/additional turn/);
  assert.equal(compartmentRecallRationale({...f,phase:'connect',feeding:[]},[beforeRef]).expected,undefined);
  assert.match(text(compartmentRecallRationale({...f,phase:'connect',feeding:[],areas:[5]},[beforeRef]).expected),/share a compartment/);
});
test('terminal counter requires the old count, changed color and a frame before transition',()=>{
  const m = {schema:'sic.label-progress.v1',ink:2,filled:3,marks:3,bounds:[1,0,5,0],frame:0};
  const f = {label:2,controlPoint:[1,2],progress:{bounds:m.bounds,observationRef:beforeRef,filled:2,marks:3}};
  const get=(patch:Record<string,unknown>,frames=[after])=>finding('labels.measured_rule_consensus',f,{...m,...patch},true,frames);
  assert.match(text(get({})),/All 3 marks are filled/);
  for (const change of [{frame:1},{ink:1},{filled:2},{marks:4},{beforeRef:afterRef},{afterRef:beforeRef}]) assert.equal(get(change),undefined);
  assert.equal(get({},[]),undefined);
  assert.equal(get({},[before]),undefined);
  assert.equal(get({},[[[0,2,0,2,0,1]]]),undefined);
});
test('the active combination is distinct from other visited cards',()=>{
  const facts={controlPoint:[1,2],factor:1,expected:[2,3],target:[2,3],toSwatch:2,visited:5,total:6,immediateAlreadyVisited:false};
  const m={schema:'sic.catalogue-closure.v1',factor:1,expected:[2,3],frame:0,visited:5,total:6};
  const get=(patch:Record<string,unknown>)=>finding('catalogue_detail.shortest_unvisited_configuration',facts,{...m,...patch});
  assert.match(text(get({})),/5 other cards/);
  for(const bad of [{frame:1},{visited:4},{expected:[3,2]},{factor:0}]) assert.equal(get(bad),undefined);
});
test('a shared compartment need not be a collision',()=>{
  const m={schema:'sic.meeting.v1',gate:[1,2],grower:1,reference:2,kind:'meeting',frame:0};
  const get=(kind:string)=>finding('recall.compartment_connect',{gate:[1,2],grower:1},{...m,kind});
  assert.match(text(get('meeting')),/shared a compartment/);
  assert.doesNotMatch(text(get('meeting')),/contact/);
  assert.equal(get('access'),undefined);
});
