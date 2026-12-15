import { test } from 'node:test';
import assert from 'node:assert/strict';
import { supportGraph, type ProofRoot, type Justification } from '../src/sic/inner-voice-support.ts';

const transition = (id: string, aliases: string[] = []): ProofRoot => ({
  id,
  kind: 'transition',
  matched: true,
  readable: true,
  aliases,
});
const derive = (claim: string, ...all: string[]): Justification => ({
  claim,
  all,
  rule: 'test',
  version: '1',
});
const roots = ['a', 'b', 'c', 'd'].map((id) => transition(id));

test('T23 and T24: two claims, one ticket and no surviving cache after withdrawal', () => {
  const g = supportGraph(
    'scene',
    [transition('e1', ['memory', 'dialogue', 'alias'])],
    [
      derive('C01', 'memory'),
      derive('C02', 'dialogue'),
      derive('both', 'C01', 'C02'),
      derive('cache', 'alias'),
    ],
  );
  assert.deepEqual(g.provenance('both'), {
    ids: ['e1'],
    experiments: 1,
    assumptions: [],
    independence: 'unknown',
  });
  for (const name of ['e1', 'memory', 'alias', 'dialogue']) {
    const cut = g.withdraw(name)!;
    for (const n of ['memory', 'dialogue', 'alias', 'C01', 'C02', 'both', 'cache'])
      assert.equal(cut.explain(n).status, 'unknown');
    assert.equal(cut.withdraw('e1'), undefined);
  }
  assert.equal(g.explain('cache').status, 'supported');
  const h = supportGraph(
    'scene',
    [
      { id: 'p', kind: 'observation' },
      { ...transition('x'), matched: false },
    ],
    [],
  );
  assert.equal(h.provenance('p').experiments, 0);
  assert.equal(h.explain('x').status, 'unknown');
});
test('T25: alternative explanations survive. Losing all support does not prove a negation', () => {
  const g = supportGraph('s', roots, [
    derive('x', 'a', 'b'),
    derive('x', 'c', 'd'),
    derive('x', 'a', 'b', 'c'),
    derive('y', 'x'),
  ]);
  assert.deepEqual(g.explain('y').positive, [
    ['a', 'b'],
    ['c', 'd'],
  ]);
  const cut = g.withdraw('a')!;
  assert.deepEqual(cut.explain('y').positive, [['c', 'd']]);
  assert.equal(cut.withdraw('c')!.explain('y').status, 'unknown');
});
test('T26: remove only dependents and preserve an explicit contrary witness', () => {
  const g = supportGraph('s', roots, [
    derive('x', 'a', 'b'),
    derive('y', 'a', 'c'),
    derive('z', 'd'),
    { ...derive('y', 'd'), negative: true },
  ]);
  assert.equal(g.explain('y').status, 'contested');
  const cut = g.withdraw('a')!;
  assert.equal(cut.explain('x').status, 'unknown');
  assert.equal(cut.explain('y').status, 'opposed');
  assert.equal(cut.explain('z').status, 'supported');
});
test('T27: circular derivation collapses without its external witness', () => {
  const g = supportGraph('s', roots, [derive('x', 'y'), derive('y', 'x'), derive('x', 'a')]);
  assert.equal(g.explain('y').status, 'supported');
  const cut = g.withdraw('a')!;
  assert.deepEqual(cut.ungroundedCycles, ['x', 'y']);
  assert.equal(cut.explain('x').status, 'unknown');
});
test('T28: distinct events do not establish statistical independence', () => {
  const g = supportGraph(
    's',
    [...roots, { id: 'reader', kind: 'assumption' }],
    [derive('x', 'a', 'b', 'reader')],
  );
  assert.deepEqual(g.provenance('x').assumptions, ['reader']);
  assert.equal(g.provenance('x').independence, 'unknown');
  assert.equal(g.withdraw('reader')!.explain('x').status, 'unknown');
});
test('T43/T44: a real foreign witness and an absent name yield distinct withdrawal receipts', () => {
  const g = supportGraph('s', roots, [derive('x', 'a'), derive('y', 'c')]);
  const cut = g.withdraw('c')!;
  assert.equal(cut.explain('c').status, 'unknown');
  assert.equal(cut.explain('y').status, 'unknown');
  assert.deepEqual(cut.explain('x'), g.explain('x'));
  assert.equal(g.withdraw('inexistent'), undefined);
});
test('Support budget exhaustion is explicit and cannot justify a negative decision', () => {
  const g = supportGraph('s', roots, [derive('x', 'a'), derive('x', 'b'), derive('y', 'x')], 1);
  assert.ok(g.truncated);
  assert.equal(g.explain('y').status, 'truncated');
});
