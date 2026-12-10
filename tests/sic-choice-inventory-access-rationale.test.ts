import assert from 'node:assert/strict';
import test from 'node:test';
import { inventoryAccessChoice, type InventoryAccessFacts } from '../src/sic/choice-inventory-access-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const ref = (n: number) => 'inventory-choice:epoch:1:revision:' + n + ':frame:abc';
const evidence = [ref(5), ref(3)];
const at = { observationRef: ref(5), sequence: 5, level: 1, stepIndex: 0 };
const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff'];
const base = (): InventoryAccessFacts => ({ kind: 'source', milestone: null, known: false, recalled: false, reusable: false,
  retentionProven: false, beforeEnergy: null, afterEnergy: null, remaining: 4, freeSlots: 1, crossing: [2, 8],
  sourceState: {}, interaction: false, knownDisplacement: false, input: 'ACTION4', current: [1, 1], expected: null,
  target: [1, 5], goal: [1, 8], objectAt: [1, 5], objectColor: 2, projectedRoute: false,
  slotBoxes: [[30, 55, 34, 59]], inventoryBefore: [null] });
function rendered(facts: InventoryAccessFacts) {
  const candidate = inventoryAccessChoice(facts, evidence);
  const captured = captureChoiceRationale(candidate, at);
  assert.ok(captured);
  return { candidate, why: resolutionSentence(candidate.clause, palette, captured)!,
    check: resolutionSentence(candidate.expected, palette, captured)! };
}

test('an unknown approach identifies the matching object, later passage and four moves before the pickup test', () => {
  const result = rendered(base());
  assert.match(result.why, /selected green object at row 2, column 6.*closed passage at row 3, column 9/);
  assert.match(result.why, /route of the next test requires 4 moves to reach row 2, column 6/);
  assert.match(result.check, /Measure the movement of Right/);
  assert.doesNotMatch(result.check, /slot|reaches row 2, column 6|confirms/);
});

test('a measured approach still does not establish the untried pickup', () => {
  const result = rendered({ ...base(), known: true, knownDisplacement: true, expected: [1, 2] });
  assert.match(result.why, /measured control can approach the selected green object.*4 commands/);
  assert.match(result.check, /piece reaches row 2, column 3/);
  assert.doesNotMatch(result.why + result.check, /measured transfer|shape.*appears at the slot/);
});

test('pickup names the empty display location and the passage that consumes the object', () => {
  const result = rendered({ ...base(), kind: 'pick', known: true, interaction: true, projectedRoute: true,
    current: [1, 5], expected: [1, 5], beforeEnergy: 8, afterEnergy: 7, inventoryAfter: [0], objectIndex: 0 });
  assert.match(result.why, /green object at row 2, column 6.*closed passage at row 3, column 9.*inventory has 1 free slot/);
  assert.match(result.check, /shape of the selected green object.*appears at the slot at pixel \(33, 58\)/);
  assert.match(result.check, /reserve has 7 commands/);
});

test('deposit preserves the later object on reachable floor while freeing its actual slot', () => {
  const result = rendered({ ...base(), kind: 'deposit', known: false, projectedRoute: true,
    expected: [4, 2], current: [4, 2], target: [4, 2], objectAt: undefined,
    inventoryBefore: [0], inventoryAfter: [null], objectIndex: 0 });
  assert.match(result.why, /next passage needs the different object.*release frees the slot.*preserve the held object at the reachable floor/);
  assert.match(result.check, /slot at pixel \(33, 58\) becomes empty.*shape of the green held object appears at the floor at row 5, column 3/);
});

test('a reusable key uses the matching second slot and keeps retention hypothetical until observed', () => {
  const facts: InventoryAccessFacts = { ...base(), kind: 'unlock', known: true, projectedRoute: true, reusable: true,
    current: [2, 7], expected: [2, 8], target: [2, 8], objectAt: undefined, objectIndex: 1,
    inventoryBefore: [0, 1], inventoryAfter: [0, 1], slotBoxes: [[30, 55, 34, 59], [40, 55, 44, 59]] };
  const result = rendered(facts);
  assert.match(result.why, /check whether the object stays at the slot/);
  assert.match(result.check, /green held object stays at the slot at pixel \(43, 58\)/);
  assert.doesNotMatch(result.check, /pixel \(33, 58\)/);
  const measured = rendered({ ...facts, retentionProven: true });
  assert.match(measured.why, /earlier return supported the retained object/);
});

test('the refill forecast stays numeric while its native check asks for an increase', () => {
  const result = rendered({ ...base(), kind: 'charge', known: true, projectedRoute: true, beforeEnergy: 3,
    afterEnergy: 8, remaining: 6, expected: [4, 2], target: [4, 2], meterAt: [10, 62] });
  assert.match(result.why, /model predicts 8 commands after the refill/);
  assert.match(result.why, /reserve at pixel \(11, 63\) changes from 3 commands to 8 commands/);
  assert.match(result.check, /reserve at pixel \(11, 63\) increases from 3 commands/);
  assert.doesNotMatch(result.check, /has 8 commands|to 8 commands/);
});

test('the final move names the exit and the five-to-four reserve forecast before asking for the arrival', () => {
  const result = rendered({ ...base(), kind: 'finish', known: true, projectedRoute: true, beforeEnergy: 5, afterEnergy: 4,
    remaining: 0, expected: [1, 1], target: [1, 1], goal: [1, 1], meterAt: [10, 62] });
  assert.match(result.why, /marked exit at row 2, column 2.*within the remaining budget/);
  assert.match(result.why, /changes from 5 commands to 4 commands/);
  assert.match(result.check, /piece reaches row 2, column 2.*reserve.*has 4 commands.*game advances/);
  assert.deepEqual(inventoryAccessChoice(result.candidate.facts as unknown as InventoryAccessFacts, result.candidate.evidence), result.candidate);
});

test('an obscured inventory keeps the recalled match a test and future evidence cannot justify the choice', () => {
  const result = rendered({ ...base(), kind: 'passage', recalled: true, opaqueDisplay: true, expected: [2, 8], target: [2, 8] });
  assert.match(result.why, /appearance of the inventory remains unclear.*crossing tests the match/);
  assert.equal(captureChoiceRationale(inventoryAccessChoice(base(), [...evidence, ref(6)]), at), undefined);
});
