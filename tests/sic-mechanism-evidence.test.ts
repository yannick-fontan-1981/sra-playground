import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accessBridges, boardOf } from '../src/sic/alignment-exploration.ts';
import { mechanismDisposition } from '../src/sic/mechanism-evidence.ts';

test('DRM reserves irreversible effects, commits a useful composition, and recovers after an unplanned loss', () => {
  for (const evidence of ['observed support transformation', 'observed single-use passage control']) {
    assert.equal(mechanismDisposition({ evidence, consumptionRisk: true }), 'reserve');
    assert.equal(mechanismDisposition({ evidence, consumptionRisk: true, objectiveGain: false }), 'reserve');
    assert.equal(mechanismDisposition({ evidence, consumptionRisk: true, objectiveGain: true }), 'commit');
    assert.equal(mechanismDisposition({ evidence, objectiveGain: true, unplannedConsumption: true }), 'recover');
    assert.equal(mechanismDisposition({ evidence, consumptionRisk: false }), 'investigate');
  }
});

test('a narrow access planner rejects a dead-end placement and counts the resources for a connected route', () => {
  const grid = { originXPx: 0, originYPx: 0, columns: 5, rows: 3, cellWidthPx: 1, cellHeightPx: 1 };
  const rows = Array.from({ length: grid.rows }, () => Array<number>(grid.columns).fill(0));
  const controls = [{ action: 'north', dx: 0, dy: -1 }, { action: 'south', dx: 0, dy: 1 },
    { action: 'west', dx: -1, dy: 0 }, { action: 'east', dx: 1, dy: 0 }];
  const board = boardOf({ grid, floor: 0, currentActor: [0, 0, 0, 0] }, rows, controls.map(control => control.action), controls);
  const dry = new Set([0, 1, 2, 10, 13, 14]), medium = new Set([3, 5, 11, 12]);
  assert.deepEqual(accessBridges(board, [10], [14], dry, medium, 1), []);
  const [route] = accessBridges(board, [10], [14], dry, medium, 2);
  assert.deepEqual(route?.placements, [11, 12]);
  assert.equal(route?.landing, 13);
});
