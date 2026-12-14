import test from 'node:test';
import assert from 'node:assert/strict';
import { predictionContrast } from '../src/sic/coherence-probe.ts';

test('C13 needs two compatible models, complete readings and one currently available command', () => {
  const ask = (models: number[], rows: number[][], available = ['apply']) =>
    predictionContrast(available, 'apply', models, rows);
  assert.equal(ask([1, 2], [[0], [1]], ['different']), undefined);
  assert.equal(ask([1, 1], [[0], [1]]), undefined);
  assert.equal(ask([1, 2], [[1], [1]]), undefined);
  assert.equal(ask([1], [[1]]), undefined);
  assert.equal(ask([1, 2], [[0, 0], [1]]), undefined);
  assert.equal(ask([1, 2, 3], [[0], [1]]), undefined);
  assert.equal(ask([1, 2, 3], [[0], [1], [NaN]]), undefined);
  assert.equal(ask([1, 2], [[0], new Array(1)]), undefined);
  assert.equal(ask([1, ...new Array(1)], [[0], [1]]), undefined);
  assert.equal(ask([1, NaN], [[0], [1]]), undefined);
  assert.equal(ask([1, 2], [[], []]), undefined);
  assert.deepEqual(
    ask(
      [7, 0, 2],
      [
        [2, 7, 0],
        [2, 7, 5],
        [2, 1, 5],
      ],
    ),
    { rule: 'C13', action: 'apply', pivot: 1, models: [7, 2], outcomes: [7, 1] },
  );
});

test('every binary membership split through twelve members agrees with set intersection', () => {
  for (let n = 1; n <= 12; n++) {
    const domain = Array.from({ length: n }, (_, i) => 2 * i + 1);
    for (let bits = 0; bits < 2 ** n; bits++) {
      const responses = domain.map((_, i) => [(bits >> i) & 1]);
      const q = predictionContrast(['here'], 'here', domain, responses);
      assert.equal(!!q, bits !== 0 && bits !== 2 ** n - 1);
      if (q) {
        assert.notEqual(q.outcomes[0], q.outcomes[1]);
        assert.deepEqual(
          q.models.map((i) => responses[domain.indexOf(i)]![0]),
          q.outcomes,
        );
      }
    }
  }
});

test('permuting models and recoding outcomes preserve the first differing observable', () => {
  for (let n = 0; n < 81; n++)
    for (let m = 0; m < 81; m++) {
      const row = (code: number) => [1, 3, 9, 27].map((p) => Math.floor(code / p) % 3);
      const a = row(n),
        b = row(m),
        axis = a.findIndex((v, j) => v !== b[j]);
      const u = predictionContrast(['control'], 'control', [1, 0], [a, b]);
      const v = predictionContrast(
        ['control'],
        'control',
        [0, 1],
        [b.map((i) => 8 - i), a.map((i) => 8 - i)],
      );
      assert.equal(u?.pivot ?? -1, axis);
      assert.equal(v?.pivot ?? -1, axis);
    }
});
