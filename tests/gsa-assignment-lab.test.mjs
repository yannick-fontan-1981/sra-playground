import assert from 'node:assert/strict';
import test from 'node:test';
import { assignments, annotate, discriminate } from '../src/gsa/assignment-lab.mjs';

test('Each occurrence supports a single credit, exact positions take precedence', () => {
  assert.equal(annotate([1, 2, 3, 4], [3, 1, 3, 1]), 0 * 27 + 1 * 9 + 2 * 3);
  assert.equal(annotate([9, 1, 8], [8, 8, 1]), 1 * 9 + 0 * 3 + 1);
  assert.equal(annotate([3, 3, 7], [3, 7, 3]), 2 * 9 + 1 * 3 + 1);
});
test('The same partition rule solves every secret across two permuted supplies with or without replacement', () => {
  for (const colors of [
    [6, 1, 8],
    [11, 4, 13, 7],
  ])
    for (const repeat of [false, true]) {
      const domain = assignments(colors, 3, repeat);
      assert.equal(domain.length, repeat ? colors.length ** 3 : colors.length === 3 ? 6 : 24);
      for (const secret of domain) {
        let options = domain;
        while (options.length > 1) {
          const probe = discriminate(options, domain);
          const response = annotate(secret, probe);
          const next = options.filter((x) => annotate(x, probe) === response);
          assert.ok(next.length < options.length);
          options = next;
        }
        assert.deepEqual(options[0], secret);
      }
    }
});
test('Conflicting evidence never fabricates a remaining candidate', () => {
  const domain = assignments([5, 12, 3], 3);
  const filtered = domain.filter((x) => annotate(x, [12, 3, 5]) === 0);
  assert.equal(discriminate(filtered, domain), undefined);
});
