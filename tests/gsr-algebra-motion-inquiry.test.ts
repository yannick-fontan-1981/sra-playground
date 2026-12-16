import test from 'node:test';
import assert from 'node:assert/strict';
import { reachableContrast, worthOpeningInquiry } from '../src/sic/motion-inquiry.ts';
import { motionVariant } from '../src/sic/visible-motion-experiments.ts';
import type { RelayModel, RelayState } from '../src/sic/observed-relay-plan.ts';

test('M03 — opening an inquiry must justify interrupting ordinary work', () => {
  for (const size of [2, 3, 4, 7, 8, 11]) {
    const removed = Math.ceil(size / 2);
    assert.equal(worthOpeningInquiry({ size, removed, gain: 0 }), true);
    assert.equal(worthOpeningInquiry({ size, removed: removed - 1, gain: 0 }), false);
    assert.equal(worthOpeningInquiry({ size, removed: 1, gain: 1 }), true);
  }
});

for (const axis of [1, -64])
  test('M03 — a common preparation precedes the first reachable disagreement along ' + axis, () => {
    const initial = axis === 1 ? 65 : 400;
    const path = Array.from({ length: 5 }, (_, i) => initial + i * axis);
    const start: RelayState = { actors: [initial], loads: [path[3]!], supports: [], reflectors: [] };
    const action = axis === 1 ? 'next' : 'upward';
    const model: RelayModel = {
      floor: new Set(path),
      water: new Set(),
      gates: [],
      plate: null,
      goals: [path[4]!],
      arms: [],
      controls: [[{ action, axis }]],
      capacity: [0],
      trigger: '',
    };
    const q: Parameters<typeof reachableContrast>[0] = {
      source: 'scene',
      start,
      active: 0,
      roles: [['walk', 'push']],
      goals: model.goals,
      sites: [],
      actions: [action],
      remaining: 3,
      project: (_, role) => motionVariant(model, [role]),
    };
    const plan = reachableContrast(q)!;
    assert.equal(plan.cost, 3);
    assert.equal(plan.removed, 1);
    assert.deepEqual(
      plan.steps.map((s) => s.before.loads[0]),
      [path[3], path[3], path[3]],
    );
    assert.equal(plan.steps.at(-1)!.after.loads[0], path[4]);
    for (const change of [
      { remaining: 2 },
      { active: 1 },
      { source: '' },
      { actions: [] },
      { sites: [path[2]!] },
      { sites: [path[3]!] },
      { goals: [initial] },
      { roles: [['walk', 'walk']] as typeof q.roles },
    ]) {
      assert.equal(reachableContrast({ ...q, ...change }), undefined);
    }
    assert.deepEqual(start.loads, [path[3]]);
    assert.deepEqual(q.roles, [['walk', 'push']]);
  });
