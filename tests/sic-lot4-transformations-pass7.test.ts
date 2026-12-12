import assert from 'node:assert/strict';
import test from 'node:test';
import { framedStepChoice, framedStepFinding } from '../src/sic/framed-step-clarity.ts';
import { action, isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { portPairingChoiceRationale } from '../src/sic/choice-port-pairing.ts';

test('successive forecasts count from this command, not from each other',()=>{
  const step = {walk:[{step:[2,3]},{step:[2,2]}]}, target = [2,1];
  const r={kind:'cycle',purpose:'shape',known:{},model:{at:[2,4]},input:'ACTION1',index:1,
    step,target,distance:10,reserve:5,budget:{end:'exit',endAt:[4,1],nextSteps:3,refills:[
      {steps:5,at:[3,1],before:1,after:6},{steps:8,at:[4,2],before:4,after:6}]}};
  const why=framedStepChoice(r).why;
  assert.ok(isReasoningClause(why));
  assert.match(renderSentence(why),/needs 5 additional moves.*In 4 moves, the refill.*from 1 move to 6 moves.*In 7 moves, the refill.*from 4 moves to 6 moves/);
  for (const inMoves of [0,-1,0.5,NaN]) assert.equal(isReasoningClause(action('change',{inMoves})),false);
});
test('a new outline can match the exit without a change of ink',()=>{
  const before=Array.from({length:8},()=>Array(8).fill(0));
  before[2][1]=5; before[4][4]=3; before[4][5]=1; before[7].fill(5,0,4);
  const after=before.map(r=>[...r]);
  after[2][1]=after[7][3]=after[4][5]=0; after[2][2]=5; after[5][4]=1;
  const target=[2,2], layout={pitch:1,body:[5],shape:target,anchorInk:3,displayGround:0,
    display:{point:[4,4],side:2,scale:1},wanted:{mask:'1010'},
    gauge:{dots:[0,1,2,3,4],active:5,depleted:0,line:7,perMove:1}};
  const facts={kind:'cycle',purpose:'test_shape',known:{},input:'ACTION4',index:0,model:{at:[1,2],layout},
    distance:1,reserve:4,target,step:{step:target}};
  const family='sic_framed_contact', beforeRef='r0',afterRef='r1';
  const receipt={command:4,nativeCheck:{family,matched:true,reason:'shape_changed_with_color_preserved',observationRef:afterRef,
    observationFacts:{schema:'sic.framed-step.v1',family,beforeRef,afterRef,input:facts.input}}};
  const read=()=>framedStepFinding(receipt,{facts,criterion:'frames.test_shape_change',capturedAt:{observationRef:beforeRef}},{before,after});
  assert.match(renderSentence(read()), /color stayed unchanged.*new shape matches/);
  layout.wanted.mask='1100';
  assert.match(renderSentence(read()), /new shape does not match/);
  after[5][4]=4;
  assert.equal(read(),undefined);
});
test('plan distinguishes a shortest separated path from testing an overlap',()=>{
  const f={strategy:'translate_piece_for_matching',part:0,poses:[[0,1,3]],goal:[[0,7,3]],expected:[[0,2,3]],
    input:'ACTION4',movesLeft:6,pairingSites:[[8,3],[8,4]],requiresOtherMoves:true,pieceCell:[2,3]};
  const why=()=>renderSentence(portPairingChoiceRationale(f,[]).clause);
  assert.match(why(),/shortest route requires 6 remaining moves.*when the other pieces/);
  f.allowsOverlap=true;
  assert.doesNotMatch(why(),/shortest route/);
});
