import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { linkedOpeningChoiceRationale, type LinkedOpeningChoiceFacts } from '../src/sic/choice-linked-opening-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const evidence = ['opening-test:epoch:1:revision:0:frame:abc'];
const at = { observationRef: evidence[0]!, sequence: 0, level: 1, stepIndex: 0 };
const placement: Extract<LinkedOpeningChoiceFacts, { kind: 'placement' }> = {
  kind: 'placement', actor: [11, 51, 13, 54], target: [3, 47, 3, 54], command: 6, point: [3, 50],
  selectedIndex: 0, chosenIndex: 0,
  openings: [{ box: [3, 47, 3, 54], button: [4, 2, 11, 4], ink: 9, present: false, symbolPixels: 0, controlActive: true },
    { box: [60, 47, 60, 54], button: [17, 2, 24, 4], ink: 12, present: false, symbolPixels: 0, controlActive: false }],
};
const supportedExit: Extract<LinkedOpeningChoiceFacts, { kind: 'supported_exit' }> = {
  kind: 'supported_exit', actor: [36, 48, 38, 51], target: [57, 47, 60, 54], command: 4,
  plates: [[35, 54, 40, 54], [47, 54, 52, 54]], occupied: [true, true],
  passage: [53, 49, 56, 53], passageOpen: true,
};

test('a selected missing symbol is a placement test, not an already learned crossing', () => {
  const choice = linkedOpeningChoiceRationale(placement, evidence);
  assert.ok(choice);
  assert.ok(captureChoiceRationale(choice, at));
  assert.ok(isReasoningClause(choice.clause));
  assert.ok(choice.expected && isReasoningClause(choice.expected));
  assert.equal(renderSentence(choice.clause),
    'The marked surface at pixel (4, 51) lacks the selected symbol. The control at pixel (8, 4) is active so Click at pixel (4, 51) can test the placement of the selected symbol. The planned transfer requires both openings at pixel (4, 51) and pixel (61, 51).');
  assert.equal(renderSentence(choice.expected!),
    'Check whether the selected symbol appears on the marked surface at pixel (4, 51). Check whether the moving piece stays at pixel (13, 53).');
  assert.deepEqual(choice.facts, placement);
  assert.deepEqual(choice.evidence, evidence);
});

test('placement refuses an inactive control, an existing symbol, an unrelated target and missing evidence', () => {
  assert.equal(linkedOpeningChoiceRationale({ ...placement, selectedIndex: 1 }, evidence), undefined);
  assert.equal(linkedOpeningChoiceRationale({ ...placement,
    openings: placement.openings.map((opening, index) => ({ ...opening, present: index === 0 })) }, evidence), undefined);
  assert.equal(linkedOpeningChoiceRationale({ ...placement, target: [5, 47, 5, 54] }, evidence), undefined);
  assert.equal(linkedOpeningChoiceRationale({ ...placement,
    openings: placement.openings.map((opening, index) => ({ ...opening, symbolPixels: index === 0 ? 1 : 0 })) }, evidence), undefined);
  assert.equal(linkedOpeningChoiceRationale({ ...placement,
    openings: placement.openings.map(opening => ({ ...opening, controlActive: false })) }, evidence), undefined);
  assert.equal(linkedOpeningChoiceRationale(placement, []), undefined);
});

test('exit choice retains occupied plates and the open passage as separate checks', () => {
  const choice = linkedOpeningChoiceRationale(supportedExit, evidence);
  assert.ok(choice && choice.expected);
  assert.ok(captureChoiceRationale(choice, at));
  assert.equal(renderSentence(choice.clause),
    'The loads occupy both plates at pixel (38, 55) and pixel (50, 55). The passage at pixel (55, 52) is open. Use Right to approach the marked exit at pixel (59, 51) while the loads stay on their supports.');
  assert.equal(renderSentence(choice.expected),
    'Check whether the moving piece approaches the marked exit at pixel (59, 51). Check whether the loads occupy both plates at pixel (38, 55) and pixel (50, 55). Check whether the passage at pixel (55, 52) is open. Check whether the contact with the marked exit at pixel (59, 51) advances the level.');
});

test('exit wording is withheld if a load is missing, the gate is closed or the command moves away', () => {
  assert.equal(linkedOpeningChoiceRationale({ ...supportedExit, occupied: [true, false] }, evidence), undefined);
  assert.equal(linkedOpeningChoiceRationale({ ...supportedExit, passageOpen: false }, evidence), undefined);
  assert.equal(linkedOpeningChoiceRationale({ ...supportedExit, command: 3 }, evidence), undefined);
});

test('a moved and recolored fixture keeps the decision tied to current facts', () => {
  const shift = (box: NativeBox): NativeBox => [box[0] + 10, box[1] + 2, box[2] + 10, box[3] + 2];
  const moved = { ...placement, actor: shift(placement.actor), target: shift(placement.target), point: [13, 52] as const,
    openings: placement.openings.map(opening => ({ ...opening, box: shift(opening.box), button: shift(opening.button), ink: opening.ink + 1 })) };
  const choice = linkedOpeningChoiceRationale(moved, evidence);
  assert.ok(choice);
  assert.match(renderSentence(choice.clause), /pixel \(14, 53\)/);
  assert.doesNotMatch(renderSentence(choice.clause), /pixel \(4, 51\)/);
  assert.deepEqual(choice.facts, moved);
});
