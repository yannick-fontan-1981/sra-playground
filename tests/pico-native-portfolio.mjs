import test from 'node:test';
import assert from 'node:assert/strict';
import { thread } from '../scripts/transport-pool.mjs';
import { finish } from '../src/gsa/search-coordinator.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { Run } from '../src/gsa/transport/run.ts';
import { parallelPortfolio, portfolio, departures } from '../src/gsa/transport/portfolio.ts';
import { PortfolioState } from '../src/gsa/transport/portfolio-state.ts';
import { boards } from '../src/games/pico/levels.ts';

const w = new World(
  readGrid(['#########', '#       #', '#@ $ .  #', '#  $ .  #', '#       #', '#########']),
  false,
);
const cfg = resolveOptions({ mem: 128, nodes: 512, procs: 2, 'relay-trial': false });
function session(options, lanes, extra = {}) {
  let i = 0;
  const disposed = [];
  const group = new PortfolioState(
    w,
    options,
    { lanes, ...extra },
    { next: () => ++i, discard: (_, id) => disposed.push(id) },
    0,
  );
  return { group, disposed };
}
test(
  'Two real worker threads exchange certificates and their result replays in the original world',
  { timeout: 60000 },
  async () => {
    const board = new World(readGrid(boards[0].split('\n')));
    const created = [],
      stopped = [];
    const out = await parallelPortfolio(
      board,
      { ...cfg, mem: 512, nodes: 12000, t: 45 },
      {
        worker: (i) => {
          created.push(i);
          const port = thread(i),
            stop = port.terminate;
          port.terminate = () => {
            stopped.push(i);
            return stop();
          };
          return port;
        },
        lanes: ['macro', 'novelty', 'fa2', 'pull'],
        ceiling: 36000,
        maxCommands: 600,
      },
    );
    assert.deepEqual(created, [0, 1]);
    assert.deepEqual(stopped, [0, 1]);
    assert.equal(out.end, 'solved');
    assert.ok(replay(board.problem, out.route.commands).solved);
    const { memory, errors, exchange } = out.stats.details;
    assert.deepEqual(errors, []);
    assert.ok(memory.peak_held <= 512 * 1048576);
    assert.ok(exchange.proofs > 0);
  },
);
test('When memory fails, a new phase receives its own identity and a verified prefix', () => {
  const c = { ...cfg, t: 12, 'revive-root': true };
  const { group, disposed } = session(c, ['macro'], { seed: [4, 4, 4] });
  const lane = group.lanes.get('macro');
  const m = group.dispatch(lane, 0, 0);
  assert.equal(m.job.prefix, undefined);
  group.receive(lane, { id: m.id, outcome: new Run(w, c, 'macro').end('memory') }, 110);
  assert.deepEqual(disposed, [m.id]);
  assert.equal(group.choose(0, 129), undefined);
  const next = group.dispatch(group.choose(0, 130), 0, 130);
  assert.equal(next.job.phase, 1);
  assert.notEqual(next.id, m.id);
  assert.equal(next.job.prefix.length, 2);
  assert.equal(next.job.model.problem.start.player, w.start.boxes[0] + 1);
  assert.equal(group.memory.loans, 0);
});
test('A bridge alternates free goals and advances the tie-breaking phase only every two restarts', () => {
  const c = { ...cfg, t: 3, 'full-lane': true };
  const { group } = session(c, ['full']);
  const versions = [];
  for (let i = 0; i < 4; i++) {
    const lane = group.choose(0, i * 100);
    const m = group.dispatch(lane, 0, i * 100);
    versions.push([m.job.cfg['full-free'], m.job.phase]);
    group.receive(
      lane,
      { id: m.id, outcome: new Run(w, c, 'full').end(i === 0 || i === 3 ? 'exhausted' : 'memory') },
      i * 100 + 10,
    );
  }
  assert.deepEqual(versions, [
    [true, 0],
    [false, 0],
    [true, 0],
    [false, 1],
  ]);
  assert.ok(group.done);
});
test('All-finish releases the final waiting lane when its source is exhausted', () => {
  const r = finish(portfolio(w, { ...cfg, nodes: 1, 'all-finish': true }, { lanes: ['pull', 'toward'] }));
  assert.deepEqual(r.stats.details.errors, []);
  assert.notEqual(r.stats.details.portfolio.toward.end, 'stopped');
  assert.equal(r.stats.details.memory.tracked, 0);
});
test('A solved root must leave a destination and return by real commands', () => {
  const start = new World(readGrid(['######', '#@*  #', '#    #', '######']));
  const options = departures(start);
  assert.equal(options.length, 2);
  for (const p of options) assert.equal(replay(start.problem, p.prefix, true).solved, false);
  const r = finish(portfolio(start, { ...cfg, strategy: 'full' }));
  assert.ok(r.route.actions.length >= 2);
  assert.ok(replay(start.problem, r.route.commands, true)?.solved);
  assert.equal(replay(start.problem, r.route.commands), undefined);
  const closed = new World(readGrid(['#####', '#@*##', '#####']));
  assert.equal(finish(portfolio(closed, cfg)).end, 'unreachable');
});
test('A bounded plan cannot report an over-budget victory and a cancelled run starts no workers', async () => {
  const r = finish(portfolio(w, { ...cfg, strategy: 'fa2' }, { maxCommands: 1, refinement: 30 }));
  assert.equal(r.route, undefined);
  assert.equal(r.end, 'observed');
  const cancel = new AbortController();
  cancel.abort();
  const out = await parallelPortfolio(w, cfg, {
    worker: () => assert.fail('unexpected worker'),
    signal: cancel.signal,
  });
  assert.equal(out.end, 'canceled');
});
