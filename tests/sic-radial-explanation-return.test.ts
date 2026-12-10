import assert from 'node:assert/strict';
import test from 'node:test';
import { radialAtGeometry } from '../src/logos-engine/v6-radial-port-observation.ts';
import { radialExplanationReturn, type RadialExplanationScene } from '../src/sic/radial-explanation-return.ts';

const vectors = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
const tree = [[1, 2], [3], [0, 1], [3]];
function fixture(openings: number[][], origin = [4, 6], pitch = 8, substrate = 0, ink = 2) {
  const rows = Array.from({ length: 48 }, () => Array(48).fill(substrate));
  for (let index = 0; index < openings.length; index++) {
    const cx = origin[0]! + index % 2 * pitch + Math.floor(pitch / 2);
    const cy = origin[1]! + Math.floor(index / 2) * pitch + Math.floor(pitch / 2);
    rows[cy]![cx] = ink;
    for (const direction of openings[index]!) {
      const [dx, dy] = vectors[direction]!;
      for (let k = 1; k < Math.floor(pitch / 2); k++) rows[cy + dy * k]![cx + dx * k] = ink;
    }
  }
  const geometry = { origin, shape: [2, 2], pitch, substrate, geometry_ref: 'measured-test-geometry' };
  const scene = radialAtGeometry(rows, geometry) as RadialExplanationScene;
  assert.ok(scene);
  return { rows, scene };
}
const beforeRef = 'radial-return:epoch:1:revision:0:frame:00000001';
const afterRef = 'radial-return:epoch:1:revision:1:frame:00000002';
function measured(afterOpenings = tree, knownTurn: number | null = null, beforeOpenings = [[0, 1], ...tree.slice(1)]) {
  const { scene } = fixture(beforeOpenings);
  return radialExplanationReturn({ scene, cell: 0, connected: tree, knownTurn,
    beforeObservationRef: beforeRef, observationRef: afterRef }, fixture(afterOpenings).rows)!;
}

test('a public clockwise return preserves both the changed openings and the untouched neighbors', () => {
  const receipt = measured();
  assert.deepEqual(receipt.before, [0, 1]);
  assert.deepEqual(receipt.after, [1, 2]);
  assert.deepEqual(receipt.possibleQuarterTurns, [1]);
  assert.equal(receipt.uniqueQuarterTurn, 1);
  assert.equal(receipt.otherTilesUnchanged, true);
  assert.equal(receipt.matchesKnownTurn, null);
  assert.equal(receipt.beforeObservationRef, beforeRef);
  assert.equal(receipt.observationRef, afterRef);
  assert.equal(receipt.tilesMatchingPlan, 4);
  assert.equal(receipt.connectedTileCount, 4);
  assert.equal(receipt.everyOpeningPaired, true);
  assert.equal(receipt.connections.length, 3);
  assert.deepEqual(receipt.unmatchedOpenings, []);
  assert.equal(receipt.kind, 'settled_turn');
});

test('the opposite returned rotation stays visible as a contradiction to a known clockwise turn', () => {
  const receipt = measured([[0, 3], ...tree.slice(1)], 1);
  assert.equal(receipt.uniqueQuarterTurn, 3);
  assert.equal(receipt.matchesKnownTurn, false);
  assert.equal(receipt.otherTilesUnchanged, true);
  assert.notEqual(receipt.tilesMatchingPlan, 4);
  assert.equal(receipt.everyOpeningPaired, false);
});

test('a changed neighbor prevents the local turn from being reported as fully matched', () => {
  const receipt = measured([[1, 2], [0], ...tree.slice(2)], 1);
  assert.equal(receipt.uniqueQuarterTurn, 1);
  assert.equal(receipt.otherTilesUnchanged, false);
  assert.equal(receipt.matchesKnownTurn, false);
  assert.deepEqual(receipt.tiles[1]!.before, [3]);
  assert.deepEqual(receipt.tiles[1]!.after, [0]);
});

test('two indistinguishable quarter turns retain their ambiguity instead of creating a direction witness', () => {
  const receipt = measured([[1, 3], ...tree.slice(1)], null, [[0, 2], ...tree.slice(1)]);
  assert.deepEqual(receipt.possibleQuarterTurns, [1, 3]);
  assert.equal(receipt.uniqueQuarterTurn, null);
});

test('the retained completion frame reports measured connectivity and keeps its frame index', () => {
  const { scene } = fixture([[0, 1], ...tree.slice(1)]);
  const receipt = radialExplanationReturn({ scene, cell: 0, connected: tree, knownTurn: 1,
    beforeObservationRef: beforeRef, observationRef: afterRef, completionFrameIndex: 7 }, fixture(tree).rows)!;
  assert.equal(receipt.kind, 'completion_frame');
  assert.equal(receipt.completionFrameIndex, 7);
  assert.equal(receipt.connectedTileCount, receipt.tileCount);
  assert.equal(receipt.everyOpeningPaired, true);
  assert.equal(receipt.tilesMatchingPlan, receipt.tileCount);
});

test('the same return can be measured after changing position, spacing and palette', () => {
  const before = fixture([[0, 1], ...tree.slice(1)], [7, 11], 10, 5, 9);
  const after = fixture(tree, [7, 11], 10, 5, 9);
  const receipt = radialExplanationReturn({ scene: before.scene, cell: 0, connected: tree, knownTurn: 1,
    beforeObservationRef: beforeRef, observationRef: afterRef }, after.rows)!;
  assert.equal(receipt.uniqueQuarterTurn, 1);
  assert.equal(receipt.everyOpeningPaired, true);
  assert.deepEqual(receipt.focus.point, [12, 16]);
});

test('an unreadable selected tile produces no fabricated orientation receipt', () => {
  const before = fixture([[0, 1], ...tree.slice(1)]);
  const after = fixture(tree);
  const [x, y] = before.scene.cells[0]!.point;
  after.rows[y]![x] = 0;
  assert.equal(radialExplanationReturn({ scene: before.scene, cell: 0, knownTurn: 1,
    beforeObservationRef: beforeRef, observationRef: afterRef }, after.rows), undefined);
});
