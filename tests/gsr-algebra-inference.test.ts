import test from 'node:test';
import assert from 'node:assert/strict';
import { fact, infer, truth, quantify, witnesses, type Rule } from '../src/sic/algebra/inference.ts';
import { precedence } from '../src/sic/algebra/precedence.ts';

const x = { variable: 'x' },
  y = { variable: 'y' },
  z = { variable: 'z' };
const link = (a: string, b: string, id: string) => fact('path', { a, b }, id);
const recursive: Rule = {
  id: 'closure',
  when: [
    { predicate: 'path', pattern: { a: x, b: y } },
    { predicate: 'path', pattern: { a: y, b: z } },
  ],
  then: { predicate: 'path', pattern: { a: x, b: z } },
};

test('E07 F05 · a finite cycle saturates and retracting one route preserves the independent proof', () => {
  const edges = [
    link('a', 'b', 'ab'),
    link('b', 'd', 'bd'),
    link('a', 'c', 'ac'),
    link('c', 'd', 'cd'),
    link('b', 'a', 'ba'),
  ];
  for (const [base, count] of [
    [edges, 2],
    [edges.slice(1), 1],
  ] as const) {
    const result = infer(base, [recursive], 10000);
    assert.equal(result.status, 'complete');
    const proofs = result.value.filter((t) => t.values.a === 'a' && t.values.b === 'd');
    assert.equal(proofs.length, count);
    assert.ok(proofs.some((p) => p.sources.join() === 'ac,cd'));
    if (count === 2) assert.equal(truth(result.value, 'path', { a: 'a', b: 'a' }), 'supported');
  }
});

test('E09 · absence is permitted only after saturating an explicitly closed relation', () => {
  const missing: Rule = {
    id: 'missing',
    when: [
      { predicate: 'requested', pattern: { a: x, b: y } },
      { predicate: 'path', pattern: { a: x, b: y }, absent: true },
    ],
    then: { predicate: 'missing', pattern: { a: x, b: y } },
  };
  const base = [
    link('a', 'b', 'r'),
    link('b', 'c', 's'),
    fact('requested', { a: 'a', b: 'c' }, 't'),
    fact('requested', { a: 'a', b: 'd' }, 'u'),
  ];
  assert.throws(() => infer(base, [missing, recursive], 500), /closed/);
  const result = infer(base, [missing, recursive], 500, ['path']);
  assert.equal(result.status, 'complete');
  assert.equal(truth(result.value, 'missing', { a: 'a', b: 'c' }), 'unknown');
  assert.equal(truth(result.value, 'missing', { a: 'a', b: 'd' }), 'supported');
  assert.equal(result.value.find((t) => t.predicate === 'missing')?.exclusions.length, 1);
  assert.throws(
    () => infer(base, [{ ...missing, then: { predicate: 'path', pattern: { a: x, b: y } } }], 50, ['path']),
    /stratified/,
  );
  assert.throws(
    () => infer(base, [{ ...missing, then: { predicate: 'impossible', pattern: { a: z } } }], 50, ['path']),
    /Unsafe/,
  );
});

test('E05 F08 · a conflict is local, ignorance is different from a negative receipt', () => {
  const base = [
    fact('free', { site: 1 }, 'image'),
    fact('free', { site: 1 }, 'collision', true),
    fact('free', { site: 2 }, 'wall', true),
  ];
  assert.equal(truth(base, 'free', { site: 1 }), 'both');
  assert.equal(truth(base, 'free', { site: 2 }), 'refuted');
  assert.equal(truth(base, 'free', { site: 3 }), 'unknown');
  const r = infer(
    base,
    [
      {
        id: 'alarm',
        when: [{ predicate: 'free', negative: true, pattern: { site: x } }],
        then: { predicate: 'inspect', pattern: { site: x } },
      },
    ],
    100,
  );
  assert.equal(r.status, 'complete');
  assert.equal(truth(r.value, 'inspect', { site: 3 }), 'unknown');
  assert.equal(truth(r.value, 'inspect', { site: 1 }), 'supported');
});

test('E04 E03 · for each lock a key differs from one key for all locks', () => {
  const keys = ['silver', 'copper'],
    locks = [1, 2];
  const base = keys.map((key, i) => fact('opens', { key, lock: locks[i]! }, 'reading' + i));
  const check = (lock: number, key: string) => truth(base, 'opens', { lock, key });
  assert.equal(
    quantify(
      locks.map((l) =>
        quantify(
          keys.map((k) => check(l, k)),
          'any',
        ),
      ),
      'all',
    ),
    'supported',
  );
  assert.equal(
    quantify(
      keys.map((k) =>
        quantify(
          locks.map((l) => check(l, k)),
          'all',
        ),
      ),
      'any',
    ),
    'unknown',
  );
  const same = witnesses(
    base,
    [1, 2].map((lock) => ({ predicate: 'opens', pattern: { key: x, lock } })),
    10,
  );
  assert.equal(same.status, 'complete');
  assert.equal(same.value.length, 0);
});

test('I07 R06 W06 · dependency evidence, parallel choices, cycle and unfinished search', () => {
  const items = ['mix', 'chill', 'label', 'serve'];
  const edges = [
    { before: 'mix', after: 'chill', source: 'a' },
    { before: 'chill', after: 'serve', source: 'b' },
  ];
  const ready = precedence(items, edges, 100);
  assert.equal(ready.status, 'complete');
  assert.deepEqual(ready.waves, [['mix', 'label'], ['chill'], ['serve']]);
  assert.deepEqual(ready.proofs.find((t) => t.values.from === 'mix' && t.values.to === 'serve')?.sources, [
    'a',
    'b',
  ]);
  const blocked = precedence(items, [...edges, { before: 'serve', after: 'mix', source: 'c' }], 500);
  assert.equal(blocked.status, 'cycle');
  assert.deepEqual(blocked.sources, ['a', 'b', 'c']);
  assert.deepEqual(precedence(items, edges, 1), { status: 'incomplete', reason: 'budget', compared: 1 });
  assert.throws(() => precedence(['chill'], edges, 5));
});
