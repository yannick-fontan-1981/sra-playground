import assert from 'node:assert/strict';
import test from 'node:test';
import { observeSurvivalTrialCompletion } from '../src/sic/observed-survival.ts';

function arena(actorX: number, lastMarker: number, mirroredStrip = false) {
  const rows = Array.from({ length: 18 }, () => Array<number>(18).fill(0));
  for (let y = 0; y < 9; y++) rows[y]!.fill(5, 0, 3);
  for (let y = 6; y < 9; y++) rows[y]!.fill(5, 6, 12);
  for (let y = 0; y < 3; y++) rows[y]!.fill(4, 9, 12);
  for (let y = 3; y < 6; y++) rows[y]!.fill(1, actorX, actorX + 3);
  rows[4]![actorX + 1] = 2;
  for (const y of mirroredStrip ? [14, 16] : [14]) {
    for (const x of [2, 4, 6]) rows[y]![x] = 8;
    rows[y]![8] = lastMarker;
  }
  return rows;
}

const directional = { available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'] };

test('the winning animation connects a directional trial to arrival and the final marker on one frame', () => {
  const before = arena(3, 9), moved = arena(6, 9), marked = arena(3, 8), finished = arena(6, 8);
  const proof = observeSurvivalTrialCompletion(directional, 'ACTION4', before, [before, moved, marked, finished]);
  assert.equal(proof?.resolutionCompletion.frameIndex, 3);
  assert.match(proof?.reviewEvidence ?? '', /same animation frame/);
  assert.equal(observeSurvivalTrialCompletion(directional, 'ACTION4', before, [before, moved, marked, marked]), undefined);
});

test('more than one matching marker strip leaves the winning observation open', () => {
  const before = arena(3, 9, true), finished = arena(6, 8, true);
  assert.equal(observeSurvivalTrialCompletion(directional, 'ACTION4', before, [before, before, finished, finished]), undefined);
});
