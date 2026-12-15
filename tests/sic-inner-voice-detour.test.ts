import test from 'node:test';
import assert from 'node:assert/strict';
import { recoverInference, type Lesson } from '../src/sic/inner-voice-return.ts';

const fact: Lesson = {
  kind: 'relation',
  scope: 'selected mechanism',
  verdict: 'confirmed',
  refs: ['prepare', 'before', 'after'],
};
const use = [
  { claim: 'goal', source: 'prepare' },
  { claim: 'options', source: 'before' },
  { claim: 'reading', source: 'after' },
];
const at = { scope: fact.scope, observed: 'after', restored: 'new', rebound: true };

test('a detour keeps the historical relation with its actual readings, never the undone scene', () => {
  const result = recoverInference(fact, use, at)!;
  assert.deepEqual(result.refs, fact.refs);
  assert.equal(result.restored, at.restored);
  assert.equal(result.evidence.length, 3);
  for (const cut of fact.refs) assert.equal(recoverInference(fact, use, at, cut), undefined);
  for (const property of [
    { kind: 'position' },
    { kind: 'plan' },
    { kind: 'hypothesis' },
    { verdict: 'unknown' },
    { verdict: 'contradicted' },
    { refs: ['before', 'after'] },
  ] as const)
    assert.equal(recoverInference({ ...fact, ...property }, use, at), undefined);
  for (const change of [
    { scope: 'nearby' },
    { rebound: false },
    { restored: '' },
    { observed: 'other' },
    ...fact.refs.map((restored) => ({ restored })),
  ])
    assert.equal(recoverInference(fact, use, { ...at, ...change }), undefined);
});

test('two readings of the same premise are alternatives, not a prior and a response', () => {
  assert.equal(
    recoverInference(
      fact,
      [
        { claim: 'one', source: 'before' },
        { claim: 'one', source: 'after' },
      ],
      at,
    ),
    undefined,
  );
  assert.equal(recoverInference(fact, use.slice(0, 2), at), undefined);
  assert.equal(recoverInference(fact, [], at), undefined);
  const option = { claim: 'options', source: 'prepare' };
  const result = recoverInference(fact, [...use, option], at, 'before')!;
  assert.deepEqual(result.refs, ['prepare', 'after']);
  assert.equal(result.evidence.length, 2);
  assert.deepEqual(result.evidence.find((t) => t.source === 'prepare')!.claims, ['goal', 'options']);
  assert.equal(recoverInference(fact, [...use, option], at, 'prepare'), undefined);
  assert.equal(recoverInference(fact, [...use, { claim: 'extra', source: 'other' }], at), undefined);
  assert.equal(recoverInference(fact, [...use, { claim: 'extra', source: null }], at), undefined);
});
