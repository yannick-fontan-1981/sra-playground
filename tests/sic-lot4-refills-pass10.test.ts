import assert from 'node:assert/strict';
import test from 'node:test';
import { framedStepChoice, framedStepFinding } from '../src/sic/framed-step-clarity.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const target = [2,3];
const layout = { orientation:target, pitch:1, body:[5], display:{point:[4,0],side:2,scale:1},
  gauge:{active:3,depleted:0,perMove:1,line:7,dots:[0,1,2,3,4,5,6,7]} };
const facts = { kind:'cycle',purpose:'test_rotation',input:'ACTION4',index:0,target,reserve:4,distance:10,
  model:{at:[1,3],layout,rotation:1,rotationEvidence:'witness'},step:{step:target},known:{rotation:true},
  budget:{ nextSteps:1,end:'exit',endAt:[5,5],refills:[
    {steps:3,at:[1,5],before:2,after:8},{steps:8,at:[5,3],before:4,after:8}] } };

test('A witnessed quarter turn leaves two separate forecasts, both timed from the current command', () => {
  const explain = (v:unknown) => framedStepChoice(v as any)!;
  const {why,expected} = explain(facts);
  assert.ok(why && isReasoningClause(why));
  const text = renderSentence(why);
  assert.match(text,/quarter turn clockwise on an earlier contact.*may repeat.*align.*exit/);
  assert.match(text,/from 2 to 8 moves at pixel \(2, 6\) in 3 moves and from 4 to 8 moves at pixel \(6, 4\) in 8 moves/);
  assert.match(renderSentence(expected),/rotates clockwise/);
  assert.doesNotMatch(renderSentence(expected),/refill/);
  const noProof = explain({...facts,model:{...facts.model,rotationEvidence:undefined}});
  assert.doesNotMatch(renderSentence(noProof.why!),/clockwise|quarter turn|Refills should/);
  const shorter = structuredClone(facts);
  shorter.budget.refills[1]!.after = 7;
  assert.doesNotMatch(renderSentence(explain(shorter).why!),/Refills should/);
});

test('Direction is read from the complete display, independently of the predicted turn', () => {
  const family='sic_framed_contact',beforeRef='before',afterRef='after';
  const receipt={command:4,nativeCheck:{family,matched:true,reason:'rotation_preserved_shape_and_color',observationRef:afterRef,
    observationFacts:{schema:'sic.framed-step.v1',family,beforeRef,afterRef,input:facts.input}}};
  const choice={facts,criterion:'frames.reuse_rotation_change',capturedAt:{observationRef:beforeRef}};
  const frame=(x:number, dots:number[])=>{
    const rows=Array.from({length:8},()=>Array(8).fill(0));
    rows[3]![x]=5;
    rows[7]!.fill(3,0,5-x);
    dots.forEach((ink,i)=>{rows[Math.floor(i/2)]![4+i%2]=ink;});
    return rows;
  };
  const read=(dots:number[], source=[7,6,0,0])=>framedStepFinding(receipt as any,choice as any,
    {before:frame(1,source),after:frame(2,dots)});
  assert.match(renderSentence(read([0,7,0,6])!),/quarter turn clockwise/);
  assert.match(renderSentence(read([6,0,7,0])!),/quarter turn counterclockwise/);
  assert.doesNotMatch(renderSentence(read([0,7,7,0],[7,0,0,7])!),/clockwise/);
  assert.equal(read([0,7,0,8]),undefined);
});

test('On approach, count both refills from here and keep the two reserve readings at their own sites', () => {
  const approach = structuredClone(facts);
  approach.step.step = [1, 2];
  approach.budget.nextSteps = 2;
  const explain = () => framedStepChoice(approach as any)!;
  const { why, expected } = explain();
  assert.ok(why && isReasoningClause(why));
  const original = structuredClone(why), text = renderSentence(why);
  assert.match(text, /station at pixel \(3, 4\) in 2 moves and the exit at pixel \(6, 6\) in 10 moves/);
  assert.match(text, /covers 4 moves, 6 moves short\. From here, expect refills in 3 moves at pixel \(2, 6\) \(from 2 to 8\) and in 8 moves at pixel \(6, 4\) \(from 4 to 8\)/);
  assert.deepEqual(why, original);
  assert.doesNotMatch(renderSentence(expected), /rotates|refill/);
  approach.budget.refills[0]!.steps = 1;
  assert.doesNotMatch(renderSentence(explain().why!), /From here, expect refills/);
});
