import assert from 'node:assert/strict';
import test from 'node:test';
import { expectedCoherences, expectationFor, type VisibleRelation } from '../src/sic/expected-coherences.ts';
import patterns from '../src/sic/coherence-patterns.json' with { type: 'json' };
import type { Coherence } from '../src/sic/coherence-library.ts';

const here = 'current';
const blocks = patterns.map((p) => ({
  id: p.id as Coherence,
  facts: p.si.map((line) => ({
    source: here,
    terms: line.split(' ').map((v, i) => (i ? p.id + '/' + v : v)),
  })),
}));
const name = (q: { id: string; evidence: VisibleRelation[] }) =>
  JSON.stringify([q.id, ...q.evidence.map((f) => f.terms)]);
const opened = (facts: VisibleRelation[]) => new Set([...expectedCoherences(here, facts)].map(name));
const all = blocks.flatMap((b) => b.facts);

test('every independent pair keeps both complete sets of bindings under permutation', () => {
  for (const [i, a] of blocks.entries())
    for (const b of blocks.slice(i + 1)) {
      const union = new Set([...opened(a.facts), ...opened(b.facts)]);
      const facts = [...a.facts, ...b.facts];
      assert.deepEqual(opened(facts), union, a.id + b.id);
      assert.deepEqual(opened(facts.reverse()), union, a.id + b.id);
    }
});

test('28 simultaneous questions survive unrelated facts, duplicates, and foreign evidence', () => {
  const union = new Set(blocks.flatMap((b) => [...opened(b.facts)]));
  for (const facts of [
    all,
    all.slice().reverse(),
    [...all, ...all, ...all.map((f) => ({ ...f, source: 'old' }))],
  ]) {
    assert.deepEqual(opened(facts), union);
    for (const { id } of blocks) {
      const selected = expectationFor(
        id,
        here,
        ...facts.filter((f) => f.source === here).map((f) => f.terms),
      );
      assert.ok(selected && selected.id === id && union.has(name(selected)), id);
    }
  }
  for (const b of blocks)
    for (const fact of b.facts) {
      const missing = all.map((f) => (f === fact ? { ...f, source: 'old' } : f));
      const rest = opened(missing);
      const lost = [...expectedCoherences(here, all)].filter((q) => q.evidence.includes(fact));
      assert.ok(lost.some((q) => q.id === b.id));
      assert.deepEqual(
        rest,
        new Set([...expectedCoherences(here, all)].filter((q) => !q.evidence.includes(fact)).map(name)),
      );
    }
});

test('dependency and hierarchical constraint can be addressed despite a weaker match', () => {
  for (const [specific, weaker] of [
    ['C08', 'C01'],
    ['C28', 'C21'],
  ] as const) {
    const facts = blocks.find((b) => b.id === specific)!.facts;
    const rows = facts.map((f) => f.terms);
    assert.deepEqual([...new Set([...expectedCoherences(here, facts)].map((q) => q.id))], [weaker, specific]);
    assert.equal(expectationFor(specific, here, ...rows)?.id, specific);
    assert.equal(expectationFor(weaker, here, ...rows)?.id, weaker);
    const minimal = expectationFor(weaker, here, ...rows)!.evidence.map((f) => f.terms);
    assert.equal(expectationFor(specific, here, ...minimal), undefined);
  }
});
