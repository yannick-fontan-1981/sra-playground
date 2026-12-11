import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { observedCarrierReturn } from '../src/sic/carrier-return.ts';
import { contactExpectation } from '../src/sic/choice-contact-expectation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { contactChoiceRationale, type ContactChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { carrierChoiceRationale, type CarrierChoiceFacts } from '../src/sic/choice-structure-rationales.ts';
import { contactSelectionWhy, observedContactSelection } from '../src/sic/contact-selection.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { isReasoningClause, renderSentence, type Clause } from '../src/sic/reasoning-english.ts';

const blank = () => Array.from({ length: 16 }, () => Array<number>(24).fill(1));
const hash = (board: number[][]) => createHash('sha256').update(JSON.stringify(board)).digest('hex').slice(0, 16);
function evidence(before: number[][], after: number[][], command: number, isPair: boolean, clickPosition?: NativePoint) {
  const prefix = 'test:epoch:2:revision:', observationRef = prefix + '7:frame:' + hash(before);
  const at = { level: 2, sequence: 6, observationRef, stepIndex: 0 };
  const receipt = { sessionId: 'test', sequence: 7, fromLevel: 2, toLevel: 2, command, clickPosition,
    nativeCheck: { family: isPair ? 'sic_translate_coupled_pieces' : 'sic_transport_and_reduce_visible_population',
      matched: true, boardFingerprint: hash(after), observationRef: prefix + '8:frame:' + hash(after),
      reason: isPair ? 'piece_positions_observed' : 'carrier_and_population_projection_confirmed' },
  } as DirectionalReturn;
  return { at, receipt, refs: [observationRef] };
}
function text(result: Clause | undefined) {
  if (!result) return;
  assert.ok(isReasoningClause(result));
  return renderSentence(result);
}

for (const pitch of [3, 5]) test('a centered click prepares the next leg and leaves two distinct marks, pitch ' + pitch, () => {
  const before = blank(), after = blank(), half = Math.floor(pitch / 2), color = 6 + pitch;
  const pieces = [[2, 2], [14, 2]], expected = { selected: 1, pieces };
  for (const [x, y] of pieces) for (let i = 0; i < pitch; i++) for (let j = 0; j < pitch; j++) {
    before[y! + j]![x! + i] = color;
    after[y! + j]![x! + i] = color;
  }
  const click: NativePoint = [14 + half, 2 + half], row = 2 + half;
  before[row]![click[0]] = 7; before[row]![2 + half] = 3;
  after[row]![click[0]] = 3; after[row]![2 + half] = 8;
  after[15]![23] = 2;
  const next = { input: 'ACTION2', position: { pieces: [[2, 2], [14, 2 + pitch]], selected: 1 } };
  const f: ContactChoiceFacts = { kind: 'pair', selecting: true, contact: false, known: false,
    before: { selected: -1, pieces }, expected, model: { pitch, color }, controls: {}, targets: [], remaining: 2,
    plan: [{ input: 'ACTION6', click, position: expected }, next] };
  const { at, receipt, refs } = evidence(before, after, 6, true, click);
  const choice = captureChoiceRationale({ ...contactChoiceRationale(f, refs), expected: contactExpectation(f, refs) }, at)!;
  assert.ok(text(choice.clause)?.includes('uses Down to move this piece to pixel (' + (click[0] + 1) + ', ' + (row + pitch + 1) + ')'));
  assert.equal(contactSelectionWhy(f, []), undefined);
  assert.equal(contactSelectionWhy({ ...f, remaining: 1 }, refs), undefined);
  next.input = 'ACTION1';
  assert.equal(contactSelectionWhy(f, refs), undefined);
  const report = (r: DirectionalReturn = receipt) => text(observedContactSelection(choice, r, { before, after }));
  assert.match(report()!, /central marks.*both pieces stayed in place.*supported the selection.*Pixel \(24, 16\) changed outside both pieces/);
  assert.equal(report({ ...receipt, clickPosition: [1, 1] }), undefined);
  after[row]![2 + half] = 3;
  assert.equal(report(), undefined);
  assert.equal(report(evidence(before, after, 6, true, click).receipt), undefined);
  after[row]![2 + half] = 8; after[2]![14] = 1;
  assert.equal(report(evidence(before, after, 6, true, click).receipt), undefined);
});

