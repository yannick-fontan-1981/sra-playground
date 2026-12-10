import assert from 'node:assert/strict';
import test from 'node:test';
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
  assert.match(learned.check, /active mark.*pixel \(13, 9\)/);
  assert.match(learned.check, /projected center at pixel \(12, 7\)/);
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
  assert.match(contact.check, /includes green/);
  assert.match(contact.check, /keeps red/);
  assert.match(contact.check, /earlier contact at pixel \(26, 28\).*unchanged/);
  const approach = render(linkedGroupRouteChoice({ ...base, nextCenter: [9, 11], remaining: 1 }, evidence));
  assert.doesNotMatch(approach.check, /includes green|keeps red/);
  assert.match(approach.why, /1 remaining move/);
  assert.equal(approach.captured.facts.remaining, 1);
});

test('a completed earlier contact is preserved separately from the new target reaction', () => {
  const final = render(linkedGroupRouteChoice({ ...base, nextCenter: base.goal, destination: base.goal,
    pickupQuarters: null }, evidence));
  assert.match(final.check, /color of the marks of the marked destination at pixel \(21, 23\) changes/);
  assert.match(final.check, /earlier contact at pixel \(26, 28\).*unchanged/);
  assert.doesNotMatch(final.check, /includes green/);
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
