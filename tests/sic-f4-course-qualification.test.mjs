import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as core from '../experiments/sinking-star-ss10/src/core.ts';
import { generateF4Cases } from '../scripts/sic-f4/generator.mjs';
import { proveF4Case, evaluateF4Trajectory } from '../scripts/sic-f4/physical.mjs';
import { searchF4Course, physicalMapIdentity } from '../scripts/sic-f4/qualification.mjs';

const fixed = generateF4Cases()[0];
const broken = structuredClone(fixed);
for (const y of [4, 5]) { const row = broken.spec.rows[y].split(''); row[3] = '.'; broken.spec.rows[y] = row.join(''); }
const counter = JSON.parse(await readFile(new URL('../docs/diagnostics/sic-plan-arbitration/f4/f4-bypass-counterexample.json', import.meta.url), 'utf8'));

test('the original 16-command bypass wins while two required physical obligations remain absent', () => {
  const replay = evaluateF4Trajectory(core, broken, counter.operations);
  assert.equal(replay.physicalWin, true);
  assert.equal(replay.operations, 16);
  assert.deepEqual(replay.unobservedObligations, ['access_prepared', 'access_consumed']);
  assert.equal(replay.completeTrajectory, false);
  const search = searchF4Course(core, broken, { forbid: 'access_prepared' });
  assert.equal(search.won, true);
  assert.equal(evaluateF4Trajectory(core, broken, search.witness).physicalWin, true);
});

test('the repaired course preserves its 21-command author proof and rejects the old bypass', () => {
  const authored = proveF4Case(core, fixed);
  assert.equal(authored.physicalWin, true);
  assert.equal(authored.operations, 21);
  assert.equal(authored.completeTrajectory, true);
  assert.deepEqual(authored.unobservedObligations, []);
  assert.equal(evaluateF4Trajectory(core, fixed, counter.operations).physicalWin, false);
  const shortest = searchF4Course(core, fixed);
  assert.equal(shortest.won, true);
  assert.equal(evaluateF4Trajectory(core, fixed, shortest.witness).completeTrajectory, true);
});

test('each claimed prerequisite is necessary after removing its native transitions', () => {
  for (const forbid of ['access_prepared', 'access_consumed', 'cargo_transmitted']) {
    const proof = searchF4Course(core, fixed, { forbid });
    assert.equal(proof.won, false, forbid);
    assert.equal(proof.exhausted, true, forbid);
    assert.ok(proof.removedTransitions > 0, forbid);
  }
});

test('the same obligations cannot reach victory in the tested reversed orders', () => {
  for (const [before, after] of [['access_prepared', 'access_consumed'],
    ['access_consumed', 'cargo_transmitted'], ['access_prepared', 'cargo_transmitted']]) {
    const proof = searchF4Course(core, fixed, { reverseOrder: { before, after } });
    assert.equal(proof.won, false, before + '/' + after);
    assert.equal(proof.exhausted, true);
  }
});

test('a search limit is inconclusive rather than a proof of impossibility', () => {
  const proof = searchF4Course(core, fixed, { stateCap: 1 });
  assert.equal(proof.exhausted, false);
  assert.equal(proof.reason, 'state_cap');
});

test('author recovery scripts do not inflate the count of physical maps', () => {
  const cases = generateF4Cases();
  assert.equal(cases.length, 8);
  assert.equal(new Set(cases.map(physicalMapIdentity)).size, 5);
  assert.equal(new Set(cases.slice(0, 3).map(physicalMapIdentity)).size, 1);
  assert.equal(new Set(cases.map(item => item.meta.compositionId)).size, 4);
});
