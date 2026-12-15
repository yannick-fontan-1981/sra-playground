import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import rules from '../src/sic/coherence-patterns.json' with { type: 'json' };
import { expectedCoherences, expectationFor } from '../src/sic/expected-coherences.ts';
import {
  measuredAxes,
  mirrorQuestions,
  correctionModels,
  retainedProgress,
  preservationQuestion,
} from '../src/sic/repair-coherences.ts';
import { symmetryEvidence } from '../src/logos-engine/v6-field-constraints.ts';

test('all operational conditions and predictions match the scientific catalogue', () => {
  const canonical = JSON.parse(
    readFileSync(
      new URL('../docs/diagnostics/sic-raisonnement-symbolique/rs04/catalogue.json', import.meta.url),
      'utf8',
    ),
  );
  assert.equal(rules.length, 28);
  assert.deepEqual(
    rules,
    canonical.map(({ id, si, distinct, essai, attente, alternatives }: any) => ({
      id,
      si,
      distinct,
      essai,
      attente,
      ...(alternatives ? { alternatives } : {}),
    })),
  );
});
for (const r of rules)
  test(r.id + ' opens from relations alone and requires each linked premise', () => {
    const bind = (s: string) => s.split(' ').map((v, i) => (i ? 'item-' + v : v));
    const read = (fs: { source: string; terms: string[] }[]) =>
      [...expectedCoherences('here', fs)].filter((h) => h.id === r.id);
    const facts = r.si.map((s) => ({ source: 'here', terms: bind(s) }));
    const h = read([...facts].reverse()).find(v => v.evidence.every((f,i)=>f===facts[i]));
    assert.ok(h);
    assert.equal(h.status, 'possible');
    assert.deepEqual(h.forecasts, [r.attente, ...(r.alternatives ?? [])].map(bind));
    assert.deepEqual(h.probe, bind(r.essai));
    assert.equal(h.evidence.length, facts.length);
    for (let i = 0; i < facts.length; i++) {
      assert.deepEqual(read(facts.filter((_, k) => k !== i)), []);
      assert.deepEqual(read(facts.map((v, k) => (k === i ? { ...v, source: 'old' } : v))), []);
    }
    for (const [a, b] of r.distinct)
      assert.deepEqual(
        read(facts.map((f) => ({ ...f, terms: f.terms.map((t) => (t === 'item-' + b ? 'item-' + a : t)) }))),
        [],
      );
  });

test('an axis opens a question even when its required reflection later fails', () => {
  const field = {
    xs: [2, 4, 6],
    ys: [1, 3, 5],
    size: [1, 1] as [number, number],
    values: new Map<string, number>(),
  };
  for (const x of field.xs) for (const y of field.ys) field.values.set([x, y].join(','), x + y);
  assert.equal(symmetryEvidence(field, 'horizontal'), null);
  const questions = mirrorQuestions('a', field, ['horizontal', 'vertical', 'half_turn']);
  assert.equal(questions.length, 2);
  assert.equal(questions[0]!.question.forecasts[0]![0], 'correspondantRéfléchi');
  assert.deepEqual(measuredAxes([1, 2, 5], field.ys, ['horizontal']), []);
  assert.equal(mirrorQuestions('a', { ...field, values: new Map([['4,3', 9]]) }, ['horizontal']).length, 0);
});

test('minimality concerns one goal and an intact source, and can change the selected models', () => {
  const a = { matched: 4, changes: 2, pooled: false, rigid: false, axes: [], preserve: true };
  const b = { ...a, axes: ['horizontal'], matched: 6, changes: 1 };
  assert.deepEqual(correctionModels([a, b]), [b]);
  assert.deepEqual(correctionModels([a, b], 'C03'), [a]);
  assert.deepEqual(correctionModels([a, b], 'C27'), [a, b]);
  const field = {
    xs: [0, 2],
    ys: [0, 2],
    size: [1, 1] as [number, number],
    values: new Map([
      ['0,0', 1],
      ['2,0', 3],
    ]),
  };
  const table = new Map([
    ['0,0', { eq: new Set([3]), ne: new Set<number>(), actual: 1, sources: new Set(['2,0']) }],
  ]);
  assert.equal(preservationQuestion('here', field, table)?.id, 'C27');
  field.values.set('2,0', 7);
  assert.equal(preservationQuestion('here', field, table), undefined);
  assert.equal(expectationFor('C27', 'here', ['satisfaite', 'g', 'a'], ['insatisfaite', 'other', 'b']), undefined);
});

test('progress must still be visible when continuing, a planned effect is insufficient', () => {
  const next = { key: 'b', met: false };
  assert.ok(retainedProgress('now', 'g', [{ key: 'a', met: true }], next));
  for (const met of [null, false]) assert.ok(!retainedProgress('now', 'g', [{ key: 'a', met }], next));
  assert.ok(!retainedProgress('now', 'g', [{ key: 'b', met: true }], next));
  assert.ok(!retainedProgress('now', 'g', [{ key: 'a', met: true }], { ...next, met: null }));
  assert.equal(expectationFor('C10', 'here', ['acquis', 'g', 'a'], ['reste', 'other', 'b']), undefined);
});
