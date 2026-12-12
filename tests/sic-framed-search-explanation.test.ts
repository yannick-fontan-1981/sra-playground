import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeBox, NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { composeFramedSearchReturn, framedSearchExplanation, measureFramedSearchReturn, readFramedSearchReturn } from '../src/sic/framed-search-explanation.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-framed-search-choice-f.json.gz', import.meta.url))).toString());
const sample = (sequence: number) => fixture.samples.find((s: any) => s.sequence === sequence);
const image: NativeBox = sample(2).facts.image, reference: NativeBox = sample(2).facts.reference;
const before = { observation_ref: sample(2).decisionRef, level_epoch: 1, levels_completed: 0, state: 'NOT_FINISHED' } as NativeObservation;
const after = { ...before, observation_ref: before.observation_ref.replace('revision:2', 'revision:3') };
function board(matches: readonly [number, number][] = []) {
  const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(0));
  for (const [l, t, r, b] of [image, reference]) for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    rows[y]![x] = x === l || x === r || y === t || y === b ? 1 : 6;
  }
  for (const [l, t] of [[reference[0] + 1, reference[1] + 1] as [number, number], ...matches]) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) rows[t + y]![l + x] = 7 + (x + y) % 3;
  }
  return rows;
}
const probe = (first = board(), second = board([[29, 20]])) => ({ before, after, first, second, image, reference,
  selected: null, command: { action_ref: 'ACTION3', data: {} } });
const text = (result: NonNullable<ReturnType<typeof measureFramedSearchReturn>>) => {
  const clause = composeFramedSearchReturn(result); assert.ok(isReasoningClause(clause)); return renderSentence(clause);
};

test('F choices 2 and 31 retain dimensions, actual search counts and separate acceptance checks', () => {
  for (const sequence of [2, 31]) {
    const s = sample(sequence), facts = structuredClone(s.facts), choice = framedSearchExplanation(
      sequence === 31 ? { ...facts, point: [11,9] } : facts, s.locations.knownCitedEvidence)!;
    assert.deepEqual(facts, s.facts);
    assert.ok(captureChoiceRationale(choice, { observationRef: s.decisionRef, sequence: sequence - 1, level: s.level, stepIndex: 0 }));
    const why = renderSentence(choice.clause), check = renderSentence(choice.expected!);
    assert.match(why, /1749 windows match|1749 windows matches/);
    assert.match(why, /8 horizontal pixels and 8 vertical pixels/);
    if (sequence === 2) {
      assert.match(why, /Left changed the larger view while the reference sample remained unchanged/);
      assert.match(check, /whether the larger view changes while the reference sample remains unchanged/);
    } else {
      assert.match(why, /upper left corner.*\(8, 6\).*click at pixel \(12, 10\)/i);
      assert.doesNotMatch(why, /4 searched views/, 'The historical choice omitted one citation');
      assert.match(check, /level counter advances after the click at pixel \(12, 10\)/);
    }
  }
});

test('a new unique match connects the changed view to the next selection', () => {
  const args = probe(), result = measureFramedSearchReturn(args);
  assert.ok(result);
  assert.equal(result.examined, 1749);
  assert.deepEqual(result.matches, [[29, 20, 36, 27]]);
  assert.deepEqual(result.uniqueRows, result.sampleRows);
  assert.ok(readFramedSearchReturn(result, before.observation_ref, after.observation_ref));
  assert.match(text(result), /1 of 1749 windows matches the reference sample/);
  assert.match(text(result), /unique match begins at pixel \(30, 21\)/);
  assert.equal(result.accepted, false, 'Pixel equality alone does not establish game acceptance');
});

