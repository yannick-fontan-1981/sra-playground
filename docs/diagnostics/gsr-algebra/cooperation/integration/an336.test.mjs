import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Beliefs, AdaptiveMotion, compareMeaning } from '../../../../../src/gsa/revisable-world.mjs';
import { read } from './an316-io.mjs';
test('A cyclic justification cannot sustain a belief after the two independent proofs go away', () => {
  const g = new Beliefs();
  for (const id of ['a', 'b']) g.define(id, {});
  g.justify('ab', 'a', ['b']);
  g.justify('ba', 'b', ['a']);
  assert.ok(!g.explain('a').valid);
  g.justify('proof1', 'a', [], 'first');
  g.justify('proof2', 'a', [], 'second');
  const old = g.version();
  for (const id of ['proof1', 'proof2']) {
    assert.ok(g.explain('b').valid);
    g.apply({ kind: 'suspend', id });
  }
  assert.ok(!g.explain('b').valid);
  assert.ok(old.explain('b').valid);
  assert.throws(() => g.justify('bad', 'a', ['unknown']));
  assert.throws(() => g.define('a', { new: true }));
});
test('A single discrepancy, duplicate or restart never overrides the parent', () => {
  const g = new AdaptiveMotion([], null, true);
  const r = { fields: {}, start: 0, id: 't', step: [1, 0], actual: [0, 0], key: 'a' };
  for (const key of ['a', 'a', 'b']) {
    const p = g.forecast(r);
    assert.ok(!p.revise);
    g.observe({ ...r, key }, p);
  }
  assert.ok(g.forecast(r).revise);
  assert.ok(!g.forecast({ ...r, start: 9 }).revise);
});
test('Observed equivalence is insufficient for a merge', () => {
  const { a, b, example } = read('AN336.json').refutation;
  assert.deepEqual(compareMeaning(a, b, []), { merge: false, witness: null });
  assert.equal(compareMeaning(a, b, [example]).witness, example.key);
});
