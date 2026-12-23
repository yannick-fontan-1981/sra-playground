import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { check } from './an753-check.mjs';
import { checkCompatibility } from './an753-compat.mjs';
import { path } from './an752-audit.mjs';
const read = (name) => readFileSync(path(name), 'utf8').replaceAll('\r\n', '\n');

test('GSA native counterfactuals retain a common control, complete replays and selective withdrawals', () => {
  const { summary, csv } = check();
  const { comparison, totals } = JSON.parse(read('AN752-audit.json'));
  assert.equal(comparison.baseline.sameTrajectories, 138);
  assert.equal(comparison.composition.net, 10);
  assert.equal(comparison.composition.moreLevels, 41);
  assert.deepEqual(comparison.composition.regressions, []);
  assert.deepEqual(comparison.composition.lost, []);
  assert.deepEqual(summary.replay, {
    games: 138,
    wins: totals.compose.wins,
    levels: totals.compose.levels,
    gestures: totals.compose.actions,
  });
  assert.equal(summary.identicalRepetitions, 138);
  assert.equal(summary.probes.native.identical, 10);
  assert.equal(summary.probes.withdraw.games, 0);
  assert.equal(summary.probes.withdraw.historical, 10);
  assert.equal(summary.identicalControls, 138);
  assert.equal(summary.probes.rename.games, 10);
  assert.equal(summary.probes.reflect.games, 10);
  assert.equal(summary.independent.variants, 68);
  assert.equal(summary.probes.joint.games, 10);
  assert.equal(summary.combinedReplay.games, 138);
  assert.deepEqual(summary.withRevision, comparison.composition);
  assert.equal(summary.open.games, 138 - totals.compose.wins);
  assert.equal(summary.openCombined.games, 138 - summary.combinedReplay.wins);
  const rows = csv
    .trim()
    .split('\n')
    .map((line) => line.split(','));
  assert.equal(rows.length, 139);
  assert.equal(new Set(rows[0]).size, rows[0].length);
  assert.ok(rows.every((row) => row.length === rows[0].length));
  assert.equal(summary.open.atLeastOneChange, summary.open.games);
  assert.equal(summary.newlyWon.credits, 40);
  assert.equal(summary.newlyWon.levels, comparison.composition.moreLevels);
  assert.deepEqual(summary, JSON.parse(read('AN753-check.json')));
  assert.equal(csv, read('AN753-panel.csv'));
});

test('The post-campaign HID compatibility check reuses the ten exact physical paths per arm', () => {
  const { results } = checkCompatibility();
  assert.equal(results.isolated.wins, 10);
  assert.equal(results.reference.wins, 0);
  assert.equal(results.both.wins, 10);
});
