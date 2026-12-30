import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { RelayBank } from '../src/gsa/transport/relay-store.ts';
import { RelayObserver } from '../src/gsa/transport/relay-observer.ts';
import { fa2 } from '../src/gsa/transport/fa2.ts';
import { describe } from '../src/gsa/transport/interchange.ts';
import { shorten } from '../src/gsa/transport/refinement.ts';

function solve(level, options = {}) {
  const w = new World(readGrid(boards[level - 1].split('\n')));
  const cfg = resolveOptions({ strategy: 'fa2', nodes: 48000, mem: 512, ...options });
  const { route, stats } = finish(fa2(w, cfg));
  assert.ok(replay(w.problem, route.commands).solved);
  return { w, route, stats };
}
test('The event search reproduces the stage-gated expansion trace under bounded edge windows', () => {
  const { stats, route } = solve(1);
  assert.deepEqual(
    [stats.nodes, stats.stored, stats.extra.cells, route.commands.length],
    [2873, 2874, 23, 462],
  );
  assert.ok(stats.extra.hall_adjusted > 0 && stats.extra.advisor_dead > 0 && stats.extra.refills > 0);
});
test('The FA2 streams alternate with the fixed searches until an independently planned stream wins', () => {
  const { w, stats, route } = solve(1, { 'fa2-lane-solo': true });
  const report = describe('ring', w, { end: 'solved', route, stats });
  const recorder = report.stats.portfolio.fa2;
  assert.deepEqual([report.stats.stored, recorder.stored], [1024, 2048]);
  assert.deepEqual(
    [report.solved, report.nodes_expanded, recorder.end, recorder.nodes],
    [true, 3071, 'timeout', 2048],
  );
  assert.deepEqual(
    [recorder.extra.fa2_fest_end, recorder.extra.fa2_p4_end],
    ['fa2: festival plan incomplete', 'fa2: plan4 incomplete'],
  );
  const e = stats.extra;
  assert.deepEqual(
    [stats.nodes, stats.stored, e.winner_nodes, stats.details.fa2_won],
    [2048, 2048, 1023, 'stream:b'],
  );
  assert.deepEqual(
    [e.fa2_v2_nodes, e.fa2_stream_b_nodes, e.winner, route.commands.length],
    [2048, 1023, 3, 347],
  );
});
test('A single experimental event lane reduces the seventeenth route under 600 commands within its remaining work allowance', () => {
  const { w, route, stats } = solve(17);
  assert.deepEqual([route.commands.length, route.actions.length, stats.nodes], [838, 181, 3816]);
  const result = finish(shorten(w, route, { target: 420, budget: 48000 - stats.work }));
  assert.ok(result.expanded + stats.work <= 48000);
  assert.ok(result.route.commands.length <= 600);
  assert.equal(result.route.commands.length, 494);
  assert.ok(replay(w.problem, result.route.commands).solved);
});
test('When refinement is stopped the exact original route remains available', () => {
  const w = new World(readGrid(['#######', '#@ $. #', '#######']));
  const { route } = finish(fa2(w, resolveOptions({ strategy: 'fa2', nodes: 64 })));
  const r = finish(shorten(w, route, { target: 0, budget: 32, stopped: () => true }));
  assert.equal(r.expanded, 0);
  assert.strictEqual(r.route, route);
});

test('Posting consumes walk marks only within that FA2 expansion', () => {
  const w = new World(readGrid(boards[1].split('\n')));
  const cfg = resolveOptions({
    strategy: 'fa2',
    nodes: 512,
    mem: 512,
    'revive-root': true,
    'revive-root-first': 16,
    'relay-fa2': true,
  });
  const bank = new RelayBank(w, cfg);
  const result = finish(fa2(w, cfg, { observer: new RelayObserver(bank) }));
  assert.equal(result.stats.work, 512);
  assert.deepEqual(
    bank.boards.map((b) => [b.post.expanded, b.post.on, b.commands.length]),
    [
      [16, 2, 33],
      [32, 3, 74],
      [256, 5, 143],
    ],
  );
  for (const b of bank.boards) assert.ok(replay(w.problem, b.commands));
});
