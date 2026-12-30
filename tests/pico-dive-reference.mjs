import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { dive, peel, maxPeel } from '../src/gsa/transport/dive.ts';
const board = (n) => new World(readGrid(boards[n - 1].split('\n')));
test('Separated inverse axes agree with 8664be2 on position counts, order and path lengths', () => {
  for (const [crowd, limits] of [
    [false, [704, 4429, 884, 199]],
    [true, [746, 5025, 868, 191]],
  ]) {
    const w = board(17);
    const { stats, route } = finish(
      dive(w, resolveOptions({ strategy: 'dive', nodes: 18000, 'dive-pair': false, 'dive-a': crowd })),
    );
    assert.deepEqual([stats.nodes, stats.stored, route.commands.length, route.actions.length], limits);
    assert.equal(replay(w.problem, route.commands).solved, true);
  }
});
test('Two interleaved searches retain independent queues and can be stopped between grants', () => {
  const w = board(1),
    cfg = resolveOptions({ strategy: 'dive', nodes: 48000 });
  const lease = { bytes: 32 * 1048576, mail: [] };
  let stop = false;
  const job = dive(w, cfg, { lease, stopped: () => stop });
  let p = job.next();
  assert.equal(p.value.expanded, 1024);
  const first = p.value.stored;
  p = job.next();
  assert.equal(p.value.expanded, 2048);
  assert.ok(p.value.stored > first && p.value.stored <= lease.bytes);
  stop = true;
  assert.equal(finish(job).end, 'canceled');
  const { route, stats } = finish(dive(w, cfg));
  assert.deepEqual(
    [stats.extra.slot, stats.extra.work_base, stats.extra.work_crowd, route.commands.length],
    [1, 11264, 11232, 257],
  );
  assert.ok(replay(w.problem, route.commands).solved);
});
test('Peel layers ignore the starting positions when deciding which items can be extracted', () => {
  const line = new World(
    {
      edges: Array.from({ length: 8 }, (_, i) => [i === 0 ? -1 : i - 1, i === 7 ? -1 : i + 1]),
      opposite: [1, 0],
      start: { boxes: [0, 1, 2, 3], player: 4 },
      goals: [4, 5, 6, 7],
    },
    false,
  );
  assert.deepEqual([...peel(line)], [-1, -1, -1, -1, 0, 1, 2, 3]);
  assert.equal(maxPeel(line), 3);
});
