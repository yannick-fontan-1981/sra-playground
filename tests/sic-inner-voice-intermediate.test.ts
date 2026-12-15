import test from 'node:test';
import assert from 'node:assert/strict';
import { forecastCorrection } from '../src/sic/inner-voice-correction.ts';
import { comparePreservation, intermediateAccess, observedUse } from '../src/sic/inner-voice-intermediate.ts';
import { placementCorrection, stackCorrection } from '../src/sic/correction-readers.ts';
import { composeVacancyMoves } from '../src/sic/vacancy-composition.ts';

type Cell = [number, number];
function compare(count: number, mirror: boolean, otherGoal = false) {
  const col = (x: number) => (mirror ? 10 - x : x);
  const row = (n: number): Cell => [3, col(n)];
  const top = (n: number): Cell => [2, col(n)];
  const bodies = Array.from({ length: count + 1 }, (_, i) => row(i));
  const slots = bodies.slice(1).concat([otherGoal ? top(0) : row(count + 1)]);
  const cells = Array.from({ length: count + 2 }, (_, i) => [top(i), row(i)]).flat();
  const motors = mirror ? { back: { delta: [0, -1] as Cell } } : { forth: { delta: [0, 1] as Cell } };
  const controls = { ...motors, north: { delta: [-1, 0] as Cell }, south: { delta: [1, 0] as Cell } };
  const plan = (keep: boolean) => {
    const allow = (c: Cell) => !keep || !bodies.slice(1).some((x) => String(x) === String(c));
    const steps = composeVacancyMoves(
      cells.filter(allow),
      bodies.filter(allow),
      slots.filter(allow),
      controls,
    )!;
    return placementCorrection(
      'frame',
      'reference',
      bodies,
      slots,
      steps.flatMap((m) => [
        ...(m.select ? [{ cell: m.from, expected: null }] : []),
        { cell: m.from, expected: m.to },
      ]),
      20,
    )!;
  };
  return { original: plan(false), alternative: plan(true) };
}
for (const mirrored of [false, true]) {
  test(
    'the same surface admits preserving routes that are longer, equal or shorter. mirror=' + mirrored,
    () => {
      for (const count of [1, 2, 3]) {
        const { original, alternative } = compare(count, mirrored);
        const choice = comparePreservation(original, alternative)!;
        assert.deepEqual([choice.original, choice.alternative], [2 * (count + 1), count + 4]);
        assert.equal(choice.preferAlternative, count >= 2);
        assert.equal(comparePreservation(original, { ...alternative, source: 'other' }), undefined);
        assert.equal(comparePreservation(original, { ...alternative, goal: 'other' }), undefined);
        assert.equal(
          comparePreservation(original, { ...alternative, changes: alternative.changes.slice(0, -1) }),
          undefined,
        );
        assert.equal(comparePreservation(original, null), undefined);
        const altered = compare(count, mirrored, true);
        assert.deepEqual(forecastCorrection(altered.original)?.gaps, []);
        assert.equal(comparePreservation(altered.original, altered.alternative), undefined);
      }
    },
  );
}

const step = (extent: number, source_support_index: number, destination_support_index: number) => ({
  extent,
  source_support_index,
  destination_support_index,
});
test('two obstructions can jointly open one arrival. Only a measured entry counts', () => {
  const path = [step(2, 1, 2), step(5, 1, 3), step(9, 0, 1), step(5, 3, 1), step(2, 2, 1)];
  const first = stackCorrection('a', [[9], [5, 2], [], []], 1, path, 10)!;
  const conflicts = new Map(first.required.map((k, i) => [k, first.required.slice(i)]));
  const a = intermediateAccess(first, forecastCorrection(first)!, conflicts, [], 2)!;
  assert.equal(a.offers[0]?.target, '9');
  const earlier = { role: '2', created: 'b', access: a.offers[0] };
  const middle = stackCorrection('b', [[9], [5], [2], []], 1, path.slice(1), 8)!;
  const b = intermediateAccess(middle, forecastCorrection(middle)!, conflicts, [earlier], 2)!;
  assert.equal(b.offers[0]?.target, '9');
  assert.equal(b.trials.length, 0);
  const open = [earlier, { role: '5', created: 'c', access: b.offers[0] }];
  const use = stackCorrection('c', [[9], [], [2], [5]], 1, path.slice(2), 6, true)!;
  const ready = intermediateAccess(use, undefined, conflicts, open, 2)!;
  assert.deepEqual(ready.trials, [{ target: '9', at: 2, openedBy: ['b', 'c'] }]);
  assert.equal(intermediateAccess(use, undefined, new Map(), open, 2), null);
  assert.equal(
    intermediateAccess({ ...use, occupants: middle.occupants }, undefined, conflicts, open, 2),
    null,
  );
  assert.deepEqual(observedUse(ready, 1, { prior: [], present: ['9'] }, open), []);
  assert.deepEqual(observedUse(ready, 2, null, open), []);
  assert.deepEqual(observedUse(ready, 2, { prior: [], present: ['8'] }, open), []);
  assert.deepEqual(observedUse(ready, 2, { prior: [], present: ['9'] }, open.slice(0, 1)), []);
  assert.deepEqual(observedUse(ready, 2, { prior: [], present: ['9'] }, open), ready.trials);
});
