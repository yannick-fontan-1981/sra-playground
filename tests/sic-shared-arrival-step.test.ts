import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { sharedArrivalStepChoice } from '../src/sic/choice-shared-arrival-step.ts';
import { sharedArrivalChoice } from '../src/sic/choice-visual-rationales.ts';
import { hasBoundWording, renderSentence } from '../src/sic/reasoning-english.ts';

type Facts = Parameters<typeof sharedArrivalStepChoice>[0];
type Scene = Parameters<typeof sharedArrivalStepChoice>[2];
const observationRef = 'fixture:epoch:2:revision:10:frame:ff';
const measured = 'fixture:epoch:2:revision:6:frame:dd';
const refs = [observationRef, measured];
const read = (f: Facts, scene: Scene, evidence = refs) => {
  const c = captureChoiceRationale(sharedArrivalStepChoice(f, evidence, scene), {
    observationRef, level: 2, sequence: 9, stepIndex: 0 });
  assert.ok(c?.expected && c.goal);
  assert.ok(hasBoundWording(c.clause) && hasBoundWording(c.expected));
  return { why: renderSentence(c.clause), check: renderSentence(c.expected) };
};
const fallback = (f: Facts, scene: Scene, evidence = refs) =>
  assert.deepEqual(sharedArrivalStepChoice(f, evidence, scene), sharedArrivalChoice(f, evidence));

// Lengths, support, partial timings and forecast from the prereview. Positions,
// colours, clock phases and refs are synthetic, not observations from a replay.
const opening: Facts = { timed: false, edited: false, ready: false, lengths: [13, 17], eligibleEdits: 0,
  projectedLength: null, matchingOrders: null, orders: null, edits: 0, baselineMatching: null, launchTie: false,
  ticks: [], observed: [] };
const pair: Scene = { actors: [[5, 1, 3], [11, 3, 7]], receiver: [12, 15],
  launchRef: null, editRef: null, edit: null, delays: [], clocks: [] };
const edit: Facts = { ...opening, edited: true, edits: 1, observed: [48, 64], eligibleEdits: 1, projectedLength: 17 };
const marked: Scene = { ...pair, edit: [7, 3], launchRef: measured };
const forecast: Facts = { ...opening, timed: true, ready: true, lengths: [], matchingOrders: 8, orders: 8,
  baselineMatching: 8, ticks: [24], observed: [null, 28, null, 22, 23] };
const timed: Scene = { ...pair, actors: [...pair.actors, [2, 3, 1], [6, 4, 1], [8, 5, 2]],
  launchRef: measured, editRef: observationRef, delays: [2], clocks: [[true, false]] };

test('the opening compares timing on unchanged routes without importing a later measurement', () => {
  const { why, check } = read(opening, pair, [observationRef]);
  assert.match(why, /piece at pixel \(2, 4\).*piece at pixel \(4, 8\).*share the receiver at pixel \(13, 16\)/);
  assert.match(why, /differ in length.*Keep the routes unchanged for this launch to compare the timing of both pieces/);
  assert.doesNotMatch(why, /frame|step|49|65|measured|faster/);
  assert.match(check, /frames of the animation.*each piece reaches a cell beside the receiver at pixel \(13, 16\)/);
  assert.match(check, /both pieces reach it together.*whether the game advances/);
  assert.doesNotMatch(read({ ...opening, lengths: [9, 9] }, pair).why, /differ/);
  fallback({ ...opening, observed: [48] }, pair);
  fallback(opening, { ...pair, actors: [[5, 1, 3], [5, 2, 4]] });
});

test('the first timed launch measures every moving piece in the current scene', () => {
  const start = { ...timed, launchRef: null, editRef: null, delays: [], clocks: [] };
  const { why, check } = read({ ...opening, lengths: [], timed: true }, start);
  assert.match(why, /All 5 pieces share.*settings unchanged.*compare the timing/);
  assert.doesNotMatch(why, /both|predict|differ|measured/i);
  assert.match(check, /all 5 pieces reach it together/);
});

test('a unique route edit can cite both earlier approach frames, never an incomplete or uncited pair', () => {
  const { why, check } = read(edit, marked);
  assert.match(why, /frame 49 and frame 65.*1 eligible edit.*Both routes would have 17 steps.*pixel \(8, 4\)/);
  assert.match(check, /marked cell at pixel \(8, 4\) leaves the route.*both routes have 17 steps in the model/);
  assert.match(read({ ...edit, observed: [48, 61] }, marked).why, /frame 49 and frame 62/);
  for (const observed of [[48], [48, null], [48, 48], [48, -1]]) fallback({ ...edit, observed }, marked);
  fallback({ ...edit, eligibleEdits: 2 }, marked);
  fallback(edit, marked, [observationRef]);
});

test('after the edit the same length remains a hypothesis about timing', () => {
  const ready = { ...opening, ready: true, observed: edit.observed, lengths: [17, 17] };
  const scene = { ...pair, launchRef: measured, editRef: observationRef };
  const { why } = read(ready, scene);
  assert.match(why, /Both routes have 17 steps after the edit.*check whether both pieces reach.*together/);
  fallback({ ...ready, lengths: [15, 17] }, scene);
  fallback(ready, { ...scene, editRef: null });
});

test('partial traces can support a forecast for five pieces without establishing five observed arrivals', () => {
  const { why, check } = read(forecast, timed);
  assert.match(why, /All 8 compatible models predict that all 5 pieces reach the receiver at pixel \(13, 16\) together at step 24/);
  assert.match(why, /predicted motion includes measured pauses and periodic openings.*without additional changes/);
  assert.match(check, /frames of the animation.*motion at step 24 brings all 5 pieces together at the receiver.*whether the game advances/);
  assert.doesNotMatch(why + check, /frame 24|8 selected|0 changes|confirmed|completed|observed|reached|guarantee/);
  const shifted = read({ ...forecast, ticks: [19] }, { ...timed, delays: [], clocks: [] });
  assert.match(shifted.why, /step 19/);
  assert.match(shifted.check, /motion at step 19/);
  assert.doesNotMatch(shifted.why, /step 24|pauses|openings/);
});

test('a disputed, ambiguous, unlinked or edited forecast cannot receive the unanimous launch wording', () => {
  for (const change of [{ ticks: [22, 24] }, { ticks: [] }, { matchingOrders: 7 }, { baselineMatching: 7 },
    { edits: 1 }, { launchTie: true }, { observed: [null, null, null, null, null] }, { observed: [28, 22] }])
    fallback({ ...forecast, ...change }, timed);
  fallback(forecast, { ...timed, clocks: [[true, true]] });
  fallback(forecast, { ...timed, launchRef: null });
  fallback(forecast, timed, [observationRef]);
  fallback(forecast, timed, [measured]);
  fallback({ ...forecast, edited: true, ready: false, edits: 1 }, { ...timed, edit: [3, 4] });
});