test('zero, multiple, unchanged and altered-reference returns remain distinct', () => {
  const zero = board(); zero[10]![10] = 11;
  const none = measureFramedSearchReturn(probe(board(), zero))!;
  assert.equal(none.examined, 1749); assert.deepEqual(none.matches, []);
  assert.doesNotMatch(text(none), /unique match|can test the selection/);
  const two = measureFramedSearchReturn(probe(board(), board([[29, 20], [7, 5]])))!;
  assert.equal(two.matches.length, 2);
  assert.match(text(two), /position of the match remains unconfirmed/);
  assert.doesNotMatch(text(two), /can test the selection/);
  const unchanged = measureFramedSearchReturn(probe(board(), board()))!;
  assert.equal(unchanged.examined, null); assert.equal(unchanged.changed, false);
  const changedSample = board([[29, 20]]); changedSample[54]![54] = 15;
  const invalidReference = measureFramedSearchReturn(probe(board(), changedSample))!;
  assert.equal(invalidReference.preserved, false); assert.equal(invalidReference.examined, null);
  assert.match(text(invalidReference), /reference sample changed/);
  assert.doesNotMatch(text(invalidReference), /unique match/);
});

test('a revisited view is identified without calling it a new successful search', () => {
  const result = measureFramedSearchReturn({ ...probe(), revisited: true })!;
  assert.match(text(result), /returned view is the searched view/);
});

test('official acceptance requires the unique pre-click pixel match and the actual selected location', () => {
  const f = sample(31).facts, first = board([[7, 5]]), beforeLast = { ...before, level_epoch: 6, levels_completed: 5 };
  const args = { before: beforeLast, after: { ...after, level_epoch: 7, levels_completed: 6 }, first, second: [],
    image, reference, selected: f.window, command: { action_ref: 'ACTION6', data: { x: 11, y: 9 } } };
  const accepted = measureFramedSearchReturn(args)!;
  assert.ok(readFramedSearchReturn(accepted, beforeLast.observation_ref, args.after.observation_ref));
  assert.match(text(accepted), /upper left corner at pixel \(8, 6\) matched the reference sample.*before the click at pixel \(12, 10\)/);
  assert.match(text(accepted), /number of completed levels increased from 5 to 6/);
  assert.equal(measureFramedSearchReturn({ ...args, first: [] }), undefined);
  assert.equal(measureFramedSearchReturn({ ...args, command: { action_ref: 'ACTION6', data: { x: 30, y: 20 } } }), undefined);
  assert.equal(measureFramedSearchReturn({ ...args, first: board([[7, 5], [29, 20]]) }), undefined);
  const notAccepted = measureFramedSearchReturn({ ...args, after: { ...args.after, levels_completed: 5 } })!;
  assert.equal(notAccepted.accepted, false); assert.match(text(notAccepted), /level counter did not advance/);
});

test('missing rasters and malformed equality certificates cannot create a matching window', () => {
  for (const rows of [[], [[]], [[1]], [null]]) assert.equal(measureFramedSearchReturn({ ...probe(), second: rows as any }), undefined);
  const result = measureFramedSearchReturn(probe())!;
  const read = (value: unknown) => readFramedSearchReturn(value, before.observation_ref, after.observation_ref);
  assert.equal(read({ ...result, matches: [null] }), undefined);
  assert.equal(read({ ...result, examined: 1 }), undefined);
  assert.equal(read({ ...result, afterRef: 'different' }), undefined);
  const unequal = structuredClone(result.uniqueRows)! as number[][]; unequal[0]![0] = 15;
  assert.equal(read({ ...result, uniqueRows: unequal }), undefined);
  assert.equal(read({ ...result, accepted: true }), undefined);
});

test('only an untried tie uses test order to choose the next view', () => {
  const s = sample(2);
  const reason = (repeat: boolean, options: string[]) => renderSentence(framedSearchExplanation({
    ...s.facts, repeat, options, command: 'ACTION4', window: null,
  }, s.locations.knownCitedEvidence)!.clause);
  assert.match(reason(false, ['ACTION4', 'ACTION2']), /2 untried directions have equal priority, so the test order ranks Right first/);
  for (const options of [['ACTION4'], ['ACTION4', 'ACTION4'], ['ACTION4', 'ACTION6']]) {
    assert.doesNotMatch(reason(false, options), /equal priority/);
  }
  assert.doesNotMatch(reason(true, ['ACTION4', 'ACTION2']), /equal priority/);
});
