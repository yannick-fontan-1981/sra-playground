import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { geometricComponents, measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import type { NativePoint, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { createSicVerifyLinkedMotion, measureLinkedMarkerLayout, readLinkedMarkerScene } from '../src/sic/linked-midpoint.ts';
import { createSicLinkedGroupRoute } from '../src/sic/linked-group-route.ts';
import { cropObservedAnimation } from '../src/sic/completion-evidence.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { linkedMarkerChoice, linkedGroupRouteChoice, type LinkedGroupFacts } from '../src/sic/choice-linked-marker-rationale.ts';

const current = 'linked-review:epoch:2:revision:9:frame:abcdef09';
const earlier = 'linked-review:epoch:2:revision:8:frame:abcdef08';
const evidence = [current, earlier];
const capturedAt = { observationRef: current, sequence: 8, level: 2, stepIndex: 0 };
const palette = ['#000000', '#FF0000', '#00FF00'];
const base: LinkedGroupFacts = {
  selecting: false, color: 0, patterned: true, anchor: [3, 5], move: [7, 9],
  center: [8, 10], nextCenter: [10, 12], goal: [20, 22], destination: [10, 12],
  anchors: [[3, 5], [13, 15]], remaining: 0, otherGroups: 1,
  earlierContacts: [[25, 27]], confirmedAt: earlier,
  pickupQuarters: [2, 0, 2, 0], beforeQuarters: [0, 1, 0, 1], lastRejected: null,
};
const render = (value: ReturnType<typeof linkedGroupRouteChoice>) => {
  const captured = captureChoiceRationale(value, capturedAt);
  assert.ok(captured, 'choice must use the published grammar and only prior evidence');
  assert.ok(isReasoningClause(captured.clause, 0, ref => evidence.includes(ref)));
  assert.ok(captured.expected);
  return { captured, why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
};

test('an initial marker experiment remains a question until a measured return exists', () => {
  const facts = { intent: 'measure' as const, actor: [6, 4] as const, active: [2, 4] as const,
    passive: [10, 4] as const, target: [12, 8] as const, prediction: [11, 6] as const,
    goal: [11, 6] as const, coupling: null };
  const first = render(linkedMarkerChoice(facts, evidence));
  assert.match(first.why, /Check whether.*affects/);
  assert.doesNotMatch(first.why, /earlier return confirmed/);
  const learned = render(linkedMarkerChoice({ ...facts, intent: 'align', coupling: earlier }, evidence));
  assert.match(learned.why, /earlier return confirmed/);
  assert.match(learned.check, /active marker.*pixel \(13, 9\)/);
  assert.match(learned.check, /projected midpoint at pixel \(12, 7\)/);
  assert.equal(learned.captured.facts.rule, 'floor_mean_of_two_marker_positions');
  assert.deepEqual(learned.captured.facts.grammarDependency, ['midpoint']);
});

test('selection is stated before its next movement and its Check never promises that movement now', () => {
  const selected = render(linkedGroupRouteChoice({ ...base, selecting: true }, evidence));
  assert.match(selected.why, /^Select the mark at pixel \(4, 6\)/);
  assert.match(selected.why, /during this selection/);
  assert.match(selected.why, /would be at pixel \(11, 13\)/);
  assert.match(selected.check, /becomes active/);
  assert.match(selected.check, /pieces stay in place/);
  assert.doesNotMatch(selected.check, /projected center|includes|pixel \(8, 10\)/);
});

test('a source contact checks supplied and retained colors, while an approach does not claim acquisition', () => {
  const contact = render(linkedGroupRouteChoice(base, evidence));
  assert.match(contact.check, /upper left quarter and the lower left quarter become green/);
  assert.match(contact.check, /upper right quarter and the lower right quarter remain red/);
  assert.match(contact.check, /earlier contact at pixel \(26, 28\).*unchanged/);
  const approach = render(linkedGroupRouteChoice({ ...base, nextCenter: [9, 11], remaining: 1 }, evidence));
  assert.doesNotMatch(approach.check, /green|red quarter|remain red/);
  assert.match(approach.why, /1 remaining move/);
  assert.equal(approach.captured.facts.remaining, 1);
});

test('a completed earlier contact is preserved separately from the new target reaction', () => {
  const final = render(linkedGroupRouteChoice({ ...base, nextCenter: base.goal, destination: base.goal,
    pickupQuarters: null }, evidence));
  assert.match(final.check, /color of the marks of the marked destination at pixel \(21, 23\) changes/);
  assert.match(final.check, /earlier contact at pixel \(26, 28\).*unchanged/);
  assert.doesNotMatch(final.check, /upper left quarter and the lower left quarter become green/);
});

test('a refusal links the new choice to the excluded placement without turning it into a successful measurement', () => {
  const lastRejected = { observationRef: earlier, anchor: [3, 5] as const, destination: [18, 14] as const,
    prediction: [15, 12] as const, mismatch: 'piece_colors' };
  const revised = render(linkedGroupRouteChoice({ ...base, confirmedAt: null, selecting: true, lastRejected }, evidence));
  assert.match(revised.why, /earlier return did not confirm.*pixel \(16, 13\)/);
  assert.match(revised.why, /new route excludes.*pixel \(19, 15\)/);
  assert.match(revised.why, /requires.*new test/);
  assert.equal((revised.captured.facts.lastRejected as typeof lastRejected).mismatch, 'piece_colors');
  const future = 'linked-review:epoch:2:revision:10:frame:abcdef10';
  const invalid = linkedGroupRouteChoice({ ...base, lastRejected: { ...lastRejected, observationRef: future } }, [...evidence, future]);
  assert.equal(captureChoiceRationale(invalid, capturedAt), undefined);
});

test('choice facts and Check are immutable when later planning changes its coordinates', () => {
  const facts = structuredClone(base);
  const choice = linkedGroupRouteChoice(facts, evidence);
  const original = render(choice);
  (facts.move as [number, number])[0] += 9;
  (facts.nextCenter as [number, number])[1] += 9;
  assert.equal(render(choice).check, original.check);
  assert.deepEqual(choice.facts.move, [7, 9]);
  assert.deepEqual(choice.facts.grammarDependency, ['average']);
});

type LinkedProofCase = { sequence: number; facts: { intent: 'measure' | 'select'; target: NativePoint; prediction: NativePoint; coupling: string | null };
  first: NativeRows; second: NativeRows; frames: readonly NativeRows[] };
const proofCases = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-linked-proof-5c4e6597.json.gz', import.meta.url))).toString('utf8')) as {
  sourceSha: string; cases: LinkedProofCase[] };
const initialLinkedFrame = proofCases.cases.find(sample => sample.sequence === 1)!.first;
// The native owner learns its layout at L1 entry and reuses it after moving a marker.
// A moved scene need not satisfy the initial midpoint-layout recognition heuristic.
const learnedLinkedLayout = measureLinkedMarkerLayout(geometricComponents(initialLinkedFrame), initialLinkedFrame);
assert.ok(learnedLinkedLayout);
for (const sample of proofCases.cases) test(`native R11L A${sample.sequence}: proof includes both marker sites and the actual linked-piece landing`, async () => {
  const layout = learnedLinkedLayout;
  const scene = readLinkedMarkerScene(geometricComponents(sample.first), layout);
  assert.ok(scene);
  const observe = (frame_rows: NativeRows, revision: number) => measureNativeObservation({ frame_rows,
    frame_hash: String(revision), level: 1, levels_completed: 0, available_action_refs: ['ACTION6'], state: 'NOT_FINISHED' }, revision);
  const before = await observe(sample.first, sample.sequence), after = await observe(sample.second, sample.sequence + 1);
  const family = createSicVerifyLinkedMotion();
  const action = { action_ref: 'ACTION6', data: { x: sample.facts.target[0], y: sample.facts.target[1] } };
  const proposal = { status: 'proposed' as const, kind: family.id, actions: [action], scene,
    intent: sample.facts.intent, target: sample.facts.target, prediction: sample.facts.prediction, needId: 'proof-regression',
    local: { epoch: before.level_epoch, layout, coupling: sample.facts.coupling, switches: [], tried: [], count: 0 } };
  const result = await family.record(before, after, action, sample.first, sample.second, proposal, 0, sample.frames);
  const witness = result.resolutionAnimation;
  assert.ok(witness);
  const [left, top, right, bottom] = witness.bounds;
  for (const [x, y] of [scene.actor.point, scene.active.point, scene.passive.point, sample.facts.prediction, sample.facts.target])
    assert.ok(left <= x && x <= right && top <= y && y <= bottom, `missing tracked point ${x},${y}`);
  const proof = cropObservedAnimation(witness, sample.first, sample.frames, sample.second);
  assert.ok(proof);
  assert.ok(proof.after.length > 5 && proof.after[0]!.length > 5, 'a fixed 5×5 old-body crop is insufficient');
  assert.ok(witness.focus?.some(region => region.label === 'Linked piece after this click'));
  if (sample.facts.intent === 'select') assert.equal(witness.frameIndex, null, 'selection with no animation uses its acquired settled board');
});

test('a successful linked-group pickup proof retains source, old piece, new piece and markers', async () => {
  const mask = Array.from({ length: 25 }, (_, i): NativePoint => [i % 5, Math.floor(i / 5)])
    .filter(([x, y]) => !((x === 0 || x === 4) && (y === 0 || y === 4)));
  const outline = mask.filter(([x, y]) => x === 0 || x === 4 || y === 0 || y === 4);
  const anchors = [[13, 15], [17, 6]] as const, point = [5, 11] as const, pickupCenter = [9, 13] as const;
  const render = (phase: 'before' | 'preserved' | 'overwritten') => {
    const rows = Array.from({ length: 32 }, () => Array<number>(32).fill(5));
    const paint = ([x, y]: NativePoint, shape: readonly NativePoint[], left: number, right = left) => {
      for (const [dx, dy] of shape) rows[y + dy - 2]![x + dx - 2] = dx < 2 ? left : right;
    };
    if (phase === 'before') {
      paint([15, 10], mask, 0, 6);
      paint(pickupCenter, mask, 2, 0);
    }
    paint(anchors[0], outline, 3);
    paint(phase === 'before' ? anchors[1] : point, outline, 9);
    if (phase !== 'before') paint(pickupCenter, mask, 2, phase === 'preserved' ? 6 : 0);
    return rows;
  };
  const observe = (frame_rows: number[][], revision: number) => measureNativeObservation({ frame_rows,
    frame_hash: String(revision), level: 1, levels_completed: 0, available_action_refs: ['ACTION6'], state: 'NOT_FINISHED' }, revision);
  const first = render('before'), before = await observe(first, 1), family = createSicLinkedGroupRoute();
  const pickup = { point: pickupCenter, box: [7, 11, 11, 15] as const, quarters: [2, 0, 2, 0] };
  const group = { color: 0, goal: [25, 24] as const, target: [23, 22, 27, 26] as const, marks: [[22, 21]] as const,
    bodyMask: mask, bodyPattern: mask.map(([x, y]) => [x, y, x < 2 ? 0 : 6] as const),
    pickups: [pickup], anchors, confirmedAt: null, contactAt: null, contactColor: null };
  const action = { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } };
  const proposal = { status: 'proposed', kind: family.id, actions: [action], index: 0, move: { index: 1, point },
    selecting: false, prediction: pickupCenter, needId: 'test',
    local: { epoch: before.level_epoch, scene: { side: 5, mask: outline, activeColor: 9, band: 0, selectorColors: [3, 9], barriers: [] },
      groups: [group], focus: 0, route: [], denied: [], stopped: false } } as const;
  for (const phase of ['overwritten', 'preserved'] as const) {
    const second = render(phase), after = await observe(second, 2);
    const outcome = await family.after!(proposal, 0, before, after, first, second, []);
    assert.equal(outcome.matched, phase === 'preserved');
  }
  const unrelated = structuredClone(first);
  unrelated[12]![8] = 3;
  const second = render('preserved'), after = await observe(second, 2);
  assert.equal((await family.after!(proposal, 0, before, after, unrelated, second, [])).matched, false);
  const recorded = await family.record(before, after, action, first, second, proposal, 0, [second]);
  const witness = recorded.resolutionAnimation;
  assert.ok(witness, 'successful movement must provide its own comparison instead of an old-body sprite crop');
  const proof = cropObservedAnimation(witness, first, [second], second);
  assert.ok(proof);
  assert.ok(witness.focus?.some(region => region.label === 'Source of required colors'));
  assert.ok(witness.focus?.some(region => region.label === 'Linked piece after this click'));
  const [left, top, right, bottom] = witness.bounds;
  for (const [x, y] of [[15, 10], pickupCenter, anchors[0], anchors[1], point])
    assert.ok(left <= x && x <= right && top <= y && y <= bottom);
  assert.ok(right - left > 4 && bottom - top > 4);
});

test('only a consistent projection names the contributing points and rounds a fractional mean down', () => {
  const moved = render(linkedGroupRouteChoice({ ...base, move: [8,9], confirmedAt: null }, evidence));
  assert.match(moved.why, /midpoint of pixel \(9, 10\) and pixel \(14, 16\) would be at pixel \(11, 13\)/);
  assert.match(moved.why, /rounds down each coordinate/);
  const four = render(linkedGroupRouteChoice({ ...base, anchors: [[3,5],[13,15],[1,1],[15,19]],
    nextCenter: [9,11], remaining: 1 }, evidence));
  assert.match(four.why, /average position of all 4 markers/);
  assert.doesNotMatch(four.why, /midpoint|rounds down|should become/);
  const inconsistent = render(linkedGroupRouteChoice({ ...base, nextCenter: [8, 9] }, evidence));
  assert.doesNotMatch(inconsistent.why, /midpoint|average position|rounds down/);
});

test('the measured pickup and its forecast distinguish painted and retained quarters', () => {
  const { check } = render(linkedGroupRouteChoice(base, evidence));
  assert.equal((check.match(/Check whether/g) ?? []).length, 4);
  const mixed = render(linkedGroupRouteChoice({ ...base, beforeQuarters: [0, 2, 2, 1] }, evidence)).check;
  assert.match(mixed, /upper left quarter becomes green/);
  assert.match(mixed, /upper right quarter and the lower left quarter remain green/);
  assert.match(mixed, /lower right quarter remains red/);
});
