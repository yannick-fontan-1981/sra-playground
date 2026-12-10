import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeObservation, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { chartRouteExplanation, composeChartRouteReturn, measureChartCompletion, measureChartRoomChange,
  measureChartSlotGain, readChartRouteReturn } from '../src/sic/chart-route-explanation.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-chart-route-choice-f.json.gz', import.meta.url))).toString());
const sample = (sequence: number) => fixture.samples.find((s: any) => s.sequence === sequence);
// Test colors retain the public F names; no color or game name selects production behavior.
const palette = Array<string>(16).fill('#000000');
palette[10] = '#43d9eb'; palette[11] = '#ffe14a'; palette[12] = '#ffa033';
const before = (sequence: number): NativeObservation => {
  const s = sample(sequence);
  return { observation_ref: s.decisionRef, level_epoch: s.level, levels_completed: s.level - 1,
    state: 'NOT_FINISHED', frame_hash: 'before', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'], palette } as NativeObservation;
};
const after = (sequence: number): NativeObservation => {
  const value = before(sequence);
  return { ...value, observation_ref: value.observation_ref.replace(`revision:${sequence}:`, `revision:${sequence + 1}:`), frame_hash: 'after' };
};
function slotsRaster() {
  const chart = sample(67).facts.chart;
  const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(5));
  for (const slot of chart.slots) {
    const [l, t, r, b] = slot.bbox;
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) rows[y]![x] =
      x === l || x === r || y === t || y === b ? slot.edge : chart.slot_background;
  }
  return rows;
}
function gainArgs() {
  const f = sample(67).facts, first = slotsRaster(), second = structuredClone(first);
  const [x, y] = f.chart.slots[0].center;
  second[y]![x] = f.targetInk;
  return { before: before(67), after: after(67), input: f.input, first, second, sourceChart: f.chart,
    returnedChart: f.chart, marker: f.target, ink: f.targetInk, intermediatePositionUnconfirmed: false };
}
const wording = (value: Parameters<typeof composeChartRouteReturn>[0]) => {
  const clause = composeChartRouteReturn(value);
  assert.ok(isReasoningClause(clause));
  return renderSentence(clause, palette);
};

test('F actions 1, 67 and 69 compose a separate Why and Check from retained choice facts', () => {
  for (const sequence of [1, 67, 69]) {
    const s = sample(sequence), original = structuredClone(s.facts);
    const choice = chartRouteExplanation({ ...s.facts, positionKnowledge: sequence === 1 ? 'initial' : 'marked' }, s.locations.knownCitedEvidence);
    const captured = captureChoiceRationale(choice, { observationRef: s.decisionRef, sequence: sequence - 1, level: s.level, stepIndex: 0 });
    assert.ok(captured, `F ${sequence}: pre-command evidence and grammar`);
    assert.deepEqual(s.facts, original, 'Explanation does not mutate the native input facts');
    assert.ok(captured.expected);
    const why = renderSentence(captured.clause, palette), check = renderSentence(captured.expected, palette);
    if (sequence === 1) {
      assert.match(why, /cyan mark at pixel \(30, 23\)/);
      assert.match(why, /Right begins.*2 moves/);
      assert.match(check, /position.*next room/);
      assert.match(check, /slot should contain cyan after the planned arrival/);
    } else if (sequence === 67) {
      assert.match(why, /Up begins.*1 move/);
      assert.match(why, /visible slots do not contain orange/);
      assert.match(check, /whether Up crosses the unconfirmed connection/);
      assert.match(check, /whether orange appears in a visible slot/);
      assert.doesNotMatch(why, /connection is open|arrival confirmed/);
    } else {
      assert.match(why, /map predicts that Right would reach.*yellow mark at pixel \(53, 21\).*marked room at pixel \(48, 21\)/);
      assert.match(check, /game records level completion/);
      assert.match(check, /position.*confirms the landing/);
    }
  }
});

test('a measured slot gain names the changed slot, its prior absence, and the test it permits', () => {
  const args = gainArgs(), result = measureChartSlotGain(args);
  assert.ok(result);
  assert.deepEqual(result.slots, [{ box: [18, 53, 24, 59], before: [], after: [12] }]);
  assert.deepEqual(result.beforeInventory, []);
  assert.deepEqual(result.afterInventory, [12]);
  assert.equal(result.matchingLinks.length, 1, 'The two directed edges identify one physical orange connection');
  assert.ok(readChartRouteReturn(result, args.before.observation_ref, args.after.observation_ref));
  const text = wording(result);
  assert.match(text, /Orange appeared in the slot at pixel \(22, 57\)/);
  assert.match(text, /supports the predicted arrival at the orange mark at pixel \(48, 16\)/);
  assert.match(text, /SIC can test the orange connection between the room at pixel \(48, 21\) and the room at pixel \(53, 21\)/);
  assert.match(text, /does not confirm that the orange connection is open/);
});

