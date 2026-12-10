import assert from 'node:assert/strict';
import test from 'node:test';
import { slotTransferRationale, type SlotTransferFacts } from '../src/sic/choice-slot-transfer-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const ref = (n: number) => 'slot-choice:epoch:1:revision:' + n + ':frame:abc';
const evidence = [ref(5), ref(3)];
const at = { observationRef: ref(5), sequence: 5, level: 1, stepIndex: 0 };
const palette = ['#000000', '#ff00ff', '#00ff00', '#0000ff'];
const base = (): SlotTransferFacts => ({ stage: 'select_matching_token', contents: [2, 3, null], targets: [2, 3, 1],
  active: null, slot: 2, source: 0, matchingSources: [0, 2], submit: 'ACTION5', available: [true, false, true],
  sourceBox: [2, 30, 6, 34], slotBox: [30, 18, 34, 22], referenceBoxes: [[2, 2, 4, 4], [8, 2, 10, 4], [14, 2, 16, 4]],
  expectedActive: 0, expectedAvailable: [true, false, true], expectedContents: [2, 3, null] });
function rendered(facts: SlotTransferFacts) {
  const candidate = slotTransferRationale(facts, evidence);
  const captured = captureChoiceRationale(candidate, at);
  assert.ok(captured);
  return { candidate, why: resolutionSentence(candidate.clause, palette, captured)!,
    check: resolutionSentence(candidate.expected, palette, captured)! };
}

test('selection links the reference requirement, located source and empty receiving slot before transfer', () => {
  const result = rendered(base());
  assert.match(result.why, /reference at pixel \(10, 4\) requires the magenta tile at the empty slot at pixel \(33, 21\)/);
  assert.match(result.why, /Select the magenta available tile at pixel \(5, 33\) to prepare the transfer to the empty slot at pixel \(33, 21\)/);
  assert.match(result.why, /order of the stock ranks.*first among 2 matching tiles/);
  assert.match(result.check, /border.*tile.*changes to show the selection while the arrangement of all 3 slots stays unchanged/);
  assert.doesNotMatch(result.check, /leaves the inventory|tile appears at the empty slot/);
  assert.deepEqual(slotTransferRationale(result.candidate.facts as unknown as SlotTransferFacts, result.candidate.evidence), result.candidate);
});

test('placement checks the selected source leaving stock and appearing at its physical receiving slot', () => {
  const result = rendered({ ...base(), stage: 'place_selected_token', active: 0, expectedActive: null,
    expectedAvailable: [false, false, true], expectedContents: [2, 3, 1] });
  assert.match(result.why, /Transfer the selected magenta tile at pixel \(5, 33\).*empty slot at pixel \(33, 21\)/);
  assert.match(result.check, /selected magenta tile.*leaves the inventory.*magenta tile appears at the empty slot at pixel \(33, 21\)/);
  assert.doesNotMatch(result.check, /slots stays unchanged/);
});

test('a linked sequence remains distinct from a colored tile and retains the selected physical slot', () => {
  const result = rendered({ ...base(), contents: [2, '2,3', null], targets: [2, '2,3', '1,2,3'],
    stage: 'place_selected_token', active: 0 });
  assert.match(result.why, /requires the matching sequence.*empty slot at pixel \(33, 21\)/);
  assert.match(result.check, /matching sequence appears at the empty slot at pixel \(33, 21\)/);
});

test('submission is tested only after all captured positions match and keeps acceptance in the Check', () => {
  const facts: SlotTransferFacts = { ...base(), stage: 'submit_completed_sequence', contents: [2, 3, 1], active: null };
  const result = rendered(facts);
  assert.match(result.why, /All 3 slots match.*Space can test the submission/);
  assert.match(result.check, /game confirms the submission of the arrangement of all 3 slots and the game advances/);
  assert.doesNotMatch(result.why, /completed|accepted|1 unaddressed/);
  assert.match(rendered({ ...facts, repeated: true }).why, /earlier return supports the submission of Space/);
});

test('slot order stays in facts without being relabeled as a command step, and future evidence is refused', () => {
  const result = rendered(base());
  assert.equal(result.candidate.facts.slot, 2);
  assert.doesNotMatch(result.why + result.check, /step 3|action 3|row 1, column 3/);
  assert.equal(captureChoiceRationale(slotTransferRationale(base(), [...evidence, ref(6)]), at), undefined);
});
