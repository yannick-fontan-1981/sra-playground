import test from 'node:test';
import assert from 'node:assert/strict';
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { createTransportPortfolio } from '../src/sic/transport-portfolio.ts';

import { policies } from '../src/gsa/feature-search.ts';
import { planPushes } from '../src/gsa/push-portfolio.ts';

async function campaign(t, strategy, count) {
  const forced =
    strategy === 'auto'
      ? undefined
      : async (scene) => {
          // Leave time for both HF phases before the inverse frontier solves the opening.
          const limit = strategy === 'hf' ? 18000 : 60000;
          const plan = planPushes(scene, scene.start, limit, strategy);
          assert.equal(plan.status, 'solved', strategy);
          assert.ok(plan.moves.length <= 600);
          for (const mode of strategy === 'features' ? policies : [strategy])
            assert.ok(plan.stats[mode] > 0, mode);
          return plan;
        };
  t.mock.method(globalThis, 'fetch', () => assert.fail('unexpected network request'));
  const game = createPicoBackend();
  let obs = game.dispatch({ type: 'load', code: 'PICO', level: 1 }),
    revision = 0;
  const snapshot = () => ({
    available_action_refs: obs.availableActionIds.map((id) => 'ACTION' + id),
    observation_ref: 'frame/' + revision,
    level_epoch: obs.level,
    levels_completed: obs.levelsCompleted,
    state: obs.state,
  });
  let family = createTransportPortfolio(forced);
  for (let level = 1; level <= count; level++) {
    let moves = 0;
    while (obs.levelsCompleted < level) {
      const o = snapshot();
      const inputs = o.available_action_refs.map((action_ref) => ({ action_ref, data: {} }));
      const p = await family.propose(o, obs.frame, inputs, 600 - moves);
      assert.equal(p?.status, 'proposed', 'level ' + level);
      if (strategy === 'auto') assert.ok(['least-actions', 'compact-meet'].includes(p.strategy));
      else assert.equal(p.strategy, strategy);
      assert.ok(p.actions.length >= 1 && p.actions.length <= 16);
      for (const [i, cmd] of p.actions.entries()) {
        const before = snapshot(),
          rows = obs.frame;
        assert.ok(family.before(p, i, { frame_rows: rows }).admitted);
        obs = game.dispatch({ type: 'action', actionId: Number(cmd.action_ref.slice(6)) });
        moves++;
        revision++;
        const after = snapshot();
        const check = family.after(p, i, before, after, rows, obs.frame);
        assert.ok(check.matched);
        family.record(before, after, cmd, rows, obs.frame, p, i);
        if (check.seal_prefix) break;
      }
      const saved = family.state();
      family = createTransportPortfolio(forced);
      family.restore(saved);
    }
    assert.equal(obs.level, Math.min(level + 1, obs.levelCount));
    if (level === obs.levelCount) assert.equal(obs.state, 'WIN');
    assert.equal(obs.levelsCompleted, level);
    t.diagnostic(strategy + ' level ' + level + ' in ' + moves + ' actions');
  }
}

test('Native transport family earns twenty successive credits from public frames offline', (t) =>
  campaign(t, 'auto', 20));

test('Feature queues earn the first ten credits without the compact engine', (t) =>
  campaign(t, 'features', 10));

for (const policy of policies) test('Opening with ' + policy + ' selected', (t) => campaign(t, policy, 1));
