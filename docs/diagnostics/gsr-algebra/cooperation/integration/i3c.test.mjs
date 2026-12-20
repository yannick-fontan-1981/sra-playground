import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routing } from '../../../../../src/sic/gsa-catalog.mjs';
import { principle, preserve, alternative } from '../../../../../src/sic/gsa-principles.ts';
import { readFileSync } from 'node:fs';

test('Partial requests abstain on ties. Same observations support three different objectives', () => {
  const facts = { records: { 1: { left: ['a'], right: ['x'], allowed: [['a', 'x', 0]] } } };
  const pick = (...wants) => routing.orient({ ...facts, wants });
  assert.equal(pick().status, 'ambiguous');
  assert.equal(pick('identité').status, 'ambiguous');
  assert.equal(pick('identité', 'correspondance').steps.at(-1), 'C01');
  assert.equal(pick('ambiguïté').steps.at(-1), 'C04');
  assert.equal(pick('affectation').steps.at(-1), 'Q02');
  assert.equal(pick('C04').status, 'missing');
  assert.equal(routing.orient({}).status, 'missing');
  assert.equal(routing.orient({ wants: ['quantité', 'calcul'] }).steps.at(-1), 'G05');
});
test('222 residual profiles use shared terms, not singleton labels', () => {
  const tags = new Map(),
    rem = routing.queries.filter((q) => q.intents.length);
  assert.equal(rem.length, 222);
  for (const q of rem) for (const t of q.intents) tags.set(t, (tags.get(t) ?? 0) + 1);
  for (const [k, n] of tags) assert(n >= 2, k);
  const baseline = readFileSync(new URL('./I3B-routes.csv', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((r) => r.endsWith('","false","true"') || r.endsWith('","false","false"'));
  assert.deepEqual(
    baseline.map((x) => x.split('"')[1]),
    rem.map((q) => q.id),
  );
});
test('Both sources require observed evidence. Neither can grant itself authority', () => {
  for (const source of ['human', 'model']) {
    assert.throws(() => principle(source, 'if DIM2 then probe'));
    assert.throws(() => principle(source, 'if current then ACTION1'));
    assert.equal(principle(source, alternative.text).test({ witnessed: true }), 'unknown');
  }
  assert.equal(preserve.test({ current: true, isolated: true, notCommitted: false }), 'refuted');
  assert.equal(alternative.test({ witnessed: true, repeated: true, lessTried: true }), 'supported');
});

import {
  learnedDispatch,
  shapeIndex,
  shapeOf,
  observationStream,
  evidenceRouter,
} from '../../../../../src/sic/gsa-catalog.mjs';
import { open } from './i5-transfer.mjs';
import { origins } from './i4-memory.mjs';
test('No silent transfer across identities, source aliases, versions or unknown origins', () => {
  const snapshot = JSON.parse(readFileSync(new URL('./I4-memory.json', import.meta.url)));
  const load = open(snapshot);
  for (const code of ['DIM6', 'SS17', 'HDL3', 'LS19']) {
    const memory = load(code);
    const expected = snapshot.episodes.filter((e) => origins[e.source].family === origins[code].family);
    assert.equal(memory.excluded, expected.length);
    for (const e of expected) assert(!memory.predict(e).proof.includes(e.proof));
  }
  assert.throws(() => load('unlisted'));
  assert.throws(() => open({ ...snapshot, protocol: 'future' }));
  assert.throws(() => open({ ...snapshot, episodes: snapshot.episodes.slice(1) }));
});
test('Anonymous recall never chooses across competing implementations', () => {
  const entries = [
    { id: 'm', method: 'a' },
    { id: 'n', method: 'a' },
    { id: 'p', method: 'b' },
  ];
  const training = { method: 'a', shape: shapeOf([{ from: 'a', to: 'b' }]), support: 3 };
  const x = [{ to: 'other', from: 'elsewhere' }];
  assert.equal(shapeIndex(entries, [{ ...training, support: 1 }])(x).status, 'weak');
  assert.deepEqual(shapeIndex(entries, [training])(x).choices, ['m', 'n']);
  assert.equal(shapeIndex(entries, [training, { ...training, method: 'b' }])(x).status, 'ambiguous');
  assert.equal(shapeIndex(entries, [training])([{ from: 1 }]).status, 'missing');
});
test('Evidence determines the question before the return is visible', () => {
  const stream = observationStream(),
    judge = evidenceRouter();
  for (const [source, value, expected] of [
    ['a', 'change', 'unknown'],
    ['b', 'still', 'change'],
    ['a', 'credit', 'contrast'],
  ]) {
    const f = stream.predict(source, 'control');
    assert.equal(judge.assess(f).state, expected);
    const verdict = judge.verify(f, value);
    if (value === 'credit') assert.equal(verdict.outside, true);
    stream.observe(value);
  }
  assert.deepEqual(Object.keys(judge.counts()).sort(), ['E05', 'F08', 'K01', 'V02', 'V07']);
});

import { monitor } from '../../../../../src/sic/gsa-principle-review.ts';
test('A delayed or missing confirmation cannot validate a rule. A counterexample revokes it', () => {
  for (const origin of ['model', 'human']) {
    const state = monitor(principle(origin, 'if witnessed then probe'));
    assert(!state.start('empty', {}));
    assert(state.start('a', { witnessed: true }));
    assert.throws(() => state.finish('b', true));
    state.finish('a', undefined);
    assert.equal(state.read().confirmed, 0);
    assert(state.start('b', { witnessed: true }));
    state.finish('b', false);
    assert(!state.start('c', { witnessed: true }));
    assert.equal(state.read().refuted, 'b');
  }
});

test('Execution requires both an exclusive record key and repeated unambiguous examples', () => {
  const aliases = [
    { id: 'a', method: 'one' },
    { id: 'b', method: 'one' },
    { id: 'c', method: 'two' },
  ];
  const input = [{ visible: 9 }];
  const sample = { method: 'one', shape: shapeOf(input), support: 4 };
  const calls = [];
  const runtime = {
    call: (id, ...args) => {
      calls.push(id);
      return args;
    },
  };
  const dispatch = (entries, patterns) => learnedDispatch(entries, patterns, runtime)(input);
  assert.equal(dispatch(aliases, [{ ...sample, support: 1 }]).status, 'weak');
  assert.equal(dispatch(aliases, [sample, { ...sample, method: 'two' }]).status, 'ambiguous');
  assert.equal(
    dispatch(aliases.concat({ id: 'd', method: 'three', ports: [{ fields: ['visible'] }] }), [sample]).status,
    'uncorroborated',
  );
  assert.equal(calls.length, 0);
  const answer = dispatch(aliases, [sample]);
  assert.equal(answer.method, 'one');
  assert.deepEqual(answer.choices, ['a', 'b']);
  assert.equal(calls.length, 1);
  assert.equal(answer.outcome[0], input[0]);
});
