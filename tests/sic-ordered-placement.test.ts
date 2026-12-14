import assert from 'node:assert/strict';
import test from 'node:test';
import { predictPlacement, reviewPlacement } from '../src/sic/ordered-placement.ts';

const source = { before: 'a', action: 'click', column: 1, value: 7 };

test('a shared outcome is not a separation and a missing column is not a refutation', () => {
  for (const column of [0, 1, 3]) {
    const s = { ...source, column },
      cells = [8, 0, 0];
    const plan = predictPlacement(s, cells, 0)!;
    assert.equal(plan.contrast, undefined);
    assert.equal(plan.choices.length, column === 1 ? 2 : 1);
    assert.equal(reviewPlacement(plan, s, 'b', cells, [8, 7, 0]).proof, undefined);
  }
  assert.equal(predictPlacement(source, [0, 8, 0], 0), undefined);
  assert.equal(predictPlacement(source, [1, 2, 3], 0), undefined);
});

test('all vacant columns, no premature choice and no reuse of the rejected rival', () => {
  for (let length = 3; length <= 10; length++)
    for (let index = 0; index < length; index++)
      for (let column = index + 1; column < length; column++) {
        const s = { ...source, column },
          cells = Array.from({ length }, (_, i) => (i < index ? 5 : 0));
        const plan = predictPlacement(s, cells, 0)!;
        assert.equal(plan.contrast?.pivot, index);
        for (const law of ['column', 'sequence'] as const) {
          const observed = cells.slice();
          observed[law === 'column' ? column : index] = 7;
          const { proof } = reviewPlacement(plan, s, 'b', cells, observed);
          assert.equal(proof?.law, law);
          assert.deepEqual(
            predictPlacement({ ...s, before: 'c' }, cells, 0, proof)?.choices.map((c) => c.law),
            [law],
          );
        }
      }
});

test('stale linkage, incomplete evidence and unrelated changes cannot settle a rivalry', () => {
  const initial = [0, 0, 0],
    outcome = [7, 0, 0],
    plan = predictPlacement(source, initial, 0)!;
  for (const invalid of [{ column: 0 }, { value: 8 }, { action: 'other' }, { before: 'different' }]) {
    assert.equal(
      reviewPlacement(plan, { ...source, ...invalid }, 'b', initial, outcome).verdicts.sequence,
      'suspended',
    );
  }
  for (const actual of [null, [7, 0], [7, 0, NaN]])
    assert.equal(reviewPlacement(plan, source, 'b', initial, actual).verdicts.column, 'suspended');
  assert.equal(reviewPlacement(plan, source, 'a', initial, outcome).proof, undefined);
  assert.equal(reviewPlacement(plan, source, 'b', [0, 0, 9], outcome).proof, undefined);
  const noisy = reviewPlacement(plan, source, 'b', initial, [7, 0, 9]);
  assert.deepEqual(noisy.verdicts, { sequence: 'contradicted', column: 'contradicted' });
  assert.equal(noisy.proof, undefined);
});
