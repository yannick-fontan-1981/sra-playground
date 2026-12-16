import { test } from 'node:test';
import assert from 'node:assert/strict';
import { episodes } from '../src/sic/algebra/episodes.ts';
import { induce, predict } from '../src/sic/algebra/conditions.ts';
import { periodicHistories } from '../src/sic/inner-voice-histories.ts';
import { reviseMotion } from '../src/sic/motion-study.ts';
import { reviewExperiment, chooseExperiment } from '../src/sic/algebra/experiment.ts';
import { predictExperiment } from '../src/sic/inner-voice-experiment-comparison.ts';

const domain = { scope: 'M01', role: 'instrument', command: 'press' };
function fit(points: number[][]) {
  const facts = points.map(([a, b, y], i) => ({
    ...domain,
    revision: i + 1,
    source: 'source' + i,
    before: { a: a!, b: b! },
    outcome: y!,
  }));
  const result = induce(
    episodes(facts),
    { ...domain, asOf: facts.length },
    { maxColumns: 2, maxFeatures: 2, nodes: 64, pairs: 128 },
  );
  assert.equal(result.status, 'complete');
  return result.models;
}
test('M01 — minimal determinants coexist until a separating observation and can both fail', () => {
  const points = [
    [0, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
    [1, 1, 1],
  ];
  const both = fit(points);
  assert.deepEqual(
    both.map((m) => m.keys),
    [['a'], ['b']],
  );
  assert.equal(predict(both, { a: 0, b: 1 }).status, 'different');
  assert.deepEqual(
    fit([...points, [0, 1, 1]]).map((m) => m.keys),
    [['b']],
  );
  // Two opposite answers from the same complete visible input.
  assert.equal(fit([...points, [0, 0, 1]]).length, 0);
});
test('M01 — a time cycle is detectable but counting only a subset of commands requires a clock', () => {
  const events = [1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
  let ticks = 0;
  const effects = events.map((press) => (press && ++ticks % 3 === 0 ? 1 : 0));
  assert.deepEqual(periodicHistories(effects, 6), []);
  assert.deepEqual(
    periodicHistories(
      effects.filter((_, i) => events[i]),
      6,
    ),
    [[0, 0, 1]],
  );
});
test('M01 — rejecting all offered motion roles produces no additional role', () => {
  const roles = [
    { model: 'walk', outcome: 'left' },
    { model: 'pull', outcome: 'right' },
  ];
  assert.deepEqual(reviseMotion(roles, 'x', 'y', 'left').propose.keep, ['walk']);
  assert.deepEqual(reviseMotion(roles, 'x', 'y', 'unexplained').propose.keep, []);
});
test('M01 — one-shot arbiter requires a full split and preserves unknown returns', () => {
  const q = {
    source: 's',
    goal: 'g',
    available: ['a'],
    models: [0, 1, 2],
    remaining: 3,
    common: { wins: 1, cost: 5 },
  };
  function offer(values: number[]) {
    const rows = values.map((x) => [x]);
    return {
      projection: predictExperiment({ ...q, horizon: 1 }, { action: 'a', effects: rows, readings: rows }),
      wins: 3,
      cost: 6,
    };
  }
  assert.equal(chooseExperiment(q, [offer([1, 1, 0])]), undefined);
  const plan = chooseExperiment(q, [offer([0, 1, 2])])!;
  const receipt = { source: 's', subject: 'g', input: 'a', after: 't' };
  assert.ok(
    reviewExperiment(plan, { ...receipt, reading: null })?.answers.every((a) => a.status === 'unknown'),
  );
  assert.ok(
    reviewExperiment(plan, { ...receipt, reading: [4] })?.answers.every((a) => a.status === 'refuted'),
  );
});
