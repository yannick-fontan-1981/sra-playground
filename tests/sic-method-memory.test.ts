import assert from 'node:assert/strict';
import test from 'node:test';
import { methodMemory, type MethodCase } from '../src/sic/algebra/method-memory.ts';
import { heldMethods } from '../docs/diagnostics/gsr-algebra/cooperation/held-methods.mjs';

const catalogue = {
  target: { game: 'one', family: 'X' },
  copy: { game: 'one', family: 'X' },
  sibling: { game: 'two', family: 'X' },
  outside: { game: 'three', family: 'Y' },
};
const origins = [
  { id: 'a', source: 'copy' },
  { id: 'b', source: 'sibling' },
  { id: 'c', source: 'outside' },
  { id: 'd', parents: ['c'] },
  { id: 'e', parents: ['a', 'd'] },
  { id: 'f', parents: ['e'] },
];
const attempt = { method: 'assign', expanded: 20, length: 5 };
const record = {
  limit: 32,
  role: 'cover',
  facts: { mobile: 'box', arriving: 'box', goal: 'place' },
  attempts: [attempt, { method: 'count', expanded: 32, length: null }],
};
test('a holdout removes aliases and derived evidence before any fitting or indexing', () => {
  for (const exclude of ['game', 'family']) {
    const seen: string[] = [];
    const { cases } = heldMethods(
      { catalogue, target: 'target', origins, exclude },
      ({ id }: { id: string }) => {
        seen.push(id);
        return [{ ...record, proof: id }];
      },
    );
    assert.deepEqual(seen, exclude === 'game' ? ['b', 'c', 'd'] : ['c', 'd']);
    assert.equal(cases.at(-1).group, cases.at(-2).group);
    assert.notEqual(cases.at(-1).receipt, cases.at(-2).receipt);
    assert.equal(JSON.stringify(cases).includes('outside'), false);
  }
});
test('unknown, partial or cyclic provenance blocks extraction', () => {
  for (const extra of [
    { id: 'g', source: 'missing' },
    { id: 'g', parents: ['missing'] },
    { id: 'g', parents: ['g'] },
    { id: 'g' },
    { id: 'a', source: 'outside' },
  ]) {
    let calls = 0;
    assert.throws(() =>
      heldMethods({ catalogue, target: 'target', origins: [...origins, extra] }, () => {
        calls++;
        return [];
      }),
    );
    assert.equal(calls, 0);
  }
});
test('frozen recall keeps failures and checks repeated variables with Logos', () => {
  const sample = { ...record, group: 'G', receipt: '1', facts: { ...record.facts } };
  const recall = methodMemory([
    sample,
    { ...sample, receipt: '2', facts: { ...sample.facts, arriving: 'actor' } },
  ]);
  sample.facts.arriving = 'actor';
  const same = { variable: 'motion' };
  const hits = recall('cover', { mobile: same, arriving: same }, 'count');
  assert.equal(hits.length, 1);
  assert.equal(hits[0]!.receipt, '1');
  assert.equal(hits[0]!.attempts[1]!.length, null);
  assert.deepEqual(recall('cover', { absent: same }), []);
  assert.deepEqual(recall('other', {}), []);
});
test('no double-counted receipt, duplicate method or over-budget attempt', () => {
  const sample: MethodCase = { ...record, group: 'G', receipt: '1' };
  assert.throws(() => methodMemory([sample, sample]));
  assert.throws(() => methodMemory([{ ...sample, limit: 10 }]));
  assert.throws(() => methodMemory([{ ...sample, attempts: [attempt, attempt] }]));
});
