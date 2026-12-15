import test from 'node:test';
import assert from 'node:assert/strict';
import { pairPreparations, comparePair } from '../src/sic/inner-voice-paired-test.ts';
import { explainJointCondition, type JointSample } from '../src/sic/inner-voice-joint-condition.ts';
import { isolatedControl, measureRelease, releaseQuestion } from '../src/sic/control-questions.ts';
import { planRoleOccupancy } from '../src/sic/role-occupancy-experiment.ts';

test('P29 keeps only the comparable omission and searches for alternative evidence after a cut', () => {
  const all: JointSample = { ref: 'open', active: [1, 2], held: [1, 2], gate: 'open' };
  const one: JointSample = { ref: 'partial', active: [1], held: [1], gate: 'closed' };
  const confounded: JointSample = { ref: 'confounded', active: [2], held: [], gate: 'closed' };
  const observe = (rows: JointSample[], cut: string[] = []) =>
    explainJointCondition('passage', [1, 2], rows, undefined, cut);
  const partial = [all, one, confounded];
  assert.deepEqual(observe(partial).required, [{ role: 2, refs: ['open', 'partial'] }]);
  const complete = [...partial, { ...confounded, ref: 'better', held: [2] }];
  assert.equal(observe(complete).status, 'verified');
  assert.deepEqual(observe(complete, ['better']).required, observe(partial).required);
  assert.equal(observe([...partial, { ...all, ref: 'also', held: [1] }]).status, 'verified');
  assert.equal(observe([...partial, { ...all, held: [1] }]).status, 'contradicted');
  assert.equal(
    observe([...partial, { ...all, ref: 'missing', occupants: { 1: 'weight', 2: null } }]).status,
    'supported',
  );
  assert.equal(observe([...partial, { ...one, ref: 'impossible', held: [2] }]).status, 'contradicted');
});

test('C08 and C25 remain open to both signs but a second holder change blocks attribution', () => {
  const source = 'before',
    control = 'input',
    effect = 'variable';
  const t = releaseQuestion(
    source,
    { site: control, active: true },
    { site: effect, active: true },
    { source, control, effect },
    { source, site: control, operation: 'remove' },
  )!;
  const base = { before: source, after: 'after', released: [control], activated: [], effect, active: false };
  const release = { site: control, before: 'actor', after: 'empty' };
  const press = { ...release, before: release.after, after: release.before };
  for (const [before, after, isolated] of [
    ['weight', 'actor', false],
    ['weight', null, false],
    ['weight', 'weight', true],
    ['empty', 'empty', true],
  ] as const) {
    const fixed = { site: 'other', before, after };
    assert.equal(isolatedControl(control, effect, [fixed, press], true), isolated);
    assert.equal(isolatedControl(control, effect, [fixed, release], false), isolated);
    for (const active of [true, false]) {
      assert.deepEqual(
        measureRelease(t, { ...base, active, sites: [release, fixed] }),
        isolated ? [active ? 'maintien' : 'désactivation', effect] : undefined,
      );
    }
  }
  assert.equal(isolatedControl(control, effect, [release, release], false), false);
  assert.equal(isolatedControl(control, effect, [press], false), false);
});

test('P29 holds the witness fixed in two reachable preparations, neither unexecuted alternative counts', () => {
  for (const [axis, step, other] of [
    [0, 1, 4],
    [1, 3, 12],
    [0, 2, 8],
  ] as const) {
    const motors = [1, -1].map((sign, i) => ({
      input: 'go/' + axis + '/' + sign,
      dx: axis ? 0 : step * sign,
      dy: axis ? step * sign : 0,
      ref: i + 1,
    }));
    const plan = planRoleOccupancy(
      [0, 0],
      axis ? [0, other] : [other, 0],
      motors,
      (p) => p[axis] >= 0 && p[axis] <= other,
      3,
    )!;
    const pair = plan.comparison!;
    assert.equal(pair.mode, 'act');
    assert.equal(pair.first.witness, plan.test.input);
    assert.equal(pair.second.witness, plan.test.input);
    const a = { ...pair.first, result: 'contact', ref: 'a' },
      b = { ...pair.second, result: 'free', ref: 'b' };
    assert.equal(comparePair(pair, a), undefined);
    assert.equal(comparePair(pair, undefined, b), undefined);
    assert.equal(comparePair(pair, a, { ...b, ref: 'a' }), undefined);
    assert.equal(comparePair(pair, a, b)?.different, true);
    assert.equal(comparePair(pair, a, { ...b, result: a.result })?.different, false);
    for (const changed of [
      { ...b, witness: 'turn' },
      { ...b, settings: { ...b.settings, second: 'elsewhere' } },
      { ...b, settings: { ...b.settings, target: null } },
    ]) {
      assert.equal(pairPreparations('act', 'preparer', a, changed), undefined);
      assert.equal(comparePair(pair, a, changed), undefined);
    }
  }
});
