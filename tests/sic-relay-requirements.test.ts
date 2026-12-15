import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accessConditions } from '../src/sic/inner-voice-access-conditions.ts';
import { cooperativeSuffix, viableSuffix } from '../src/sic/inner-voice-viability.ts';
import { relayRequirements, type AccessEvidence } from '../src/sic/relay-requirements.ts';
import type { RelayModel, RelayState } from '../src/sic/observed-relay-plan.ts';

test('Every retained cut loses a destination if any one effect is removed', () => {
  const explore = (xs: ReadonlySet<number>) => ({
    frontier: new Set([1, 2, 3, 4]),
    reached: new Set([...(xs.has(1) || xs.has(2) ? [81] : []), ...(xs.has(1) || xs.has(3) ? [82] : [])]),
  });
  const cuts = accessConditions([81, 82], explore, { effects: 4, nodes: 32 });
  assert.equal(cuts.status, 'examined');
  assert.deepEqual(cuts.plans, [
    { effects: [1], without: [{ effect: 1, missing: [81, 82] }] },
    {
      effects: [2, 3],
      without: [
        { effect: 2, missing: [81] },
        { effect: 3, missing: [82] },
      ],
    },
  ]);
  assert.equal(accessConditions([81, 82], explore, { effects: 4, nodes: 3 }).status, 'truncated');
  assert.equal(
    accessConditions([81], () => explore(new Set([1])), { effects: 4, nodes: 3 }).status,
    'connected',
  );
});

const field: RelayModel = {
  floor: new Set([0, 1, 2, 4, 5, 6, 64, 65, 66, 69]),
  water: new Set([3]),
  plate: 1,
  gates: [{ cell: 4, control: 1, closedWhenPressed: false }],
  goals: [5, 6],
  arms: [],
  controls: [[], []],
  capacity: [1, 0],
  trigger: 'x',
};
const pose: RelayState = { actors: [0, 64], loads: [2, 65], reflectors: [], supports: [] };
const obs: AccessEvidence = {
  source: 'now',
  deposit: 'medium',
  gate: 'reaction',
  marks: { 4: { input: 8, output: 8 } },
};
test('Physical order remains undecided after two complementary needs and distinct resources are identified', () => {
  const result = relayRequirements(field, pose, obs);
  assert.equal(result?.branches.length, 1);
  const [b] = result.branches;
  assert.deepEqual(b.tasks, [
    { site: 1, cells: [4], kind: 'hold' },
    { site: 3, cells: [3], kind: 'deposit' },
  ]);
  assert.deepEqual(b.assignments, [
    [2, 65],
    [65, 2],
  ]);
  assert.deepEqual(
    new Set(b.questions.map((q) => q.id)),
    new Set(['C04', 'C06', 'C07', 'C08', 'C26', 'C28']),
  );
  assert.ok(b.questions.every((q) => q.source === obs.source && q.status === 'possible'));
  assert.equal(relayRequirements(field, { ...pose, loads: [2] }, obs), undefined);
  assert.equal(relayRequirements(field, { ...pose, loads: [2, 2] }, obs), undefined);
  assert.equal(relayRequirements(field, { ...pose, actors: [0, 6] }, obs), undefined);
  for (const change of [
    { gate: '' },
    { source: '' },
    { deposit: '' },
    { marks: {} },
    { marks: { 4: { input: 8, output: 5 } } },
  ])
    assert.equal(relayRequirements(field, pose, { ...obs, ...change }), undefined);
  assert.equal(
    relayRequirements({ ...field, gates: [{ cell: 4, control: 1, closedWhenPressed: true }] }, pose, obs),
    undefined,
  );
});
test('One shared control supplies both outputs with a single reserved load', () => {
  const m = {
    ...field,
    gates: [...field.gates, { cell: 5, control: 1, closedWhenPressed: false }],
    goals: [6, 69],
  };
  const b = relayRequirements(m, pose, { ...obs, marks: { ...obs.marks, 5: { input: 8, output: 8 } } })
    ?.branches[0];
  assert.deepEqual(b?.tasks[0], { site: 1, cells: [4, 5], kind: 'hold' });
  assert.equal(b?.assignments.length, 2);
});
test('Cooperative viability preserves the agenda and interruption cannot return a partial plan', async () => {
  const view = {
    key: String,
    goal: (n: number) => n === 131,
    rank: (n: number) => -n,
    expand: (n: number) => [{ after: n + 1, cost: 1, command: n }],
  };
  const limits = { gestures: 150, nodes: 150, width: 4 };
  let yields = 0;
  const host = {
    yieldControl: async () => {
      yields++;
    },
  };
  assert.deepEqual(await cooperativeSuffix(0, view, limits, host), viableSuffix(0, view, limits));
  assert.ok(yields >= 2);
  const c = new AbortController();
  assert.equal(
    await cooperativeSuffix(0, view, limits, { signal: c.signal, yieldControl: async () => c.abort() }),
    undefined,
  );
  assert.equal(await cooperativeSuffix(0, view, limits, { signal: c.signal, ...host }), undefined);
});
