import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { projectionProgress } from '../../../../../src/sic/gsa-projection.ts';
import { relaySingleSteps, relayTransitionKey } from '../../../../../src/sic/observed-relay-plan.ts';
import { GsaActionLoop } from '../../../../../src/sic/gsa-action-loop.ts';
import { GsaPilot } from '../../../../../src/sic/gsa-pilot.ts';

for (const [center, x, y, buttons, mask, color] of [
  [520, 1, 64, [1, 2, 5], [[0, 0]], 3],
  [
    855,
    -64,
    -1,
    [3, 5, 2],
    [
      [0, 0],
      [1, 0],
    ],
    7,
  ],
  [
    1128,
    -1,
    64,
    [2, 4, 1],
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    9,
  ],
]) {
  const [walk, other, trigger] = buttons.map((i) => 'ACTION' + i);
  test('Projection, préfixe, coût et réfutation ' + center, () => {
    const far = center + 5 * x + 5 * y;
    const m = {
      floor: new Set([center, center + x, center + x + y, center + y, far, far + x]),
      water: new Set(),
      gates: [],
      plate: null,
      goals: [center + y, far + x],
      arms: [[x, y]],
      controls: [[{ action: walk, axis: -y }], [{ action: other, axis: x }]],
      capacity: [0, 0],
      trigger,
    };
    let state = { actors: [center + x + y, far], reflectors: [center], loads: [], supports: [] };
    const steps = [];
    for (const [actor, action] of [
      [0, walk],
      [0, trigger],
      [1, other],
    ]) {
      const t = relaySingleSteps(m, state).find((s) => s.actor === actor && s.action === action);
      assert(t, action);
      steps.push(t);
      state = t.after;
    }
    const solve = (model, budget) => projectionProgress('current', model, steps, 0, budget);
    const r = solve(m, 2);
    assert.equal(r.cost, 4);
    assert.equal(r.prefix, 2);
    assert(r.useful && r.trials.length === 2 && r.trials.every((c) => c.score > 0));
    assert.equal(solve(m, 1).useful, false);
    assert.equal(
      solve(
        {
          ...m,
          refutedTransitions: new Set([relayTransitionKey(steps[1].before, 0, trigger, steps[1].after)]),
        },
        4,
      ),
      undefined,
    );
    assert.equal(solve({ ...m, goals: [far, far + x] }, 4), undefined);
  });
  test('Choix avant SIC, ticket et retour ' + color, () => {
    const [a, b, c] = buttons.map((i) => ({ action_ref: 'ACTION' + i, data: {} }));
    const inputs = [a, b, c];
    const obs = (id, pos) => {
      const image = new Uint8Array(4096);
      for (const [i, j] of mask) image[center + pos * x + i * x + j * y] = color;
      return {
        level_epoch: 1,
        levels_completed: 0,
        observation_ref: 'o' + id,
        frame_hash: createHash('sha256').update(image).digest('hex'),
        available_action_refs: inputs.map((x) => x.action_ref),
      };
    };
    for (const mode of ['first', 'reset', 'refuted', 'ambiguous', 'protected']) {
      const loop = new GsaActionLoop('active', true, 'active', true, undefined, true, {});
      let i = 0,
        from = obs(0, 3);
      function apply(cmd, to, matched = null) {
        loop.first(from, inputs, 0, 8);
        loop.propose(from, inputs, 0, [cmd]);
        const next = obs(++i, to);
        loop.release(from, cmd, 't' + i, 0, 'test');
        const r = loop.returned(from, next, cmd, 't' + i, 0, matched);
        from = next;
        return r;
      }
      if (mode === 'ambiguous') {
        apply(a, 3);
        apply(b, 2);
      }
      apply(a, 2);
      apply(c, 1);
      apply(a, 1, mode === 'protected' ? true : null);
      const chosen = loop.first(from, inputs, Number(mode === 'reset'), 8);
      if (['ambiguous', 'reset', 'protected'].includes(mode)) {
        assert.equal(chosen, inputs);
        continue;
      }
      assert.deepEqual(chosen, [c]);
      assert.equal(loop.propose(from, inputs, 0, [b]), inputs);
      assert.equal(loop.propose(from, inputs, 0, [a, b]), inputs);
      assert.equal(loop.propose(from, inputs, 0, [a], true), inputs);
      assert.deepEqual(loop.propose(from, inputs, 0, [a]), [c]);
      const next = obs(++i, mode === 'refuted' ? 1 : 0);
      loop.release(from, c, 't' + i, 0, 'test');
      const r = loop.returned(from, next, c, 't' + i, 0, null);
      from = next;
      assert.equal(r.choice.lead.command, c.action_ref);
      assert.equal(r.ticket, 't4');
      assert.equal(r.effect, mode === 'refuted' ? 'still' : 'change');
      if (mode === 'refuted') assert.equal(loop.first(from, inputs, 0, 8), inputs);
    }
    const solo = new GsaPilot();
    assert.equal(solo.choose(obs(1, 2), inputs, 0, true), undefined);
  });
}