const base: CarrierChoiceFacts = {
  grid: { width: 24, height: 16, pitch: 5, unit: 3, phase: [2, 3], offset: [0, 0] },
  stage: 'jump', command: 'ACTION6', source: [0, 0], landing: [2, 0], purpose: 'solve', dock: false,
  peerTrial: false, reframes: false, retained: false, beforePieces: 3, afterPieces: 2,
  current: [[[0, 0], [1, 0], [3, 0]], []], expected: [[[2, 0], [3, 0]], []], path: [],
};
function describe(f: CarrierChoiceFacts, before: number[][], after: number[][]) {
  const { at, receipt, refs } = evidence(before, after, Number(f.command.slice(6)), false, f.stage === 'jump' ? [13, 4] : undefined);
  const choice = captureChoiceRationale(carrierChoiceRationale(f, refs), at)!;
  return text(observedCarrierReturn(choice, receipt, false, { before, after }));
}
test('a counted removal verifies the rest of the group and identifies incomplete visibility', () => {
  const before = blank(), after = blank();
  const mark = (rows: number[][], x: number) => {
    for (let i = -1; i <= 1; i++) rows[4 + i]![x] = rows[4]![x + i] = 6;
  };
  mark(before, 3); mark(before, 8); mark(before, 18); mark(after, 13); mark(after, 18);
  assert.match(describe(base, before, after)!, /piece at pixel \(9, 5\) disappeared.*tracked group from 3 pieces to 2 pieces/);
  const hidden = { ...base, current: [[[0, 0], [1, 0], [5, 0]], []], expected: [[[2, 0], [5, 0]], []] };
  assert.match(describe(hidden, before, after)!, /1 tracked piece remained outside the visible region/);
  assert.doesNotMatch(describe({ ...base, expected: [[[2, 0], [2, 0]], []] }, before, after)!, /tracked group/);
  after[4]![18] = 1;
  assert.doesNotMatch(describe(base, before, after)!, /tracked group/);
});
test('two rail outlines must arrive intact even when the packed order changes', () => {
  const before = blank(), after = blank();
  const f: CarrierChoiceFacts = { ...base, command: 'ACTION4', stage: 'move', source: null, landing: null,
    beforePieces: 0, afterPieces: 0, current: [[], [[0, 0], [2, 1]]], expected: [[], [[3, 1], [1, 0]]], knownVector: [1, 0] };
  function draw(rows: number[][], x: number, y: number) {
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      rows[y + i]![x + j] = Math.max(Math.abs(i), Math.abs(j)) === 2 ? 7 : 8;
    }
  }
  draw(before, 3, 4); draw(before, 13, 9); draw(after, 8, 4); draw(after, 18, 9);
  assert.match(describe(f, before, after)!, /one cell from pixel \(4, 5\) to pixel \(9, 5\).*from pixel \(14, 10\) to pixel \(19, 10\)/);
  assert.equal(describe({ ...f, knownVector: [0, 1] }, before, after), undefined);
  after[7]![18] = 0;
  assert.equal(describe(f, before, after), undefined);
});

test('the prior and next selection marks use the same center convention as the addressed click', () => {
  for (const n of [3, 5]) {
    const pieces = [[2, 2], [14, 2]], expected = { pieces, selected: 0 }, h = Math.floor(n / 2);
    const f: ContactChoiceFacts = { kind: 'pair', selecting: true, contact: false, known: true,
      before: { selected: 1, pieces }, expected, model: { pitch: n }, controls: {}, targets: [], remaining: 1,
      plan: [{ input: 'ACTION6', click: [2 + h, 2 + h], position: expected }] };
    assert.equal(text(contactExpectation(f, ['prior'])),
      'Check whether the selection mark moves from pixel (' + (15 + h) + ', ' + (3 + h) + ') to pixel (' + (3 + h) + ', ' + (3 + h) + ') while both pieces stay in place.');
    assert.equal(contactExpectation({ ...f, model: { pitch: n + 2 } }, ['prior']), undefined);
    assert.equal(contactExpectation({ ...f, before: { pieces, selected: 0 } }, ['prior']), undefined);
    assert.equal(contactExpectation(f, []), undefined);
  }
});
