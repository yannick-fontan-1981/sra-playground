import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { pull } from '../src/gsa/transport/fess.ts';
import { hf } from '../src/gsa/transport/hf.ts';
import { mirror } from '../src/gsa/transport/rank.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { pullZoneDead } from '../src/gsa/transport/inverse-zones.ts';

function solve(strategy, level, flags = {}) {
  const w = new World(readGrid(boards[level - 1].split('\n')));
  const result = finish(
    { pull, hf }[strategy](w, resolveOptions({ strategy, nodes: 48000, mem: 256, ...flags })),
  );
  assert.equal(result.end, 'solved');
  assert.equal(replay(w.problem, result.route.commands).solved, true);
  return { moves: result.route.commands.length, pushes: result.route.actions.length, ...result.stats };
}
test('Pull FESS covers repeated reopenings in the same order as 8664be2', () => {
  const { nodes, stored, moves, pushes, extra } = solve('pull', 5);
  assert.deepEqual([nodes, stored, moves, pushes], [38434, 8981, 200, 47]);
  assert.ok(extra.reopens > 0);
});
test('HF can reach the requested pull target with all perimeter meetings disabled', () => {
  const { nodes, stored, moves, pushes, extra } = solve('hf', 1, { nodes: 18000, 'no-meet': true });
  assert.deepEqual(
    [extra.pull_nodes, extra.pull_stored, nodes, stored, moves, pushes],
    [6000, 2000, 8422, 1428, 323, 89],
  );
  assert.equal(extra.perimeter_candidate, undefined);
});
test('An exact successor takes precedence over the other pending HF candidate', () => {
  const { extra, moves, pushes } = solve('hf', 13);
  assert.deepEqual([extra.perimeter, moves, pushes], [1, 372, 98]);
});
test('Pull zone limits are inconclusive, and an enclosed wrong side is provable on an abstract line', () => {
  const line = new World(
    {
      edges: Array.from({ length: 6 }, (_, i) => [i === 0 ? -1 : i - 1, i === 5 ? -1 : i + 1]),
      opposite: [1, 0],
      start: { boxes: [2], player: 1 },
      goals: [4],
    },
    false,
  );
  const back = mirror(line),
    dist = assignment(back, back.goals, false).nearest;
  const state = { boxes: [4], player: 5 };
  assert.equal(pullZoneDead(back, state, dist, 0), false);
  assert.equal(pullZoneDead(back, state, dist, 32), true);
  assert.equal(pullZoneDead(back, { ...state, player: 1 }, dist, 32), false);
  const sol = finish(pull(line, resolveOptions({ strategy: 'pull', nodes: 32 })));
  assert.deepEqual(sol.route.commands, [2, 2]);
});
