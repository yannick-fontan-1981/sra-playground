import assert from 'node:assert/strict';
import test from 'node:test';
import { session } from '../../../../../src/gsa/live.mjs';
import { activate, preference, Expectations } from '../../../../../src/gsa/expectations.mjs';
import {
  recall,
  refutation,
  discriminate,
  repeated,
  compareForecasts,
  valueOfProbe,
} from '../../../../../src/gsa/attention.mjs';
import { continuation } from '../../../../../src/gsa/expectation-plan.mjs';
import patterns from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };
import { coherenceOperations } from '../../../../../src/sic/algebra/coherence-operations.ts';
test('28 rules, renamed roles, missing observations, no command, distinct constraints', () => {
  assert.equal(patterns.length, 28);
  for (const rule of patterns)
    for (const prefix of ['sample', 'shift', 'reflection']) {
      const source = prefix + '-frame',
        bindings = new Map();
      const facts = rule.si.map((s) => {
        const [name, ...args] = s.split(' ');
        for (const v of args) bindings.set(prefix + v, 'command/' + prefix + v);
        return { source, terms: [name, ...args.map((v) => prefix + v)] };
      });
      const a = activate(session(), source, facts, bindings);
      assert(a.covered.includes(rule.id), rule.id);
      assert(coherenceOperations(source, facts, rule.id).length);
      assert(activate(session(), source, facts, new Map()).deficit.includes(rule.id));
      assert(!activate(session(), 'later', facts, bindings).fired.includes(rule.id));
      for (const [x, y] of rule.distinct) {
        const alias = facts.map(({ terms }) => ({
          source,
          terms: terms.map((v) => (v === prefix + x ? prefix + y : v)),
        }));
        assert(!activate(session(), source, alias, bindings).fired.includes(rule.id), rule.id);
      }
    }
});
test('no invented rule from an empty scene', () => {
  const empty = activate(session(), 's', [], new Map());
  assert.deepEqual(empty.fired, []);
  const focus = new Expectations('pressure');
  const o = {
    observation_ref: 's',
    frame_hash: 'h',
    revision: 1,
    available_action_refs: ['ACTION3'],
    entities: [],
  };
  const command = { action_ref: 'ACTION3', data: {} };
  const { trace } = focus.choose(
    { o, inputs: [command], left: 2, rows: [[1]] },
    { rule: 'frontier', command, cost: 1 },
    undefined,
    session(),
  );
  assert.equal(trace.checked, 28);
  assert.deepEqual(trace.fired, []);
});
test('one episode, one question and two incompatible forecasts', () => {
  const run = session(),
    h = [
      { source: 'x', command: 'a', after: 'y' },
      { source: 'y', command: 'b', after: 'z' },
    ];
  assert.deepEqual(recall(run, h, 'a', 'z'), [h[0]]);
  assert.deepEqual(recall(run, h, 'c', 'z'), []);
  assert.equal(repeated(run, 'x', h, 'a'), true);
  assert.equal(repeated(run, 'x', h, 'b'), false);
  assert(refutation(run, 'x', 'a', 'change', 'still'));
  assert(!refutation(run, 'x', 'a', 'change', 'change'));
  assert(discriminate(run, 'a', 'change', 'still'));
  assert(!discriminate(run, 'a', 'change', 'change'));
  assert(valueOfProbe(run, 'a', 'change', 'still', 2));
  assert(!valueOfProbe(run, 'a', 'change', 'still', 1));
  assert.equal(compareForecasts(run, 'x', ['change', 'still'], 'still'), 'still');
});
test('planning requires both a feasible prefix and the remaining budget', () => {
  for (const plan of [['contact'], ['enable', 'use'], ['collect', 'deliver']]) {
    assert(continuation(session(), plan, plan.length));
    assert(!continuation(session(), plan, plan.length - 1));
  }
  assert.equal(
    preference(session(), [
      { id: 'a', score: [0, 5, 4, 2] },
      { id: 'b', score: [1, 0, 1, 1] },
    ]).id,
    'b',
  );
});

import { observeSpace } from '../../../../../src/gsa/expectation-space.mjs';
test('separate connected masks with the same bounding corner remain distinct under translation', () => {
  const scene = (x) => ({
    o: {
      entities: [
        [[0, 0]],
        [
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      ].map((mask, i) => ({ mask, palette_value: i + 1, area: mask.length, bbox: [x, 0, x + i, i] })),
      available_action_refs: ['ACTION2'],
    },
    rows: [
      [1, 2, 0, 0],
      [2, 2, 0, 0],
      [0, 0, 0, 0],
    ],
    inputs: [{ action_ref: 'ACTION2' }],
  });
  const p = { command: { action_ref: 'ACTION2' } },
    run = session();
  const visual = observeSpace(
    scene(0),
    p,
    null,
    run,
    [],
    () => {},
    () => {},
  );
  assert.equal(new Set(visual.parts.map((x) => x.id)).size, 2);
  const moved = observeSpace(
    scene(1),
    p,
    { visual, source: 's', command: 'ACTION2' },
    run,
    [],
    () => {},
    () => {},
  );
  assert.equal(new Set(moved.parts.map((x) => x.id)).size, 2);
  assert(run.receipt().calls.includes('AA06'));
});

import { touched } from '../../../../../src/gsa/expectation-space.mjs';
test('a bounding box is not proof of contact with the moving mask', () => {
  for (const [x, y] of [
    [0, 0],
    [5, 11],
    [13, 2],
  ]) {
    const part = {
      x,
      y,
      shape: JSON.stringify([
        [1, 0],
        [1, 1],
        [0, 1],
      ]),
    };
    assert(touched(part, [x + 1, y]));
    assert(!touched(part, [x, y]));
    assert(!touched(part, [x - 1, y]));
  }
});
