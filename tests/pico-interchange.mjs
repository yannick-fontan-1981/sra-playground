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
import { diagnosticSettings } from '../src/gsa/transport/diagnostics.ts';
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
function search(io, opts, env = {}) {
  const cfg = resolveOptions({ mem: 128, nodes: 100, ...opts });
  const data = prepareFiles(game, cfg, io);
  data.diagnostics = diagnosticSettings(env);
  const out = finish(portfolio(game, cfg, { ...data, report: fileReporter(game, cfg, io, data) }));
  return describe('trial', game, out);
}

test('Planner and dive diagnostics follow actual queue choices and remain opt-in', () => {
  const macro = sandbox();
  const opts = {
    strategy: 'macro',
    'macro-alt-plan': false,
    'plan4-exp': 500,
    'plan4-init-exp': 450,
    nodes: 500,
  };
  search(macro, opts, { P4DBG: '1', P4TRACE: '1' });
  assert.equal(macro.events.filter((x) => x.startsWith('T ')).length, 27);
  assert.deepEqual(macro.events.slice(0, 3), [
    ' U103 dbg onbase 0 onelim 0 exp 0 nb 6 free 6 elim 1 unreach 1 sinks false',
    ' dbg onbase 0 onelim 0 exp 1 nb 6 free 6 elim 1 unreach 0 sinks true',
    'T 2 R par 0 3,4->2,3 E w=0 cell=0',
  ]);
  const dive = sandbox();
  search(dive, { strategy: 'dive', 'dive-pair': false, nodes: 750 }, { DIVE_DEBUG: '1' });
  assert.equal(dive.events.length, 1119);
  assert.equal(dive.events[0], 'free id=12 u=4 on=5 revh=2 pre=0 dist=1 depth=1 exp=1');
  assert.equal(dive.events.filter((x) => x.startsWith('ret ')).length, 399);
  const silent = sandbox();
  search(silent, opts);
  assert.deepEqual(silent.events, []);
});
test('Isolated hub generation exports the actual ranked positions and directional reach counts', () => {
  const io = sandbox();
  const out = search(
    io,
    {
      strategy: 'hub-gen',
      nodes: 450,
      'hub-gen-only': true,
      'lane-revive': false,
    },
    { HUBGEN_DUMP: 'top' },
  );
  assert.equal(out.solved, false);
  assert.equal(out.reason, 'hub ended');
  const ranking = out.stats.portfolio['hub-gen-fwd'].extra;
  assert.equal(ranking.hubgen_gen_expanded, 450);
  assert.equal(ranking.hubgen_scanned, 517);
  assert.deepEqual(ranking.hubgen_tier_seen, [123, 186, 0, 208, 0]);
  assert.equal(ranking.hubgen_eligible, 416);
  assert.equal(ranking.hubgen_hubs.length, 5);
  assert.ok(ranking.hubgen_hubs.every((h) => typeof h.reach_feasible === 'boolean'));
  const dump = io.read('top');
  assert.match(dump, /^BEST\n/);
  assert.equal(dump.match(/^HUB$/gm).length, 5);
  assert.match(dump, /[a-z]/);
  assert.equal(io.events.length, 0);
});

test('A time slice retains the approach budget across the four Festival rankings', () => {
  for (const [festx, stored] of [
    ['B', 144],
    ['D', 143],
    ['E', 143],
    ['F', 144],
  ]) {
    const out = search(sandbox(), {
      strategy: 'hub-pull',
      trace: true,
      festx,
      nodes: 500,
      'no-meet': true,
      'hub-race': false,
      'lane-revive': false,
      'festb-unit': 20000,
    });
    const back = out.stats.portfolio['hub-pull'],
      fwd = out.stats.portfolio['hub-pull-fwd'];
    assert.deepEqual([out.reason, out.stats.stored, out.nodes_expanded], ['festb ended', 0, 500]);
    assert.deepEqual([back.nodes, fwd.nodes, fwd.stored, fwd.extra.runs], [500, 500, stored, 1]);
    assert.deepEqual(back.extra.cfg_end, ['festb ended']);
  }
});
test('The generator alias keeps its public name and records its ranking separately', () => {
  const out = search(sandbox(), {
    strategy: 'hub',
    'hub-gen-only': true,
    trace: true,
    'lane-revive': false,
    nodes: 500,
  });
  const r = out.stats.portfolio;
  assert.deepEqual([out.strategy, out.reason, r.hub.nodes, out.stats.stored], ['hub', 'hub ended', 0, 0]);
  assert.deepEqual(r.hub.extra.cfg_end, ['hub ended']);
  assert.equal(r['hub-gen-fwd'].extra.hubgen_gen_expanded, 500);
  assert.equal(r['hub-gen-fwd'].extra.hub_list, null);
  assert.equal(r['hub-gen-fwd'].extra.hubgen_gen_nodes, 678);
});
test('Optional reverse and full measurements are local to the requested run', () => {
  const io = sandbox();
  const opts = { strategy: 'reverse', nodes: 500, 'lane-revive': false };
  search(io, opts);
  assert.equal(io.events.length, 0);
  const result = search(io, opts, { SOKSOLV_DEBUG_BEST: '1' });
  assert.equal(result.nodes_expanded, 500);
  assert.match(io.events[0], /^best h=8 nodes=667\n#+/);
  search(io, { strategy: 'full' }, { SOKSOLV_DEBUG_MEM: '1' });
  assert.match(io.events.at(-1), /^full mem: states=\d+ /);
  assert.equal(diagnosticSettings({}), undefined);
});

test('Strata export and TFWD diagnostics preserve component, board and plan under a round trip', () => {
  const io = sandbox();
  const r = search(io, {
    strategy: 'hub-strata',
    'hub-strata-dump': 'clusters',
    'hub-strata-plans': 'plans',
  });
  assert.equal(r.solved, false);
  assert.equal(r.nodes_expanded, 100);
  assert.equal(r.reason, 'hub-strata done');
  assert.equal(r.stats.stored, 0);
  assert.equal(r.stats.portfolio['hub-strata'].nodes, 0);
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
  assert.equal(probe.reason, 'tfwd done');
  assert.equal(probe.stats.portfolio.tfwd.end, '');
  const char = search(io, {
    strategy: 'tfwd',
    'target-file': 'clusters',
    'target-index': 0,
    'hub-char': true,
  });
  assert.deepEqual([char.solved, char.reason, char.nodes_expanded], [false, 'char only', 0]);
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

test('CLI watchdogs return a single report for a missing lane or a stalled startup', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'transport watchdog '));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const path = join(folder, 'sample.xsb');
  writeFileSync(path, '#######\n#@ $ .#\n#######\n');
  const script = fileURLToPath(new URL('../scripts/solve-transport.mjs', import.meta.url));
  for (const hook of ['pre', 'full']) {
    const result = spawnSync(
      process.execPath,
      [script, '-strategy', 'full', '-t', '0.5', '-mem', '128', path],
      {
        encoding: 'utf8',
        timeout: 15000,
        env: { ...process.env, SOKSOLV_TEST_HANG: hook },
      },
    );
    assert.equal(result.status, 1, result.stderr);
    const row = JSON.parse(result.stdout);
    assert.equal(row.level, 'sample-1');
    assert.equal(row.solved, false);
    assert.equal(row.reason, hook === 'pre' ? 'timeout (watchdog)' : 'timeout');
    assert.ok(row.time_ms >= (hook === 'pre' ? 1499 : 749));
    if (hook === 'full') {
      assert.equal(row.stats.portfolio.full.end, 'stopped');
      assert.match(result.stderr, /shutdown: .*\[full\]/);
    }
  }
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
