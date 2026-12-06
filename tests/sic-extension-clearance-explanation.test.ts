import assert from 'node:assert/strict';
import test from 'node:test';
import { clearanceEdge, clearancePressAlternatives, type ClearanceLayout } from '../src/sic/extension-clearance.ts';

test('other controls distinguish projected overlaps, clear movements, and previously contradicted effects', () => {
  const layout: ClearanceLayout = { field: [0, 0, 12, 5], targets: [], quantum: 2, capInk: 8, markerInk: 9,
    bodies: [
      { box: [1, 1, 3, 1], ink: 1, cap: null, axis: 0, sign: 1, marker: null, parent: null,
        buttons: [{ point: [0, 0], box: [0, 0, 0, 0] }, { point: [1, 0], box: [1, 0, 1, 0] }] },
      { box: [5, 1, 7, 1], ink: 2, cap: null, axis: 0, sign: 1, marker: null, parent: null,
        buttons: [{ point: [2, 0], box: [2, 0, 2, 0] }, { point: [3, 0], box: [3, 0, 3, 0] }] },
    ] };
  const lengths = [0, 0], rejected = [clearanceEdge(lengths, { body: 1, delta: 1 })];
  const alternatives = clearancePressAlternatives(layout, lengths, rejected, { body: 1, delta: -1 });
  assert.deepEqual(alternatives.map(({ point, kind }) => [point, kind]),
    [[[0, 0], 'overlap'], [[1, 0], 'fits'], [[2, 0], 'contradicted']]);
  const collision = alternatives[0];
  assert.ok(collision?.kind === 'overlap');
  assert.deepEqual(collision.bars, [1, 0]);
  const afterRetraction = clearancePressAlternatives(layout, [-1, 0], [], { body: 1, delta: -1 });
  assert.equal(afterRetraction.find(({ point }) => point[0] === 1)?.kind, 'outside_model');
});
