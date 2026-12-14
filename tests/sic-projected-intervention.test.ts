import test from 'node:test';
import assert from 'node:assert/strict';
import { observeIntervention, projectIntervention } from '../src/sic/selective-dependence.ts';
import { peerChange, peerExperiment } from '../src/sic/visible-peer-change.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';

test('the same local transfer supports both directions and zero, never wraps or changes the requested role', () => {
  let cases = 0;
  for (let n = 4; n <= 10; n++)
    for (let input = 0; input < n; input++)
      for (let effect = 0; effect < n; effect++)
        for (let target = 0; target < n; target++) {
          if (effect === target) continue;
          const from = Array.from({ length: n }, (_, i) => (i === effect || i === target ? 8 : 3));
          const to = from.slice();
          to[effect] = 3;
          const fact = observeIntervention('a', 'b', 'turn', from, to)!;
          const next = target - effect + input;
          const proposal = projectIntervention(fact, input, target);
          if (next < 0 || next >= n || to[next] !== from[input]) assert.equal(proposal, undefined);
          else assert.deepEqual(proposal, { input, effect, offset: effect - input, nextInput: next, target });
          cases++;
        }
  assert.equal(
    cases,
    Array.from({ length: 7 }, (_, k) => k + 4).reduce((s, n) => s + n * n * (n - 1), 0),
  );
  const f = observeIntervention('a', 'b', 'turn', [3, 8, 3, 8], [3, 3, 3, 8])!;
  for (const i of [-1, 0.2, 4, NaN, Infinity]) {
    assert.equal(projectIntervention(f, i, 3), undefined);
    assert.equal(projectIntervention(f, 0, i), undefined);
  }
  assert.equal(projectIntervention(f, 0, 1), undefined);
  assert.equal(projectIntervention(f, 0, 2), undefined);
  assert.equal(projectIntervention({ ...f, axis: 0 }, 0, 3), undefined);
  assert.equal(projectIntervention({ ...f, from: [2, 8, 3, 8] }, 0, 3), undefined);
  assert.equal(projectIntervention({ ...f, after: 'a' }, 0, 3), undefined);
});

const line = (inks: number[]) => {
  const rows = Array.from({ length: 48 }, () => Array(48).fill(5));
  for (const [i, v] of inks.entries()) for (let y = 16; y < 21; y++) rows[y].fill(v, 3 + i * 10, 8 + i * 10);
  return rows;
};
const measure = (rows: number[][], revision: number) =>
  measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: String(revision),
      level: 1,
      levels_completed: 0,
      state: 'NOT_FINISHED',
      available_action_refs: ['ACTION6'],
    },
    revision,
  );

test('one public image, two previous effects, no transfer from an unrelated ticket or a second change', async () => {
  const next = line([3, 3, 3, 8]);
  const a = await measure(next, 2);
  const cmd = { action_ref: 'ACTION6' as const, data: { x: 5, y: 18 } };
  for (const effect of [0, 1]) {
    const first = line(effect === 0 ? [8, 3, 3, 8] : [3, 8, 3, 8]);
    const b = await measure(first, 1);
    const source = peerChange(b, a, cmd, first, next)!;
    const event = { before: b.observation_ref, after: a.observation_ref, command: 'ACTION6:5,18' };
    const r = peerExperiment(source, a, next, event).evaluation;
    assert.equal(r.selected?.edit.action, effect === 0 ? 'ACTION6:35,18' : 'ACTION6:25,18');
    assert.equal(r.dependence?.predicts.axis, 3);
    assert.equal(r.dependence?.predicts.protect, effect);
    assert.equal(r.dependence?.projection.offset, effect);
    for (const bad of [undefined, { ...event, command: 'ACTION6:6,18' }, { ...event, before: 'another' }])
      assert.equal(peerExperiment(source, a, next, bad).evaluation.selected, undefined);
    assert.equal(peerExperiment(source, a, first, event).evaluation.selected, undefined);
    const noisy = next.map((r) => r.slice());
    noisy[0][0] = 8;
    assert.equal(peerChange(b, await measure(noisy, 2), cmd, first, noisy), undefined);
    assert.equal(peerChange(b, a, cmd, first, line([3, 3, 8, 8])), undefined);
    assert.equal(peerChange(b, { ...a, level_epoch: a.level_epoch + 1 }, cmd, first, next), undefined);
  }
});
