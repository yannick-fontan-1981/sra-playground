import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { macro, novelty } from '../src/gsa/transport/macro.ts';
import { displacements } from '../src/gsa/transport/displacement.ts';
const board = (n) => new World(readGrid(boards[n - 1].split('\n')));
test('Individual and collective displacement are distinct signals', () => {
  for (const [level, state, one, any] of [
    [1, { player: 21, boxes: [13, 14, 18, 20, 25, 38] }, 16, 16],
    [3, { player: 20, boxes: [12, 13, 14, 19, 21, 25, 26] }, 0, 39],
  ]) {
    const w = board(level),
      pins = displacements(w)(state);
    const bits = (xs) => [...xs].reduce((sum, x) => sum + 2 ** w.goals.indexOf(x), 0);
    assert.deepEqual([bits(pins.single), bits(pins.all)], [one, any]);
  }
});
test('The second macro engine generates a verified route with different sink advisors', () => {
  const w = board(6);
  const { route, stats } = finish(macro(w, resolveOptions({ strategy: 'macro', nodes: 48000, mem: 256 })));
  assert.ok(replay(w.problem, route.commands).solved);
  assert.deepEqual(
    [route.commands.length, stats.extra.work_base, stats.extra.work_alternate, stats.extra.macro_alt_won],
    [339, 1024, 632, 1],
  );
});
test('Incremental planner replacement affects the existing frontier when restarts are disabled', () => {
  const w = board(1);
  const { stats, route } = finish(
    macro(
      w,
      resolveOptions({
        nodes: 18000,
        'macro-alt-plan': false,
        'plan4-init-exp': 3,
        'plan4-anytime-restart': false,
      }),
    ),
  );
  assert.deepEqual([stats.nodes, stats.extra.plan4_swap, route.commands.length], [8068, 2, 431]);
  assert.ok(replay(w.problem, route.commands).solved);
});
test('The novelty lane records access facts scoped to the feature cells', () => {
  const w = board(1);
  const { stats, route } = finish(novelty(w, resolveOptions({ strategy: 'novelty', nodes: 18000 })));
  assert.deepEqual(
    [stats.nodes, stats.stored, stats.extra.novel, route.commands.length],
    [9627, 1704, 2757, 315],
  );
  assert.ok(replay(w.problem, route.commands).solved);
});
