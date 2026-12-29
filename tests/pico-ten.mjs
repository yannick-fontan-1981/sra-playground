import test from 'node:test';
import assert from 'node:assert/strict';
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { createTransportPortfolio } from '../src/sic/transport-portfolio.ts';

test('Native transport family earns ten successive credits from public frames offline', async (t) => {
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
  let family = createTransportPortfolio();
  for (let level = 1; level <= 10; level++) {
    let moves = 0;
    while (obs.level === level) {
      const o = snapshot();
      const inputs = o.available_action_refs.map((action_ref) => ({ action_ref, data: {} }));
      const p = await family.propose(o, obs.frame, inputs, 600 - moves);
      assert.equal(p?.status, 'proposed', 'level ' + level);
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
      family = createTransportPortfolio();
      family.restore(saved);
    }
    assert.equal(obs.level, level + 1);
    assert.equal(obs.levelsCompleted, level);
    t.diagnostic('Level ' + level + ' in ' + moves + ' actions');
  }
});
