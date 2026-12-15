import assert from 'node:assert/strict';
import test from 'node:test';
import { viableSuffix, type SearchView } from '../src/sic/inner-voice-viability.ts';
import { stockWitness } from '../src/sic/inner-voice-stock.ts';
import type { Scene } from '../src/sic/conditional-choice.ts';

const limits = { nodes: 50, width: 4, gestures: 5 };
const view: SearchView<number, string> = {
  key: String,
  rank: (s) => -s,
  goal: (s) => s === 2,
  expand: (s) =>
    s === 0
      ? [
          { command: 'select', after: 1, cost: 2 },
          { command: 'cycle', after: 0, cost: 1 },
        ]
      : [{ command: 'push', after: 2, cost: 1 }],
};
test('a discovered suffix charges switching, applies a hard cap, and does not infer impossibility at cutoff', () => {
  const w = viableSuffix(0, view, limits);
  assert.equal(w.cost, 3);
  assert.deepEqual(
    w.path.map((e) => e.command),
    ['select', 'push'],
  );
  for (const change of [{ width: 0 }, { nodes: 0 }, { nodes: w.expanded - 1 }, { gestures: 2 }]) {
    const result = viableSuffix(0, view, { ...limits, ...change });
    assert.equal(result.status, 'truncated');
    assert.equal(result.cost, undefined);
  }
});
test('an exhausted partial model remains unknown and unpriced cycles are invalid', () => {
  assert.equal(viableSuffix(0, { ...view, expand: () => [] }, limits).status, 'unknown');
  assert.throws(() =>
    viableSuffix(0, { ...view, expand: () => [{ after: 1, cost: 0, command: 'unpriced' }] }, limits),
  );
});
test('a common first choice permits different continuations only after a discriminating observation', () => {
  const scene: Scene = {
    ink: [8, 9],
    capacity: [1, 1],
    values: [0, 0],
    energy: 2,
    offers: [
      { box: [0, 0, 1, 1], effects: [[0], [1]] },
      { box: [2, 0, 3, 1], effects: [[1], [1]] },
      { box: [4, 0, 5, 1], effects: [[0], [0]] },
    ],
  };
  const result = stockWitness(scene, limits, true);
  assert.equal(result.plan?.first, 0);
  assert.deepEqual(
    result.plan?.branches.map((b) => [b.observed, b.suffix[0]!.index]),
    [
      [[1, 0], 1],
      [[0, 1], 2],
    ],
  );
  assert.equal(stockWitness({ ...scene, energy: 1 }, limits, true).plan, undefined);
  assert.equal(stockWitness(scene, { ...limits, nodes: 0 }, true).status, 'truncated');
});
test('equivalent initial outcomes do not license model-specific commands', () => {
  const scene: Scene = {
    ink: [4],
    capacity: [2],
    values: [0],
    energy: 2,
    offers: [
      { box: [0, 0, 1, 1], effects: [[0], [0]] },
      { box: [2, 0, 3, 1], effects: [[0], [0]] },
    ],
  };
  assert.equal(stockWitness(scene, limits, true).status, 'unknown');
});
