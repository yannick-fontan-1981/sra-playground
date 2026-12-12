import test from 'node:test';
import assert from 'node:assert/strict';
import { createSicVerifyCompartmentGrowth, compartmentGrowthChoiceRationale } from '../../../../../src/sic/compartment-growth.ts';
import { captureChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';
import { measuredFinding } from '../../../../../src/sic/measured-finding.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';
import { selectTimedCompartment } from '../../../../../src/sic/timed-compartment-growth.ts';

function scenario(wait) {
  const before = Array.from({ length: 26 }, () => Array(41).fill(3));
  const rooms = Array.from({ length: 4 }, (_, index) => ({ index, box: [index * 10 + 1, 3, index * 10 + 9, 13] }));
  rooms.push({ index: 4, box: [1, 15, 9, 24] });
  const roles = { grower: wait ? 10 : 8, threshold: 6, food: 14, starter: 12, activated: 2 };
  const gates = [0, 1, 2].map(i => ({ point: [10 + 10 * i, 8], axis: [1, 0], rooms: [i, i+1] }));
  gates.push({ point: [5, 14], axis: [0, 1], rooms: [0, 4] });
  const layout = { floor: 0, rooms, gates };
  const fill = (rows, [l,t,r,b], ink) => { for (let i=t; i<=b; i++) rows[i].fill(ink,l,r+1); };
  for (const room of rooms) fill(before, room.box, layout.floor);
  for (const {point:[x,y]} of gates) before[y][x] = 7;
  if (wait) before[8][10] = before[14][5] = 0;
  const meter = { first: 1, row: 1, step: 2, pending: 4, spent: 5 };
  for (let i=0; i<6; i++) before[1][1+i*2] = i<5 ? 4 : 5;
  fill(before, [3,5,5,7], roles.grower);
  fill(before, [14,7,14,7], roles.starter);
  fill(before, wait ? [23,6,26,9] : [24,7,24,7], roles.starter);
  fill(before, wait ? [33,5,37,9] : [33,5,35,7], roles.threshold);
  const choice = selectTimedCompartment(layout, before, roles, 5, undefined, wait);
  assert.equal(choice.phase, wait ? 'advance_growth' : 'stage_growth');
  const ref = 'trial:epoch:1:revision:7:frame:123a', result = 'trial:epoch:1:revision:8:frame:123b';
  const captured = captureChoiceRationale(compartmentGrowthChoiceRationale(choice, layout, before, 5, [ref]),
    { sequence: 6, level: 1, stepIndex: 0, observationRef: ref });
  const after = structuredClone(before);
  const [x, y] = choice.gate.point;
  after[y][x] = wait ? 7 : 0;
  after[1][9] = 5;
  fill(after, [3,5,5,7], 0);
  fill(after, wait ? [13,5,17,9] : [13,5,15,7], roles.grower);
  const owner = createSicVerifyCompartmentGrowth();
  const record = owner.record({ observation_ref: ref, level_epoch: 1, levels_completed: 0 },
    { observation_ref: result, level_epoch: 1, levels_completed: 0 }, {}, before, after,
    { local: { layout, evidence: [] }, choice, grower: roles.grower, timing: { turns: 5, meter } }, 0, [before]);
  assert.equal(record.resolutionAnimation.comparison, 'settled_board');
  assert.equal(record.resolutionAnimation.frameIndex, null);
  const receipt = { sessionId: 'trial', sequence: 7, fromLevel: 1, toLevel: 1, command: 6, clickPosition: [x,y],
    nativeCheck: { matched: true, family: owner.id, reason: 'door_changed_and_turn_spent',
      observationRef: result, observationFacts: record.resolutionObservation } };
  return { receipt, plan: { family: owner.id, resolutionEvidence: { choice: captured } }, boards: { before, after } };
}
const read = ({receipt, plan, boards}) => measuredFinding(receipt, plan, false, boards);

test('Close a side gate to spend a turn, compare growth on the settled board, leave contact open', () => {
  const text = renderSentence(read(scenario(true)));
  assert.match(text, /passage at pixel \(6, 15\) closed/);
  assert.match(text, /increased from 9 pixels to 25 pixels/);
  assert.match(text, /matches the reference piece in size, but the planned route has 2 closed passages/);
  assert.match(text, /5 turns to 4 turns/);
  assert.doesNotMatch(text, /met|contact|completed/);
});

test('Size can already match when the opening only extends the route', () => {
  const text = renderSentence(read(scenario(false)));
  assert.match(text, /passage at pixel \(11, 9\) opened/);
  assert.match(text, /remained at 9 pixels/);
  assert.match(text, /planned route has 2 closed passages/);
  assert.doesNotMatch(text, /increased|met|contact|completed/);
});

test('Reject stale returns, substituted measurements, tied maxima and an early animation frame', () => {
  const original = scenario(false);
  assert.ok(read(original));
  for (const change of [
    ({receipt}) => receipt.nativeCheck.observationFacts.afterObservationRef += '0',
    ({receipt}) => receipt.nativeCheck.observationFacts.beforeObservationRef += '0',
    ({receipt}) => receipt.nativeCheck.observationFacts.largest.area++,
    ({receipt}) => receipt.nativeCheck.observationFacts.closed.pop(),
    ({receipt}) => receipt.nativeCheck.observationFacts.turnsAfter--,
    ({receipt}) => receipt.nativeCheck.matched = false,
    ({boards}) => boards.after[1][9] = boards.before[1][9],
    ({boards}) => boards.after[8][20] = 0,
    ({boards}) => boards.after[5][33] = 0,
    ({boards}) => { for (let y=9; y<=11; y++) boards.after[y].fill(8, 3, 6); },
    ({boards}) => boards.after = boards.before,
    ({plan}) => plan.resolutionEvidence.choice.facts.connectedAfter = true,
    ({plan}) => plan.resolutionEvidence.choice.facts.route[1].open = true,
  ]) {
    const changed = structuredClone(original);
    change(changed);
    assert.equal(read(changed), undefined, change.toString());
  }
});
