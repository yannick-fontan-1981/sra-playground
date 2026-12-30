import test from 'node:test';
import assert from 'node:assert/strict';
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { readBoard } from '../src/games/pico/read.ts';
import { preparePlayback } from '../src/games/pico/planner.ts';
import { thread } from '../scripts/transport-pool.mjs';

function view({ frame, enginePerceptions }, experimental = false) {
  return { frame, enginePerceptions, experimental };
}

test('Manual solve distinguishes a blocked position from cancellation and an unproven cutoff', async () => {
  const game = createPicoBackend();
  const start = game.dispatch({ type: 'load', code: 'PICO', level: 1 });
  const blocked = view(game.dispatch({ type: 'action', actionId: 3 }));
  const signal = AbortSignal.abort();
  assert.deepEqual(await preparePlayback(blocked, { signal }), { status: 'budget' });
  assert.deepEqual(await preparePlayback(blocked), { status: 'deadlock' });
  const safe = game.dispatch({ type: 'undo' });
  assert.deepEqual(safe.frame, start.frame);
  assert.deepEqual(await preparePlayback(view(safe, true), { settings: { nodes: 1 } }), { status: 'budget' });
});

test(
  'Experimental player replays the complete 17th level in one FA2 search from pixels alone',
  { timeout: 120000 },
  async () => {
    const game = createPicoBackend();
    let obs = game.dispatch({ type: 'load', code: 'PICO', level: 17 });
    let evidence;
    const plan = await preparePlayback(view(obs, true), {
      worker: thread,
      observe: (o) => {
        evidence = o.stats.details;
      },
    });
    assert.equal(plan.status, 'solved');
    assert.deepEqual(Object.keys(evidence.portfolio), ['fa2']);
    assert.deepEqual(evidence.errors, []);
    assert.equal(plan.strategy, 'transport/fa2');
    assert.ok(plan.steps.length > 0 && plan.steps.length <= 600);
    for (const step of plan.steps) {
      assert.equal(obs.state, 'NOT_FINISHED');
      assert.ok(obs.availableActionIds.includes(step.action));
      obs = game.dispatch({ type: 'action', actionId: step.action });
      const actual = readBoard(obs).start;
      assert.equal(actual.player, step.player);
      assert.deepEqual(actual.boxes, step.boxes);
    }
    assert.equal(obs.levelsCompleted, 1);
    assert.equal(obs.state, 'WIN');
  },
);
