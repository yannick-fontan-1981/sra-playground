import test from 'node:test';
import assert from 'node:assert/strict';
import { channelProjectionRecord, channelProjectionFinding } from '../src/sic/channel-projection-return.ts';
import { composePreviewPlacementReturn, previewPlacementReturnFacts, readPreviewPlacementReturn } from '../src/sic/preview-placement-clarity.ts';
import { composeMatchingEdgesReturn, matchingEdgesReturnFacts, readMatchingEdgesReturn } from '../src/sic/settle-matching-edges-clarity.ts';
import { readTurnPostReturn } from '../src/sic/arrange-turn-posts-rationale.ts';
import { measureCascadeReturn, readCascadeReturn } from '../src/sic/gated-cascade-clarity.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const beforeRef = 'case:epoch:1:revision:3:frame:abc', afterRef = 'case:epoch:1:revision:4:frame:def';
test('a projected channel needs an observed opening, the real click and the same source and outlet', () => {
  const tile = (x: number, color: number) => ({ point: [x, 0], box: [x, 0, x + 1, 1], color });
  const from = tile(0, 2), selected = tile(2, 4), next = tile(4, 4), to = tile(6, 5);
  const pair = { from, to, color: 2 }, layout = { pitch: 2, closed: 4, tiles: [from, selected, next, to], pairs: [pair] };
  const choice = { criterion: 'channels.test_separated_connection', capturedAt: { observationRef: beforeRef },
    facts: { selectedBox: selected.box, result: 2, merging: false, remaining: 2, outletBoxes: [to.box], sourceBoxes: [from.box] } };
  const command = { action_ref: 'ACTION6', data: { x: 2, y: 0 } };
  const plan = { layout, threads: [{ pair, clicks: [selected, next] }] };
  const projection = { command, choice, check: { kind: 'channel', tile: { pair, tile: selected }, memory: { plan } } };
  const before = { observation_ref: beforeRef, level_epoch: 1, levels_completed: 0, state: 'playing' };
  const first = Array.from({ length: 2 }, () => [2,2,4,4,4,4,5,5]);
  const second = Array.from({ length: 2 }, () => [2,2,1,1,4,4,5,5]);
  const observe = (rows: number[][]) => channelProjectionRecord(projection, command, before,
    { ...before, observation_ref: afterRef }, first, rows, [first, rows]);
  const measured = observe(second);
  assert.equal(measured?.resolutionAnimation?.frameIndex, 1);
  const receipt = { command: 6, clickPosition: [2, 0], fromLevel: 1, nativeCheck: { family: 'sic_public_input_exploration',
    observationRef: afterRef, observationFacts: measured?.resolutionObservation, matched: true } };
  const finding = channelProjectionFinding(choice, receipt, false);
  assert.ok(finding);
  assert.match(renderSentence(finding), /pixel \(3, 1\) opened.*pixel \(5, 1\)/);
  assert.equal(channelProjectionFinding(choice, { ...receipt, clickPosition: [3, 0] }, false), undefined);
  assert.equal(channelProjectionFinding(choice, { ...receipt, nativeCheck: { ...receipt.nativeCheck, observationRef: beforeRef } }, false), undefined);
  assert.equal(channelProjectionFinding(choice, { ...receipt, nativeCheck: { ...receipt.nativeCheck, observationFacts: observe(first)?.resolutionObservation } }, false), undefined);
  assert.equal(channelProjectionFinding(choice, receipt, true), undefined);
  const duplicate = structuredClone(receipt);
  const returned = duplicate.nativeCheck.observationFacts!.measurement.returned!;
  returned.allOutlets.push(returned.allOutlets[0]);
  assert.equal(channelProjectionFinding(choice, duplicate, false), undefined);
});