test('slot gain requires a new color inside the same measured slot on the same board', () => {
  const normal = gainArgs();
  for (const rows of [[], [[]], [[5]], [null]] as unknown as NativeRows[]) {
    assert.equal(measureChartSlotGain({ ...normal, first: rows }), undefined);
    assert.equal(measureChartSlotGain({ ...normal, second: rows }), undefined);
  }
  assert.equal(measureChartSlotGain({ ...normal, first: normal.second }), undefined, 'Already held orange cannot become a new gain');
  const elsewhere = structuredClone(normal.first); elsewhere[1]![1] = 12;
  assert.equal(measureChartSlotGain({ ...normal, second: elsewhere }), undefined, 'Orange outside the slots is not an inventory gain');
  const shifted = structuredClone(normal.returnedChart); shifted.slots[0].bbox[0]++;
  assert.equal(measureChartSlotGain({ ...normal, returnedChart: shifted }), undefined, 'A displaced slot cannot be compared by old coordinates');
  assert.equal(measureChartSlotGain({ ...normal, marker: [1, 1] }), undefined, 'The marker must be the actual colored chart node');
  assert.equal(measureChartSlotGain({ ...normal, after: { ...normal.after, level_epoch: 7, levels_completed: 6 } }), undefined,
    'A matching pixel on a transitioned board is not a pickup');
});

test('changed room pixels preserve the inferred position used by the next decision', () => {
  const f = sample(1).facts, first = slotsRaster(), second = structuredClone(first);
  for (let y = 2; y < 9; y++) for (let x = 3; x < 14; x++) second[y]![x] = 2;
  const args = { before: before(1), after: after(1), input: f.input, first, second,
    fieldBottom: f.chart.field_bottom, predictedRooms: [f.routes[0][0].to], unregisteredMark: false };
  const result = measureChartRoomChange(args);
  assert.ok(result);
  assert.deepEqual(result.largestChange, { box: [3, 2, 13, 8], pixels: 77 });
  const text = wording(result);
  assert.match(text, /from pixel \(4, 3\) to pixel \(14, 9\)/);
  assert.match(text, /map predicts the room at pixel \(30, 29\)/);
  assert.match(text, /returned view does not confirm the position/);
  assert.match(text, /keeps 1 inferred room for the next route/);
  assert.equal(measureChartRoomChange({ ...args, second: [] }), undefined);
  assert.equal(measureChartRoomChange({ ...args, second: first }), undefined);
  assert.equal(measureChartRoomChange({ ...args, after: { ...args.after, level_epoch: 2 } }), undefined);
});

test('official completion with no landing frames keeps prediction and observation separate', () => {
  const f = sample(69).facts, beforeObs = before(69), afterObs = { ...after(69), levels_completed: 6, state: 'WIN' };
  const args = { before: beforeObs, after: afterObs, input: f.input, target: f.target, targetInk: f.targetInk,
    edges: f.routes.map((route: any[]) => route[0]), alternatingViews: false };
  const result = measureChartCompletion(args);
  assert.ok(result);
  assert.equal(result.landingConfirmed, false);
  const text = wording(result);
  assert.match(text, /map predicted that Right would reach the yellow mark/);
  assert.match(text, /game recorded the completion of level 6/);
  assert.match(text, /official advance suggests/);
  assert.match(text, /return does not confirm the landing/);
  assert.doesNotMatch(text, /SIC reached|position confirmed|confirmed the landing/);
  assert.equal(measureChartCompletion({ ...args, after: { ...afterObs, levels_completed: 5 } }), undefined,
    'A state label without an advancing counter proves no completion');
  assert.equal(measureChartCompletion({ ...args, edges: [] }), undefined);
  const alternating = measureChartCompletion({ ...args, alternatingViews: true });
  assert.ok(alternating);
  assert.match(wording(alternating), /2 alternating views/);
  assert.equal(alternating.landingConfirmed, false);
});

test('the family reader rejects inconsistent proof, false arrival and malformed arrays', () => {
  const args = gainArgs(), result = measureChartSlotGain(args)!;
  const read = (value: unknown) => readChartRouteReturn(value, args.before.observation_ref, args.after.observation_ref);
  assert.equal(read({ ...result, afterRef: 'future' }), undefined);
  assert.equal(read({ ...result, beforeInventory: [12] }), undefined);
  assert.equal(read({ ...result, slots: [null] }), undefined);
  assert.equal(read({ ...result, matchingLinks: [null] }), undefined);
  assert.equal(read({ ...result, slots: [{ ...result.slots[0], box: [18, 53, 64, 59] }] }), undefined);
  const f = sample(69).facts, complete = measureChartCompletion({ before: before(69), after: { ...after(69), levels_completed: 6 },
    input: f.input, target: f.target, targetInk: f.targetInk, edges: f.routes.map((route: any[]) => route[0]), alternatingViews: false })!;
  const readComplete = (value: unknown) => readChartRouteReturn(value, complete.beforeRef, complete.afterRef);
  assert.ok(readComplete(complete));
  assert.equal(readComplete({ ...complete, landingConfirmed: true }), undefined);
  assert.equal(readComplete({ ...complete, finishingOrigins: [null] }), undefined);
  assert.equal(readComplete({ ...complete, finishingOrigins: [[1, 1]] }), undefined);
  assert.equal(readComplete({ ...complete, afterCompleted: 5 }), undefined);
});
