import test from 'node:test';
import assert from 'node:assert/strict';
import { jointAssignments } from '../src/sic/inner-voice-joint-assignments.ts';
import { projectCascade, jointControls } from '../src/sic/joint-cascade.ts';
import { groupFor, pressureAssignments, weighted } from '../src/sic/pressure-hypotheses.ts';
import type { RelayState } from '../src/sic/observed-relay-plan.ts';

test('separate goals cannot spend one support in different places', () => {
  const goals = [4, 9].map((slot) => ({
    id: 'held/' + slot,
    holds: (a: readonly number[]) => a[0] === slot,
  }));
  for (const one of goals) assert.equal(jointAssignments([[4, 9]], [], [one], 4).status, 'supported');
  assert.deepEqual(jointAssignments([[4, 9]], [], goals, 4), {
    status: 'conflict',
    first: 'held/9',
    visited: 2,
  });
  const spare = jointAssignments(
    [[4, 9], (a) => (a[0] === 4 ? [9] : [4])],
    [],
    goals.map((g, i) => ({ ...g, holds: (a) => a.includes([4, 9][i]!) })),
    4,
  );
  assert.ok(spare.status === 'supported');
  assert.deepEqual(spare.fixed, []);
  assert.deepEqual(
    spare.possible.map((p) => p.values),
    [
      [4, 9],
      [9, 4],
    ],
  );
});

test('a model that is missing, a bounded search and a real conflict have distinct outcomes', () => {
  const goals = [{ id: 'both', holds: (v: readonly number[]) => v[0] === v[1] }];
  const axes = [[1, 2]];
  assert.deepEqual(jointAssignments(axes, [(a) => (a[0] === 1 ? [1] : undefined)], goals, 10), {
    status: 'incomplete',
    reason: 'model',
    visited: 3,
  });
  assert.deepEqual(jointAssignments(axes, [[1, 2]], goals, 5), {
    status: 'incomplete',
    reason: 'budget',
    visited: 5,
  });
  assert.deepEqual(jointAssignments(axes, [[]], goals, 3), { status: 'conflict', visited: 2, first: null });
  const r = jointAssignments(axes, [[1, 2]], goals, 6);
  assert.ok(r.status === 'supported');
  assert.deepEqual(r.fixed, []);
  assert.deepEqual(r.possible[0], {
    values: [1],
    witness: [1, 1],
    counter: { state: [1, 2], failed: 'both' },
  });
  assert.deepEqual(r.possible[1], {
    values: [2],
    witness: [2, 2],
    counter: { state: [2, 1], failed: 'both' },
  });
});

test('two terminal outputs that depend on one uncertain signal cannot take opposite values for it', () => {
  const groups = [
    [
      { feeds: [0], truth: 1 },
      { feeds: [0], truth: 2 },
    ],
    [{ feeds: [1], truth: 1 }],
    [{ feeds: [1], truth: 2 }],
  ];
  assert.equal(projectCascade(1, groups, [1])?.status, 'supported');
  assert.equal(projectCascade(1, groups, [2])?.status, 'supported');
  const response = projectCascade(1, groups, [1, 2]);
  assert.ok(response?.status === 'conflict');
  assert.equal(response.first, 'output/2');
  assert.equal(jointControls(response, 's', 0, []), undefined);
  assert.equal(projectCascade(1, [[], ...groups.slice(1)], [1, 2]), undefined);
  assert.equal(projectCascade(1, groups, [1, 2], 1)?.status, 'incomplete');
});

test('a mandatory setting can be uncertain in every other respect', () => {
  const groups = [
    [
      { feeds: [0, 1], truth: 4 },
      { feeds: [0, 2], truth: 4 },
    ],
  ];
  const result = projectCascade(3, groups, [0]);
  assert.ok(result?.status === 'supported');
  assert.deepEqual(result.fixed, [{ index: 0, value: 1 }]);
  assert.deepEqual([...result.assignments.keys()].sort(), [3, 5, 7]);
  assert.ok(result.assignments.get(3)?.counter);
  assert.equal(result.assignments.get(7)?.counter, undefined);
  assert.deepEqual(jointControls(result, 'seen', 0, [])?.required, [0]);
  assert.deepEqual(jointControls(result, 'seen', 1, [])?.required, []);
  assert.deepEqual(jointControls(result, 'seen', 0, ['0:0'])?.required, []);
  assert.deepEqual(jointControls(result, '', 0, [])?.required, []);
});

test('joint projection and direct thresholds agree on all sets of up to five marked roles', () => {
  let cases = 0;
  for (let size = 2; size <= 5; size++) {
    const sites = Array.from({ length: size }, (_, i) => i * 7 + 1);
    const scene = (mask: number): RelayState => ({
      actors: sites.filter((_, i) => (mask >> i) & 1),
      loads: [],
      reflectors: [],
      supports: [],
    });
    for (let occupied = 0; occupied < 1 << size; occupied++)
      for (const open of [true, false]) {
        const group = groupFor(sites, scene(occupied), open, 'f');
        if (!group) continue;
        const result = pressureAssignments(group);
        assert.ok(result?.status === 'supported');
        const possible: number[] = [],
          robust: number[] = [];
        for (let target = 0; target < 1 << size; target++) {
          const state = scene(target);
          const outcomes = group.live.map(
            (r) => r.sites.filter((c) => weighted(state, c)).length >= r.count !== !!r.inverse,
          );
          if (outcomes.some(Boolean)) possible.push(target);
          if (outcomes.every(Boolean)) robust.push(target);
          cases++;
        }
        const mask = (t: { values: number[] }) => t.values.reduce((s, b, i) => s | (b << i), 0);
        assert.deepEqual(
          result.possible.map(mask).sort((a, b) => a - b),
          possible,
        );
        assert.deepEqual(
          result.possible
            .filter((p) => !p.counter)
            .map(mask)
            .sort((a, b) => a - b),
          robust,
        );
      }
  }
  assert.ok(cases > 2500);
});
