import assert from 'node:assert/strict';
import test from 'node:test';
import { search } from '../src/gsa/portfolio.ts';
import { transport as cargo } from '../src/gsa/static-transport.mjs';
import { transport, flow } from '../src/gsa/transport.mjs';
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { board } from '../src/games/pico/board.ts';
import { readBoard } from '../src/games/pico/read.ts';
import { planPushes } from '../src/gsa/push-portfolio.ts';

test('Native PICO opening, undo and raster-based plan', () => {
  const game = createPicoBackend();
  const root = game.dispatch({ type: 'load', code: 'PICO' });
  assert.equal(root.levelCount, 20);
  assert.equal(root.frame.length, 64);
  game.dispatch({ type: 'action', actionId: 1 });
  assert.deepEqual(game.dispatch({ type: 'undo' }).frame, root.frame);
  const b = readBoard(root);
  const plan = planPushes(b, b.start);
  assert.equal(plan.status, 'solved');
  let obs = root;
  for (const actionId of plan.moves) obs = game.dispatch({ type: 'action', actionId });
  assert.equal(obs.level, 2);
  assert.equal(obs.levelsCompleted, 1);
  assert.equal(obs.frames.at(-1), obs.frame);
  assert.deepEqual(obs.frameDurationsMs, [400, 0]);
});

test('Same support constraint on GSA coordinates, with a walking budget', () => {
  const floor = new Set([65, 66, 67, 68]);
  const run = (n) => cargo(floor, 65, [67], [68], n, 100, 3, { portfolio: true });
  assert.deepEqual(run(2).path, [1, 1]);
  assert.equal(run(1).path, undefined);
  assert.equal(cargo(floor, 66, [65], [68], 10, 100, 3, { portfolio: true }).bound, Infinity);
});

test('Irreversible transfer requires aligning two carriers before the link fires', () => {
  const scene = {
    n: 2,
    s: 1,
    carriers: [0, 1].map((first) => ({ first, size: 1, lo: 1, hi: 3, y: first })),
    links: [{ from: 0, to: 1, x: 2 }],
    goals: [{ k: 1, want: 7 }],
  };
  const state = { x: [1, 3], slots: [7, 0] };
  const plan = transport(scene, state, 2, { portfolio: true });
  assert.equal(plan.steps.length, 2);
  assert.deepEqual(plan.steps.reduce((s, m) => flow(scene, s, m).state, state).slots, [0, 7]);
  assert.equal(transport(scene, state, 1, { portfolio: true }), undefined);
});

test('Order of independent prerequisites is irrelevant, consumption is observable', () => {
  const model = {
    key: String,
    solved: (s) => s === 4,
    scores: (s) => [s === 3 ? 0 : 2, 0],
    *successors(s) {
      if (s === 3) yield ['commit', 4];
      if (!(s & 1)) yield ['authorize', s | 1];
      if (!(s & 2)) yield ['reserve', s | 2];
    },
  };
  assert.equal(search(model, 0, 1).status, 'budget');
  const { actions } = search(model, 0);
  assert.equal(actions.at(-1), 'commit');
  assert.deepEqual(actions.slice(0, -1).sort(), ['authorize', 'reserve']);
  assert.equal(search({ ...model, scores: () => null }, 0).status, 'exhausted');
});

test('A mutually frozen group cannot make a first push even with four reachable goals', () => {
  const b = board('########\n#@     #\n# .  . #\n#  $$  #\n#  $$  #\n# .  . #\n#      #\n########');
  assert.deepEqual(planPushes(b, b.start), { status: 'exhausted', expanded: 0 });
});
