import test from 'node:test';
import assert from 'node:assert/strict';
import { explainJointCondition, type JointSample } from '../src/sic/inner-voice-joint-condition.ts';
import { explainCooperation } from '../src/sic/inner-voice-cooperation.ts';
import { pressureGroupStatus } from '../src/sic/pressure-group-transfer.ts';
import { groupFor, pressureTest, revisePressure, crossingRoles } from '../src/sic/pressure-hypotheses.ts';
import type { RelayState } from '../src/sic/observed-relay-plan.ts';

const row = (ref: string, active: number[], gate: JointSample['gate'] = 'closed') => ({ ref, active, gate });
const first = [row('less', [1]), row('both', [1, 0], 'open')];
const fromCircuit = explainJointCondition('door', [0, 1], first);
test('one withdrawal explains only its own role and never transfers an outcome', () => {
  assert.equal(fromCircuit.status, 'supported');
  assert.deepEqual(fromCircuit.required, [{ role: 0, refs: ['both', 'less'] }]);
  assert.ok(fromCircuit.schema);
  const next = [
    row('full', [71, 44, 9], 'open'),
    row('loss', [44, 71]),
    row('unknown', [44, 9], 'unresolved'),
  ];
  const bind = (removed: string[]) =>
    explainJointCondition('signal', [71, 9, 44], next, fromCircuit.schema, removed);
  assert.deepEqual(bind([]).required, [{ role: 9, refs: ['full', 'loss'] }]);
  for (const source of ['full', 'loss', 'less', 'both']) assert.deepEqual(bind([source]).required, []);
  assert.equal(bind([]).status, 'supported');
  assert.equal(
    explainJointCondition(
      'signal',
      [71, 9, 44],
      [...next, row('loss2', [71, 9]), row('loss3', [44, 9])],
      fromCircuit.schema,
    ).status,
    'verified',
  );
  const moved = explainCooperation(
    {
      subject: 'beam',
      ref: 'picked',
      slots: [
        { id: 'left', role: 'in', source: 'left' },
        { id: 'right', role: 'out', source: 'right' },
      ],
      opposed: [['left', 'right']],
    },
    [
      { slot: 'left', actor: 'a' },
      { slot: 'right', actor: 'b' },
    ],
    'motion',
  )!;
  assert.ok(moved);
  assert.deepEqual(explainJointCondition('signal', [71, 9, 44], next, moved.schema).required, []);
});
test('counterexamples, repeated roles and inconsistent frames invalidate the transfer', () => {
  for (const extra of [
    row('partial', [0], 'open'),
    row('full', [0, 1]),
    row('less', [0]),
    row('bad', [1, 1], 'open'),
    row('alien', [7]),
  ]) {
    const result = explainJointCondition('effect', [0, 1], [...first, extra], fromCircuit.schema);
    assert.equal(result.status, 'contradicted');
    assert.deepEqual(result.required, []);
  }
  assert.deepEqual(explainJointCondition('effect', [0, 0], first).required, []);
  assert.deepEqual(explainJointCondition('effect', [0, 1], [row('', [1]), first[1]!]).required, []);
});

test('motion reader can rebind a circuit proof after two independent changes of sites and controls', () => {
  for (const [a, b, gate, release, restore, mark] of [
    [8, 11, 14, 'east', 'west', 'round/blue'],
    [217, 89, 25, 'up', 'down', 'diamond/orange'],
  ] as const) {
    const pose = (...loads: number[]): RelayState => ({ actors: [5], loads, reflectors: [], supports: [] });
    const start = pose(a, b);
    let current = start;
    let group = groupFor([b, a], current, true, mark + '0')!;
    let i = 0;
    for (const after of [pose(a), start, pose(b)]) {
      const action = after === start ? restore : release;
      const probe = pressureTest(group, gate, mark + i, {
        actor: 0,
        before: current,
        after,
        action,
        projected: [],
      })!;
      assert.equal(probe.input, action);
      const before = mark + i;
      group = revisePressure(group, probe, before, mark + ++i, after, after === start)!;
      current = after;
    }
    const evidence = explainJointCondition(String(gate), group.sites, group.samples, fromCircuit.schema);
    assert.equal(evidence.status, 'verified');
    assert.deepEqual(
      evidence.required.map((p) => p.role),
      group.sites,
    );
    assert.deepEqual(crossingRoles(group, gate, current, mark + i), group.sites);
    assert.deepEqual(crossingRoles(group, gate, start, mark + i), group.sites);
    assert.equal(
      crossingRoles({ ...group, samples: group.samples.slice(0, -1) }, gate, current, mark + i),
      undefined,
    );
  }
});
test('all 65,792 observation tables for two and three sites agree with the original conjunction criterion', () => {
  let count = 0;
  for (const n of [2, 3]) {
    const sites = Array.from({ length: n }, (_, i) => i);
    const all = (1 << n) - 1;
    for (let code = 0; code < 4 ** (all + 1); code++) {
      const rows = [];
      const seen = (mask: number) => (code >> (mask * 2)) & 3;
      for (let mask = 0; mask <= all; mask++)
        for (const bit of [1, 2]) {
          if (seen(mask) & bit)
            rows.push({
              ...row(
                mask + '/' + bit,
                sites.filter((i) => mask & (1 << i)),
                bit === 1 ? 'closed' : 'open',
              ),
              held: [],
            });
        }
      const prior =
        seen(all) & 1 || Array.from({ length: all }, (_, i) => seen(i) & 2).some(Boolean)
          ? 'contradicted'
          : !seen(all)
            ? 'hypothesis'
            : sites.every((i) => seen(all ^ (1 << i)))
              ? 'verified'
              : Array.from({ length: all - 1 }, (_, i) => seen(i + 1)).some(Boolean)
                ? 'supported'
                : 'hypothesis';
      assert.equal(pressureGroupStatus(n, rows), prior);
      count++;
    }
  }
  assert.equal(count, 65792);
});
