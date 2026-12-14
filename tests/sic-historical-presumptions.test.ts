import test from 'node:test';
import assert from 'node:assert/strict';
import { contrastQuestion, discriminatingTests, interfaceQuestion } from '../src/sic/coherence-probe.ts';
import { gapQuestion } from '../src/sic/series-effect.ts';

test('C13 binds both predictions to an available action in their observation', () => {
  const a = { model: 'a', action: 'try', outcome: 0 },
    b = { model: 'b', action: 'try', outcome: 1 };
  const q = contrastQuestion('ref', 'try', a, b)!;
  assert.equal(q.status, 'possible');
  assert.deepEqual(q.forecasts, [['départage', 'a', 'b', 'try']]);
  assert.equal(contrastQuestion('', 'try', a, b), undefined);
  assert.equal(contrastQuestion('ref', 'else', a, b), undefined);
  assert.equal(contrastQuestion('ref', 'try', a, { ...b, action: 'else' }), undefined);
  assert.equal(contrastQuestion('ref', 'try', a, { ...b, model: 'a' }), undefined);
  assert.equal(contrastQuestion('ref', 'try', a, { ...b, outcome: -0 }), undefined);
  assert.equal(contrastQuestion('ref', 'try', a, { ...b, outcome: NaN }), undefined);
});
test('The common question preserves the previous order including repeated forecasts', () => {
  const items = ['left', 'right'].flatMap((action) =>
    ['a', 'b', 'c'].flatMap((model) => [0, 1].map((outcome) => ({ model, action, outcome }))),
  );
  for (let i = 0; i < items.length; i++)
    for (let j = 0; j < items.length; j++)
      for (let k = 0; k < items.length; k++) {
        const forecasts = [items[i]!, items[j]!, items[k]!];
        const available = ['right', 'left'];
        const direct = available.flatMap((action) =>
          forecasts.flatMap((a, index) =>
            forecasts
              .slice(index + 1)
              .filter(
                (b) =>
                  a.action === action &&
                  b.action === action &&
                  a.model !== b.model &&
                  a.outcome !== b.outcome,
              )
              .map((b) => ({ rule: 'C13', action, predictions: [a, b] })),
          ),
        );
        assert.deepEqual(discriminatingTests(available, forecasts, 'frame'), direct);
      }
});
test('C20 compares distinct oriented appearances through one interface, not identical shapes', () => {
  let cases = 0;
  const controls = [1, 2, 3, 4]
    .flatMap((width) => [1, 2, 3, 4].flatMap((height) => [0, 1, 2].map((ink) => ({ width, height, ink }))))
    .filter((c) => c.width !== c.height);
  for (const a of controls)
    for (const b of controls)
      for (const id of ['first', 'second']) {
        const prior = id !== 'first' && a.ink === b.ink && a.width === b.height && a.height === b.width;
        assert.equal(interfaceQuestion('frame', 'first', a, id, b)?.id === 'C20', prior);
        cases++;
      }
  assert.equal(cases, 2592);
});
test('C02 opens on a visible empty place before checking the learned length or support', () => {
  for (const n of [0, 1, 2, 3, 4])
    for (const empty of [true, false]) {
      const q = gapQuestion('frame', 'row', 'x', n, empty);
      assert.equal(q?.id === 'C02', n >= 2 && empty);
    }
  assert.equal(gapQuestion('frame', 'row', '', 2, true), undefined);
  assert.equal(gapQuestion('', 'row', 'x', 2, true), undefined);
});
