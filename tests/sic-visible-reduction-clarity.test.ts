import assert from 'node:assert/strict';
import test from 'node:test';
import { visibleReductionChoiceRationale, type VisibleReductionChoiceFacts } from '../src/sic/choice-visible-reduction.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';

const current = 'reduction-clarity:epoch:1:revision:3:frame:abcdef01';
const earlier = 'reduction-clarity:epoch:1:revision:2:frame:abcdef02';
const evidence = [current, earlier];
const point = (x: number, y: number): NativePoint => [x, y];
const source = point(19, 20), crossed = point(25, 20), landing = point(31, 20);
function facts(stage: 'select' | 'jump' = 'select'): VisibleReductionChoiceFacts {
  return { stage, pieceInk: 4, occupiedBefore: [source, crossed], selectedBefore: stage === 'select' ? null : source,
    expectedOccupied: stage === 'select' ? [source, crossed] : [landing], expectedSelected: stage === 'select' ? source : null,
    route: [{ source, crossed, landing }] };
}
const at = { observationRef: current, sequence: 2, level: 1, stepIndex: 0 };

test('selection and the ensuing jump retain different immediate checks and the same three endpoints', () => {
  for (const stage of ['select', 'jump'] as const) {
    const choice = visibleReductionChoiceRationale(facts(stage), evidence);
    assert.ok(choice?.expected);
    const captured = captureChoiceRationale(choice, at);
    assert.ok(captured);
    const why = renderSentence(captured.clause), expected = renderSentence(choice.expected);
    assert.match(why, /pixel \(20, 21\).*pixel \(32, 21\).*pixel \(26, 21\)/);
    assert.match(why, /modeled jump may move/);
    assert.equal(resolutionSentence(captured.clause, [], captured), why);
    if (stage === 'select') {
      assert.match(why, /Select the piece.*prepare the next jump/);
      assert.match(expected, /selection outline.*around the piece.*while both pieces stay in place/);
      assert.doesNotMatch(expected, /disappear/);
    } else {
      assert.match(why, /selected piece/);
      assert.match(why, /modeled jump may remove/);
      assert.match(expected, /selected piece.*pixel \(32, 21\)/);
      assert.match(expected, /piece at pixel \(26, 21\) disappears/);
    }
  }
});

test('an absent source, occupied landing, incorrect midpoint, or wrong predicted removal cannot gain a certificate', () => {
  const base = facts();
  for (const invalid of [
    { ...base, occupiedBefore: [source, landing] },
    { ...base, occupiedBefore: [source, crossed, landing] },
    { ...base, route: [{ source, crossed: point(25, 21), landing }] },
    { ...base, selectedBefore: source },
    { ...base, expectedSelected: crossed },
    { ...facts('jump'), expectedOccupied: [crossed] },
    { ...facts('jump'), selectedBefore: null },
    { ...base, route: [{ source: point(Number.NaN, 20), crossed, landing }] },
  ]) assert.equal(visibleReductionChoiceRationale(invalid, evidence), undefined);
  assert.equal(visibleReductionChoiceRationale(base, []), undefined);
  assert.equal(visibleReductionChoiceRationale(base, ['']), undefined);
});

test('a legal first jump does not certify an impossible remaining route', () => {
  const a = point(0, 0), b = point(1, 0), c = point(2, 0), d = point(3, 0), e = point(4, 0);
  const base: VisibleReductionChoiceFacts = { stage: 'select', pieceInk: 8,
    occupiedBefore: [a, b, d], selectedBefore: null, expectedOccupied: [a, b, d], expectedSelected: a,
    route: [{ source: a, crossed: b, landing: c }, { source: c, crossed: d, landing: e }] };
  assert.ok(visibleReductionChoiceRationale(base, evidence));
  assert.equal(visibleReductionChoiceRationale({ ...base,
    route: [base.route[0]!, { source: c, crossed: b, landing: a }] }, evidence), undefined);
});

test('moving, rotating, and recoloring the same public relation preserves the decision while changing its bound locations', () => {
  const transform = ([x, y]: NativePoint): NativePoint => [y + 7, x + 11];
  const base = facts(), moved: VisibleReductionChoiceFacts = { ...base, pieceInk: 9,
    occupiedBefore: base.occupiedBefore.map(transform), expectedOccupied: base.expectedOccupied.map(transform),
    expectedSelected: transform(source), route: base.route.map(jump => ({ source: transform(jump.source),
      crossed: transform(jump.crossed), landing: transform(jump.landing) })) };
  const original = visibleReductionChoiceRationale(base, evidence), changed = visibleReductionChoiceRationale(moved, evidence);
  assert.ok(original && changed);
  assert.equal(changed.criterion, original.criterion);
  assert.notEqual(renderSentence(changed.clause), renderSentence(original.clause));
  assert.match(renderSentence(changed.clause), /pixel \(28, 31\).*pixel \(28, 43\).*pixel \(28, 37\)/);
});

test('proof scope and immutable captured facts prevent a future return from rewriting the decision', () => {
  const mutable = structuredClone(facts());
  const choice = visibleReductionChoiceRationale(mutable, evidence);
  assert.ok(choice);
  const before = renderSentence(choice.clause);
  (mutable.route[0]!.source as [number, number])[0] = 55;
  assert.equal(renderSentence(choice.clause), before);
  assert.deepEqual(choice.facts.route, [{ source, crossed, landing }]);
  for (const badRef of [
    'reduction-clarity:epoch:1:revision:4:frame:abcdef03',
    'foreign-scene:epoch:1:revision:2:frame:abcdef04',
  ]) {
    const foreign = visibleReductionChoiceRationale(facts(), [badRef]);
    assert.ok(foreign);
    assert.equal(captureChoiceRationale(foreign, at), undefined);
  }
});