test('a planned anchor is distinct from a full fit and a translation has its own observation pair', () => {
  const pose = (x: number) => ({ anchor: [1, x], mask: [[0,0],[1,0]] });
  const choice = { phase: 'move_preview_into_partition', input: 'ACTION3', currentPose: pose(4), addressedPose: pose(4),
    predictedPose: pose(3), assignedPose: { anchor: [1,1], mask: [[0,0],[0,1]] }, addressedColor: 3,
    pitch: 2, offset: [0,0], placedPieces: 1, remainingPieces: 0 };
  const learnedEffect = { kind: 'translation', delta: [0,-1], evidence: [beforeRef, afterRef] };
  const observation = previewPlacementReturnFacts(choice, beforeRef, afterRef, { pose: pose(3), learnedEffect }, true, 0, null);
  const validated = readPreviewPlacementReturn(observation, beforeRef, afterRef);
  assert.ok(validated);
  const sentence = renderSentence(composePreviewPlacementReturn(validated));
  assert.match(sentence, /remain unconfirmed.*planned anchor at pixel \(3, 3\) is 2 cells away.*outline differs/);
  assert.equal(readPreviewPlacementReturn({ ...observation, learnedEffect: { ...learnedEffect, evidence: [afterRef, beforeRef] } },
    beforeRef, afterRef), undefined);
});

test('clearing a path does not assert that the stationary piece has reached the edge', () => {
  const a = { x: 0, y: 1, ink: 4 }, b = { x: 1, y: 1, ink: 2 };
  const before = [a, b], after = [a, { ...b, y: 0 }];
  const choice = { kind: 'slide', grid: { x: 0, y: 0, pitch: 2, cols: 4, rows: 4, edges: [1,2,3,4] },
    before, after, total: 2, remaining: 2, attached: false, blockers: [],
    nextContact: { point: [3, 1], index: 0, ink: 4, side: 3, inMoves: 2 } };
  const observation = matchingEdgesReturnFacts(choice, beforeRef, afterRef, { pieces: after, attached: false }, true, 0, null);
  const returned = readMatchingEdgesReturn(observation, beforeRef, afterRef);
  assert.ok(returned);
  assert.match(renderSentence(composeMatchingEdgesReturn(returned)), /cleared.*may touch.*next move/);
  assert.equal(readMatchingEdgesReturn({ ...observation, choice: { ...choice, nextContact: {
    ...choice.nextContact, point: [2, 1] } } }, beforeRef, afterRef), undefined);
});

test('the selected post is measured at its current position, not its planned destination', () => {
  const choice = { kind: 'select', start: [0,0], pitch: 2, completedLevels: 0, actorMask: [[0,0]], marker: 3, heading: 0,
    exitHeading: 1, exit: [0,3,1,3], posts: [{ color: 1, quarters: 1, point: [1,1] }, { color: 2, quarters: 1, point: [2,2] }],
    index: 0, point: [1,1], layout: [[3,1],[2,2]] };
  const result = { schema: 'sic.turn-post-return.v1', beforeRef, afterRef, choice, observed: 'selection', confirmed: true,
    frameIndex: null, displacement: null, returnedToStart: false, selectionMarks: 3, positions: null,
    otherPostsUnchanged: null, remainingPlacements: null, completedLevel: null };
  assert.ok(readTurnPostReturn(result, beforeRef, afterRef));
  assert.equal(readTurnPostReturn({ ...result, choice: { ...choice, point: [3,1] } }, beforeRef, afterRef), undefined);
  assert.equal(readTurnPostReturn({ ...result, completedLevel: 4 }, beforeRef, afterRef), undefined);
});

test('a score-only cascade cannot cite samples without a witness frame', () => {
  const origin = [0,0], intent = { kind: 'launch', command: 5, start: origin, next: origin, goal: null, junction: origin,
    competingLength: null, routeLength: 1, pitch: 3, branch: [origin], guards: [], forcedJunction: false,
    targets: [{ at: origin, state: 'unknown' }], connection: null, covered: null, prior: null };
  const board = [[0,0,0],[0,0,0],[0,0,0]], completion = { level: 1, frameIndex: null };
  const result = measureCascadeReturn(intent, { cells: [origin], cursorColor: 3 }, board, null, beforeRef, afterRef, true, completion);
  assert.ok(result);
  const sample = { at: origin, before: board.flat(), after: board.flat() };
  assert.equal(readCascadeReturn({ ...result, samples: [sample] }, beforeRef, afterRef), undefined);
});
