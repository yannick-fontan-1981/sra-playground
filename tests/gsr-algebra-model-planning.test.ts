import assert from 'node:assert/strict';
import test from 'node:test';
import { contingentPlan } from '../src/sic/algebra/contingent.ts';
import { reviewAlternatives } from '../src/sic/algebra/alternatives.ts';
import { designTests } from '../src/sic/inner-voice-experiment-choice.ts';

const models = ['00', '01', '10', '11'];
const q = {
  source: 's',
  subject: 'exit',
  start: 'start',
  models,
  remaining: 3,
  limit: 500,
  key: (s: string) => s,
  available: (s: string) =>
    s === 'start'
      ? ['identify', 'prepare']
      : s === 'ready'
        ? ['left-or-right']
        : s === 'exit' || s === 'trap'
          ? []
          : ['left', 'right'],
  project: (s: string, m: string, u: string) => {
    // A complete separation on the first move leaves no route. The proper
    // experiment needs preparation and distinguishes only the relevant bit.
    const state =
      s === 'start'
        ? u === 'identify'
          ? 'trap'
          : 'ready'
        : s === 'ready'
          ? m[0] === '0'
            ? 'A'
            : 'B'
          : (m[0] === '0') === (u === 'left')
            ? 'exit'
            : 'trap';
    return { state, value: u === 'identify' ? m : state };
  },
  achieved: (s: string) => s === 'exit',
};
test('M04 — sacrifice immediate separation, then decide without distinguishing irrelevant models', () => {
  const tree = contingentPlan(q)!;
  assert.equal(tree.status, 'plan');
  assert.equal(tree.choice.input, 'prepare');
  assert.equal(tree.choice.worst, 3);
  assert.equal(tree.choice.total, 12);
  const { choice } = tree;
  assert.equal(choice.forecasts.contrast, false);
  assert.deepEqual(choice.branches, [{ value: 'ready', next: 'left-or-right', worst: 2 }]);
  const step = contingentPlan({ ...q, start: 'ready', source: 's2', remaining: 2 })!;
  assert.equal(step.status, 'plan');
  assert.deepEqual(
    step.choice.branches.map((b) => b.next),
    ['left', 'right'],
  );
  const receipt = { source: 's2', subject: q.subject, input: 'left-or-right', after: 's3', value: 'A' };
  assert.deepEqual(reviewAlternatives(step.choice.forecasts, receipt)?.compatible, ['00', '01']);
  assert.equal(reviewAlternatives(step.choice.forecasts, { ...receipt, source: 's' }), undefined);
  assert.equal(contingentPlan({ ...q, remaining: 2 })?.status, 'no-plan');
  assert.equal(contingentPlan({ ...q, limit: 1 })?.status, 'incomplete');
});
test('M04 — no fabricated observation, no ambiguous state key and no stale decision', () => {
  assert.equal(contingentPlan({ ...q, source: '' }), undefined);
  assert.equal(contingentPlan({ ...q, project: () => undefined })?.status, 'no-plan');
  assert.equal(
    contingentPlan({ ...q, project: (_, m) => ({ state: m === '00' ? 'exit' : 'trap', value: 'same' }) })
      ?.status,
    'no-plan',
  );
  assert.equal(contingentPlan({ ...q, start: 'exit' })?.status, 'achieved');
});
test('M04 — agrees with the existing stationary binary tree on two independent bits', () => {
  const tree = contingentPlan({
    ...q,
    available: () => ['0', '1'],
    project: (state, m, input) => ({ state, value: m[Number(input)]! }),
    achieved: (_, ids) => ids.length === 1,
  })!;
  const exact = designTests(
    models,
    [0, 1].map((i) => ({
      at: 1,
      yes: models.filter((m) => m[i] === '1'),
      no: models.filter((m) => m[i] === '0'),
    })),
  );
  assert.equal(tree.status, 'plan');
  assert.equal(tree.choice.total, exact.cost);
  assert.equal(tree.choice.worst, 2);
});
