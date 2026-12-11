import assert from 'node:assert/strict';
import test from 'node:test';
import { observedCarrierReturn } from '../src/sic/carrier-return.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { carrierChoiceRationale, type CarrierChoiceFacts } from '../src/sic/choice-structure-rationales.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createHash } from 'node:crypto';

const grid = { unit: 3, pitch: 5, phase: [2, 2], offset: [0, 0], width: 18, height: 13 } as const;
const fresh = () => Array.from({ length: grid.height }, () => Array<number>(grid.width).fill(0));
const hash = (a: number[][]) => createHash('sha256').update(JSON.stringify(a)).digest('hex').slice(0, 16);
const fields: CarrierChoiceFacts = {
  grid, stage: 'move', command: 'ACTION4', knownVector: [1, 0], source: null, landing: null, purpose: 'solve',
  dock: false, peerTrial: false, reframes: false, retained: true, beforePieces: 2, afterPieces: 2,
  current: [[], [[1, 0], [0, 0]], [[1, 0]]], expected: [[], [[0, 0], [2, 0]], [[2, 0]]],
  path: [], pendingJump: { source: [2, 1], landing: [0, 1], railMoves: 2 },
};
function reading(f: CarrierChoiceFacts, before: number[][], after: number[][], matched: boolean) {
  const prefix = 'trial:epoch:3:revision:', observationRef = prefix + '9:frame:' + hash(before);
  const choice = captureChoiceRationale(carrierChoiceRationale(f, [observationRef]),
    { level: 3, sequence: 8, observationRef, stepIndex: 0 })!;
  const receipt = { sessionId: 'trial', sequence: 9, fromLevel: 3, toLevel: 3, command: Number(f.command.slice(6)),
    ...(f.stage === 'select' ? { clickPosition: [3, 3] } : {}),
    nativeCheck: { family: 'sic_transport_and_reduce_visible_population', matched, boardFingerprint: hash(after),
      observationRef: prefix + '10:frame:' + hash(after),
      reason: matched ? 'carrier_and_population_projection_confirmed' : 'tracked_population_or_carrier_motion_refuted' },
  } as DirectionalReturn;
  const observe = (change: Partial<DirectionalReturn> = {}) => observedCarrierReturn(choice, { ...receipt, ...change }, false, { before, after });
  return { why: renderSentence(choice.clause), check: renderSentence(choice.expected!), observe };
}

test('two distinct patches establish the unexpected follow and the revised prediction independently of coordinate order', () => {
  const a = fresh(), b = fresh();
  a[3]![3] = 8; a[3]![8] = 6;
  b[3]![8] = 8; b[3]![13] = 6;
  const first = reading(fields, a, b, false);
  assert.match(first.check, /following outline stays at pixel \(4, 4\)/);
  assert.match(renderSentence(first.observe()!), /entered the vacated position at pixel \(9, 4\).*contradicted/);
  assert.equal(first.observe({ sessionId: 'other' }), undefined);
  const revised = reading({ ...fields, retained: false, expected: [[], [[2, 0], [1, 0]], [[2, 0]]],
    pendingJump: { ...fields.pendingJump!, railMoves: 1 },
    comparison: { firstOperationCount: 2, commandCost: 7, ordering: 'command_cost' },
    revision: { entering: 0, leaving: 0, learnedPlot: false, newPieces: 0, learnedVacancy: true } }, a, b, true);
  assert.match(revised.why, /vacated position, so SIC revised the plan.*Right can move both outlines.*7 commands/);
  assert.match(revised.check, /following outline moves from pixel \(4, 4\) to pixel \(9, 4\)/);
  assert.match(renderSentence(revised.observe()!), /confirmed/);
  b[3]![8] = 0;
  assert.equal(first.observe(), undefined);
  assert.equal(reading(fields, a, b, false).observe(), undefined);
  a[3]![3] = b[3]![8] = 6;
  assert.equal(reading(fields, a, b, false).observe(), undefined);
});

test('a full selection rim and landing mark are required even when the native check passed', () => {
  const a = fresh(), b = fresh(), current = [[[0, 0], [1, 0]], [[1, 1]]];
  const f: CarrierChoiceFacts = { ...fields, command: 'ACTION6', stage: 'select', source: [0, 0], landing: [2, 0],
    current, expected: current, pendingJump: undefined, knownVector: undefined };
  a[3]![3] = b[3]![3] = 6;
  for (let j = 2; j < 5; j++) b[1]![j] = b[5]![j] = b[j]![1] = b[j]![5] = 9;
  assert.equal(reading(f, a, b, true).observe(), undefined);
  b[2]![13] = 4;
  const measured = reading(f, a, b, true);
  assert.match(renderSentence(measured.observe()!), /selection highlight.*pixel \(4, 4\).*landing at pixel \(14, 4\).*stayed in place/);
  assert.equal(measured.observe({ clickPosition: [13, 3] }), undefined);
  b[3]![3] = 0;
  assert.equal(reading(f, a, b, true).observe(), undefined);
  b[3]![3] = 6; b[1]![2] = 0;
  assert.equal(reading(f, a, b, true).observe(), undefined);
});
