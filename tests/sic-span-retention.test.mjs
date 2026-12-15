import assert from 'node:assert/strict';
import test from 'node:test';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { createSicVerifyCombinedMarks } from '../src/sic/staged-marks.ts';

test('an unreadable preview revokes the previous intervention and leaves a restorable native state', () => {
  const owner = createSicVerifyCombinedMarks();
  const rows = Array.from({ length: 32 }, () => Array(32).fill(5));
  const before = { observation_ref: 'a', level_epoch: 1, levels_completed: 0 };
  const after = { ...before, observation_ref: 'b' };
  const beam = { x: 2, y: 4, w: 3, h: 2 };
  const pose = { ...beam, x: 1, valid: true, box: [4, 16, 15, 23] };
  const layout = { slots: [], pitch: 4, validPaint: 2, h: 2 };
  const intervention = {
    before: 'prior',
    after: 'a',
    axis: 0,
    command: 'ACTION4',
    from: [0, 3, 2],
    to: [1, 3, 2],
  };
  const span = { plan: [beam], placed: 0, refs: ['a'], epoch: 1, layout, intervention };
  const step = { kind: 'align', action: 'ACTION4', beam };
  owner.record(before, after, { action_ref: step.action, data: {} }, rows, rows, { span, step, pose }, 0, []);
  const saved = retainNativeJson(owner.state());
  assert.equal(saved.planning.intervention, null);
  assert.equal(saved.planning.stopped, true);
  const restored = createSicVerifyCombinedMarks();
  restored.restore(saved);
  assert.deepEqual(restored.state(), saved);
});
