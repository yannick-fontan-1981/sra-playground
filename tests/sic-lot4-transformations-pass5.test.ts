import assert from 'node:assert/strict';
import test from 'node:test';
import { framedStepChoice, framedStepFinding } from '../src/sic/framed-step-clarity.ts';
import { radialTurnChoiceRationale } from '../src/sic/choice-radial-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function contact(ink = 7, evidence = ['previous', 'exit'], turn = undefined) {
  const before = Array.from({length: 8}, () => Array(8).fill(0));
  before[3][1] = 5;
  before[0][4] = before[0][5] = 7;
  before[7] = [3,3,3,3,0,0,0,0];
  const after = before.map(row => [...row]);
  after[3][1] = after[0][5] = after[7][3] = 0;
  after[3][2] = 5;
  after[1][4] = 7;
  const facts = {kind:'fog', purpose:'rotation', input:'ACTION4', index:0, rotationContacts:1,
    distance:1, reserve:4, step:{effect:'rotation', to:[2,3], target:[2,3], units:3},
    model:{at:[1,3], hiddenInk:0, target:{at:[6,5], glyph:{mask:'0,0;0,1',ink,turn}, evidence:'exit'},
      carry:{display:{box:[4,0,5,1], scale:1}, rotationWitness:'previous', rotation:{delta:1},
        memory:{pitch:1, actor:[5], reserve:{active:3,depleted:0,cost:1,row:7,left:0,right:8}}}}};
  const family = 'sic_framed_contact', beforeRef = 'before', afterRef = 'after';
  const receipt = {command:4,nativeCheck:{family, observationRef:afterRef, matched:true, reason:'fog_rotation_contact_measured',
    observationFacts:{schema:'sic.framed-step.v1', beforeRef, afterRef, family, input:facts.input}}};
  const why = {facts, evidence, criterion:'frames.test_rotation_change', capturedAt:{observationRef:beforeRef}};
  return {expected:renderSentence(framedStepChoice(facts).expected), result:renderSentence(framedStepFinding(receipt,why,{before,after}))};
}
test('an expected final turn prompts a check, and only a returned match with a witnessed target establishes the fit', () => {
  assert.match(contact().expected,/whether the displayed motif matches the remembered exit at pixel \(7, 6\)/);
  assert.match(contact().result,/The displayed motif matches the remembered exit at pixel \(7, 6\)/);
  for(const other of [contact(8),contact(7,['previous']),contact(7,['previous','exit'],3)]) {
    assert.match(other.result,/rotated clockwise/);
    assert.doesNotMatch(other.result,/matches the remembered exit/);
  }
});
test('only distinguishable first turns can identify the direction', () => {
  const why = before => renderSentence(radialTurnChoiceRationale({point:[2,3],grid:[1,1],before,target:[1],turn:null,
    tileCount:4,selectedCell:3,unmatchedCells:[3]},['source']).clause);
  assert.match(why([0]),/compare the returned openings with both predictions to identify the direction/);
  assert.doesNotMatch(why([0,2]),/to identify the direction/);
});
