import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeRows } from '../src/logos-engine/v6-native-types.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';

const before = [[6, 6, 6, 6, 6, 6], [6, 2, 4, 6, 6, 6], [6, 4, 4, 6, 6, 6]];
const after = [[6, 6, 6, 6, 6, 6], [6, 6, 6, 2, 4, 6], [6, 6, 6, 4, 4, 6]];
const translation = { from: [1, 1, 2, 2], to: [3, 1, 4, 2],
  sprite: [[2, 4], [4, 4]], targetBefore: [[6, 6], [6, 6]] } as const;

function summarize(first: NativeRows | undefined, last: NativeRows | undefined, overrides: Partial<DirectionalReturn> = {}) {
  const receipt: DirectionalReturn = { sessionId: 'comparison', sequence: 1, command: 4, fromLevel: 1, toLevel: 1,
    changes: { totalPixels: 0, regionCount: 0, samples: [] }, translation, stationary: null, ...overrides };
  const history = new ResolutionHistory();
  history.observe({ sessionId: receipt.sessionId, level: 1, sequence: 1, command: receipt.command, completed: false });
  history.capture(receipt, null, first, last);
  return history.within(receipt.sessionId)[0]!.timeline[0]!;
}

test('an exact pattern provides a common crop without changing the observation or inferring control', () => {
  const step = summarize(before, after);
  assert.deepEqual(step.proof, { action: 1, label: 'Pattern comparison',
    before: [[2, 4, 6, 6], [4, 4, 6, 6]], after: [[6, 6, 2, 4], [6, 6, 4, 4]] });
  assert.equal(step.result, summarize(undefined, undefined).result);
  assert.deepEqual(step.reasoning, summarize(undefined, undefined).reasoning);
});

test('the comparison follows the patches vertically on a different board', () => {
  const step = summarize([[0, 0], [0, 0], [8, 0], [8, 7]], [[8, 0], [8, 7], [0, 0], [0, 0]],
    { command: 1, translation: { from: [0, 2, 1, 3], to: [0, 0, 1, 1], sprite: [[8, 0], [8, 7]], targetBefore: [[0, 0], [0, 0]] } });
  assert.deepEqual(step.proof?.after, [[8, 0], [8, 7], [0, 0], [0, 0]]);
});

test('missing boards, unchanged patches and inconsistent geometry cannot supply a comparison', () => {
  for (const step of [
    summarize(undefined, after), summarize(before, undefined), summarize(before, before),
    summarize(before, [...after, after[0]!]), summarize(before, [after[0]!, [], after[2]!]),
    summarize(before, after, { toLevel: 2 }), summarize(before, after, { translation: null }),
    summarize(before, after, { translation: { ...translation, from: [-1, 1, 0, 2] } }),
    summarize(before, after, { translation: { ...translation, to: [3, 1, 6, 2] } }),
    summarize(before, after, { translation: { ...translation, sprite: [[4, 2], [4, 4]] } }),
    summarize(before, after, { translation: { ...translation, targetBefore: [[6, 6], [6, 1]] } }),
    summarize(before, [after[0]!, [6, 1, 6, 2, 4, 6], after[2]!]),
    summarize(before, after, { translation: { ...translation, to: translation.from } }),
  ]) assert.equal(step.proof, undefined);
});

test('a prior visual sample keeps precedence over the fallback', () => {
  const sample = { box: [0, 0, 0, 0] as const, pixels: 1, stride: 1, before: [[6]], after: [[1]] };
  const step = summarize(before, [[1, 6, 6, 6, 6, 6], ...after.slice(1)],
    { changes: { totalPixels: 1, regionCount: 1, samples: [sample] } });
  assert.deepEqual(step.proof, { action: 1, label: 'Changed area', before: [[6]], after: [[1]] });
});
