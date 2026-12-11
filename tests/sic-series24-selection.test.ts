import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { observedCarrierReturn } from '../src/sic/carrier-return.ts';
import { contactExpectation } from '../src/sic/choice-contact-expectation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { ContactChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { carrierChoiceRationale, type CarrierChoiceFacts } from '../src/sic/choice-structure-rationales.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('initial selection has no origin but can address a corroborated central mark', () => {
  const pieces = [[8, 7], [14, 4]], expected = { pieces, selected: 0 };
  const f: ContactChoiceFacts = { kind: 'pair', selecting: true, contact: false, known: false,
    before: { pieces, selected: -1 }, expected, model: { pitch: 5 }, controls: {}, targets: [], remaining: 1,
    plan: [{ input: 'ACTION6', click: [10, 9], position: expected }] };
  assert.equal(renderSentence(contactExpectation(f, ['prior'])!),
    'Check whether the central mark at pixel (11, 10) changes while both pieces stay in place.');
  for (const change of [{ model: { pitch: 4 } }, { model: { pitch: 3 } }, { before: { pieces, selected: -2 } },
    { before: { pieces: [[9, 7], [14, 4]], selected: -1 } }, { contact: true }])
    assert.equal(contactExpectation({ ...f, ...change }, ['prior']), undefined);
  assert.equal(contactExpectation(f, []), undefined);
});

test('two endpoints and the independent midpoint distinguish a preserved support from a removal', () => {
  const grid = { width: 16, height: 8, phase: [1, 2], pitch: 5, unit: 3, offset: [0, 0] } as const;
  const blank = () => Array.from({ length: 8 }, () => Array<number>(16).fill(0));
  const a = blank(), b = blank();
  const shape = (rows: number[][], x: number, color: number) => {
    for (let i = -1; i <= 1; i++) rows[3 + i]![x] = rows[3]![x + i] = color;
  };
  shape(a, 12, 8); shape(b, 2, 8); shape(a, 7, 6); shape(b, 7, 6);
  function result(remove: boolean, click = 2) {
    const f: CarrierChoiceFacts = { grid, stage: 'jump', command: 'ACTION6', source: [2, 0], landing: [0, 0],
      intermediate: remove ? undefined : [1, 0], purpose: 'solve', dock: false, peerTrial: false, reframes: false,
      retained: true, beforePieces: 2, afterPieces: remove ? 1 : 2, current: [[[2, 0], [1, 0]], []],
      expected: [remove ? [[0, 0]] : [[0, 0], [1, 0]], []], path: [] };
    const hash = (board: number[][]) => createHash('sha256').update(JSON.stringify(board)).digest('hex').slice(0, 16);
    const prefix = 'test:epoch:2:revision:', observationRef = prefix + '3:frame:' + hash(a);
    const choice = captureChoiceRationale(carrierChoiceRationale(f, [observationRef]),
      { level: 2, sequence: 2, observationRef, stepIndex: 0 })!;
    const receipt = { sessionId: 'test', sequence: 3, fromLevel: 2, toLevel: 2, command: 6, clickPosition: [click, 3],
      nativeCheck: { family: 'sic_transport_and_reduce_visible_population', matched: true, boardFingerprint: hash(b),
        observationRef: prefix + '4:frame:' + hash(b), reason: 'carrier_and_population_projection_confirmed' },
    } as DirectionalReturn;
    const clause = observedCarrierReturn(choice, receipt, false, { before: a, after: b });
    return clause && renderSentence(clause);
  }
  assert.match(result(false)!, /from pixel \(13, 4\) to pixel \(3, 4\).*support stayed at pixel \(8, 4\)/);
  assert.equal(result(false, 12), undefined);
  assert.equal(result(true), undefined);
  shape(a, 7, 8); shape(b, 7, 0);
  assert.equal(result(false), undefined);
  assert.match(result(true)!, /piece at pixel \(8, 4\) disappeared/);
  b[2]![2] = 0;
  assert.equal(result(true), undefined);
});
