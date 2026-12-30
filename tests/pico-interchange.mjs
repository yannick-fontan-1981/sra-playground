import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { collectHeap, thread } from '../scripts/transport-pool.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { finish } from '../src/gsa/search-coordinator.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid, decodeRoute } from '../src/gsa/transport/collection.ts';
import { prepareFiles, fileReporter, describe } from '../src/gsa/transport/interchange.ts';
import { Run } from '../src/gsa/transport/run.ts';
import { EventOrder } from '../src/gsa/transport/placement.ts';
import { readTargets } from '../src/gsa/transport/hub-io.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { portfolio } from '../src/gsa/transport/portfolio.ts';
import { boards } from '../src/games/pico/levels.ts';

function sandbox() {
  const files = new Map(),
    log = [];
  return {
    log: (s) => log.push(s),
    events: log,
    read: (path) => files.get(path),
    write: (path, s) => files.set(path, s),
    append: (path, s) => files.set(path, (files.get(path) ?? '') + s),
  };
}
const game = new World(readGrid(boards[0].split('\n')));
function search(io, opts) {
  const cfg = resolveOptions({ mem: 128, nodes: 100, ...opts });
  const data = prepareFiles(game, cfg, io);
  const out = finish(portfolio(game, cfg, { ...data, report: fileReporter(game, cfg, io, data) }));
  return describe('trial', game, out);
}

test('Strata export and TFWD diagnostics preserve component, board and plan under a round trip', () => {
  const io = sandbox();
  const r = search(io, {
    strategy: 'hub-strata',
    'hub-strata-dump': 'clusters',
    'hub-strata-plans': 'plans',
  });
  assert.equal(r.solved, false);
  assert.equal(r.nodes_expanded, 100);
  const rows = readTargets(game, io.read('clusters'));
  assert.ok(rows.length > 3);
  assert.match(rows[0].header, /^HUB strata=base k=0 sig=0 /);
  assert.ok(rows.some((r) => r.header.startsWith('HUB strata=v1')));
  for (const [i, row] of rows.entries()) {
    const doc = JSON.parse(io.read('plans.' + i + '.json'));
    const plan = EventOrder.read(game, doc);
    assert.equal(doc.P, null);
    assert.ok(doc.E.every((e) => e.length === 2));
    assert.deepEqual(
      plan.entries
        .slice(0, game.goals.length)
        .map((e) => e.to)
        .sort(),
      row.target.state.boxes.slice().sort(),
    );
  }
  const probe = search(io, {
    strategy: 'tfwd',
    'target-file': 'clusters',
    'target-index': 0,
    'hub-line': 'chain',
  });
  assert.equal(probe.solved, false);
  assert.match(io.events[0], /^HUBWALLDIFF 0$/);
  const summary = JSON.parse(io.events[1].slice(5));
  assert.equal(summary.header, rows[0].header);
  assert.equal(probe.nodes_expanded, summary.expanded);
  assert.match(io.read('chain'), /^; 1 depth=0 id=\d+\n/);
  assert.throws(
    () => search(io, { strategy: 'tfwd', 'target-file': 'clusters', 'target-index': rows.length }),
    /target-index/,
  );
});

test('Fourth planner output is produced before fallback, can be read back and cannot authorize a win', () => {
  const io = sandbox();
  const out = search(io, { strategy: 'macro', 'plan4-out': 'events' });
  assert.equal(out.nodes_expanded, 100);
  const plan = JSON.parse(io.read('events'));
  assert.ok(plan.E.length >= game.goals.length);
  assert.ok(plan.E.every((e) => e.length === 2));
  assert.equal(plan.P, null);
  assert.equal(search(io, { strategy: 'macro', 'plan-file': 'events' }).solved, false);
  io.write('events', JSON.stringify({ ...plan, W: 0 }));
  assert.throws(() => search(io, { strategy: 'macro', 'plan-file': 'events' }), /Invalid plan/);
});

test('An isolated worker can collect and measure memory without a process-wide GC flag', async (t) => {
  await collectHeap();
  const worker = thread(1);
  t.after(() => worker.terminate());
  const response = await new Promise((resolve, reject) => {
    worker.onerror = ({ message }) => reject(new Error(message));
    worker.onmessage = ({ data }) => resolve(data);
    worker.postMessage({ id: 0, collect: true });
  });
  assert.equal(response.id, 0);
  assert.equal(response.error, undefined);
  assert.ok(Number.isFinite(response.measured) && response.measured >= 0);
});

test('Native command line searches in a worker, replays a solution and flushes both V8 profiles', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'gsa cli '));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const path = join(folder, 'A World_2.xsb');
  const rows = ['#######', '#@ $ .#', '#######'];
  writeFileSync(path, '; synthetic\n' + rows.join('\n'));
  const script = fileURLToPath(new URL('../scripts/solve-transport.mjs', import.meta.url));
  function invoke(...args) {
    return spawnSync(process.execPath, [script, ...args, path, '1'], {
      cwd: folder,
      env: { ...process.env, SOKSOLV_FUSEPROF: 'out/tripped' },
      encoding: 'utf8',
      timeout: 30000,
    });
  }
  const data = invoke(
    '-strategy',
    'full',
    '-nodes',
    '200',
    '-mem',
    '64',
    '-cpuprofile',
    'out/cpu',
    '-memprofile',
    'out/heap',
    '-memtrace',
    'out/stats',
  );
  assert.equal(data.status, 0, data.stderr);
  assert.equal(existsSync(join(folder, 'out/tripped')), false);
  const result = JSON.parse(data.stdout),
    p = readGrid(rows);
  assert.equal(result.level, 'a-world-1');
  assert.equal(result.moves, 3);
  assert.equal(result.pushes, 2);
  assert.ok(replay(p, decodeRoute(p, result.solution)).solved);
  const read = (name) => JSON.parse(readFileSync(join(folder, 'out', name), 'utf8').split('\n')[0]);
  assert.ok(read('cpu').nodes.length > 0);
  assert.ok(read('heap').head);
  assert.ok(read('stats').memory);
  const bad = invoke('-strategy', 'nonexistent');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Unknown engine/);
  assert.equal(bad.stdout, '');
});

test('Joined paths preserve the full diagnostic witness and stop play on the first win', () => {
  const w = new World(readGrid(['#######', '#     #', '#@$.  #', '#     #', '#######']));
  const [x] = w.start.boxes;
  const y = w.next(x, 3),
    z = w.next(y, 3);
  const run = new Run(w, resolveOptions({}), 'novelty');
  const outcome = run.win([
    { from: x, dir: 3 },
    { from: y, dir: 3 },
    { from: z, dir: 2 },
  ]);
  assert.deepEqual(outcome.route.commands, [4]);
  assert.ok(replay(w.problem, outcome.route.commands).solved);
  const witness = outcome.route.witness.commands;
  assert.equal(replay(w.problem, witness), undefined);
  const report = describe('joined', w, outcome);
  assert.equal(report.moves, 7);
  assert.equal(report.playable_moves, 1);
  assert.equal(report.playable_pushes, 1);
  assert.equal(report.pushes, 3);
  assert.equal(decodeRoute(w.problem, report.solution), undefined);
  assert.deepEqual(decodeRoute(w.problem, report.solution, false, 'witness'), witness);
  assert.equal(decodeRoute(w.problem, report.solution + 'LLL', false, 'witness'), undefined);
});
