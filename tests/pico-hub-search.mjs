import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { LocalVerdicts } from '../src/gsa/transport/local-verdicts.ts';
import { DeadZones } from '../src/gsa/transport/zones.ts';
import { Geometry } from '../src/gsa/transport/geometry.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { SearchHistory } from '../src/gsa/transport/run.ts';
import { describe } from '../src/gsa/transport/interchange.ts';
import { hubGen } from '../src/gsa/transport/hub-gen.ts';
import { hubPull } from '../src/gsa/transport/hub-pull.ts';
import { hubStrata, strataSnapshot } from '../src/gsa/transport/strata.ts';

const world = (i) => new World(readGrid(boards[i - 1].split('\n')));
// Compare one complete backward window independently of the host CPU.
const options = (strategy, patch = {}) =>
  resolveOptions({ strategy, nodes: 48000, mem: 512, 'festb-unit': 120000, ...patch });
test('Window extensions adjust the HF weighting threshold as well as the expansion allowance', () => {
  const w = world(9),
    commits = [];
  const { stats, route } = finish(
    hubGen(w, options('hub-gen'), {
      initialExpansions: 7200,
      nextExpansions: 2048,
      onCommit(c, t) {
        commits.push([c.cost, t.actions.length]);
      },
    }),
  );
  assert.deepEqual(commits, [
    [11, 129],
    [11, 73],
  ]);
  assert.equal(stats.extra.hub_extensions, 1);
  assert.deepEqual([stats.nodes, stats.work, route.commands.length], [5966, 5966 + 9248, 875]);
  assert.ok(replay(w.problem, route.commands).solved);
});
test('A mixed hub burst has its own budget, while generation alone observes the node limit', () => {
  const w = world(1),
    cfg = options('hub-gen', { nodes: 7, t: 60 });
  const timed = finish(hubGen(w, cfg, { initialExpansions: 256, maxNodes: 177 }));
  assert.equal(timed.end, 'timeout');
  assert.equal(timed.stats.extra.gen_expanded, 177);
  assert.equal(timed.stats.work, 177);
  const standalone = finish(hubGen(w, { ...cfg, 'hub-gen-only': true }, { maxNodes: 177 }));
  assert.equal(standalone.stats.extra.gen_expanded, 7);
  assert.equal(standalone.stats.work, 7);
});
test('Both room and half-depth strata retain valid tails under alternative rankings', () => {
  const w = world(1);
  for (const [festx, expected] of [
    ['B', [1071, 121, 71]],
    ['D', [1041, 114, 67]],
    ['E', [1041, 116, 68]],
    ['F', [1067, 118, 71]],
  ]) {
    let rows;
    const { stats } = finish(
      hubStrata(w, options('hub-strata', { festx, nodes: 3000 }), {
        report(t, sets) {
          rows = strataSnapshot(t, sets);
        },
      }),
    );
    assert.deepEqual([stats.stored, stats.extra.v0_added, stats.extra.v1_added], expected);
    assert.equal(rows.length, 129);
    for (const { target } of rows) assert.ok(w.solved(w.follow(target.state, target.actions).boxes));
  }
});
test('Independent forward trials and the continuing base search agree on a replayable route', () => {
  const w = world(7);
  const r = finish(hubPull(w, options('hub-pull', { trace: true })));
  const s = r.stats,
    e = s.extra;
  assert.deepEqual(
    [s.stored, e.race_strata, e.race_trials, e.race_base_exp, e.race_fwd_exp, r.route.commands.length],
    [16026, 8, 1, 8170, 4096, 299],
  );
  assert.ok(replay(w.problem, r.route.commands).solved);
  const rows = describe('separate phases', w, r).stats.portfolio;
  const back = rows['hub-pull'],
    direct = rows['hub-pull-fwd'];
  assert.equal(back.nodes, e.race_back_exp);
  assert.equal(back.stored, 16026);
  assert.equal(direct.extra.race_win, 'base');
  assert.equal(direct.extra.race_trials, 1);
  assert.equal(direct.nodes, 8170);
  assert.equal(direct.extra.race_base_exp + direct.extra.race_fwd_exp, r.stats.nodes);
  assert.equal(r.stats.work, r.stats.nodes + back.nodes);
});
test('A separate global work cap and cancellation apply even when child windows can grow', () => {
  const w = world(1);
  for (const [engine, start] of [
    ['hub-pull', hubPull],
    ['hub-gen', hubGen],
  ]) {
    const c = options(engine);
    const r = finish(start(w, c, { maxNodes: 1500 }));
    assert.equal(r.end, 'timeout');
    assert.equal(r.stats.work, 1500);
    const halted = finish(start(w, c, { stopped: () => true }));
    assert.equal(halted.end, 'canceled');
  }
});

test('Corral results stay local to the exact board, forbidden sites and sharing mode', () => {
  const w = world(1);
  const cfg = options('hub-pull');
  const dist = assignment(w, w.goals, true, cfg['exact-reach']).nearest;
  const memo = new LocalVerdicts(w);
  const check = (model = w, mode = 'share', d = dist) =>
    new DeadZones(new Geometry(model), d, cfg, undefined, memo, mode);
  const state = { player: 24, boxes: [7, 13, 18, 23, 29, 31] };
  const a = check();
  assert.equal(a.dead(state), true);
  assert.ok(a.stats.blocked > 0);
  const b = check(w, 'read');
  assert.equal(b.dead(state), true);
  assert.ok(b.stats.shared > 0);
  const d = dist.slice();
  d[w.start.player] = d[w.start.player] === -1 ? 0 : -1;
  for (const isolated of [check(w, 'private'), check(world(1)), check(w, 'share', d)]) {
    isolated.dead(state);
    assert.equal(isolated.stats.shared, 0);
  }
});
test('Disabling challenger trials leaves the base search running through later windows', () => {
  const w = world(1),
    cfg = options('hub-pull', { nodes: 3000, 'hub-race-trials': false });
  const { route, stats } = finish(hubPull(w, cfg));
  assert.equal(stats.extra.race_base_exp, 13382);
  assert.equal(route.commands.length, 425);
  assert.ok(replay(w.problem, route.commands).solved);
});

test('A paused generator yields its slot until the cap, and resumes when a sibling returns memory', () => {
  const w = new World(
    readGrid(['############', '# $  @   . #', '####  ###  #', '####       #', '############']),
    false,
  );
  const cfg = options('hub-gen', { 'hub-gen-cap': 0.95, 'hub-gen-reach': false, 'hub-idle-k': 2 });
  function start() {
    const lease = { bytes: 5000, mail: [] };
    const session = hubGen(w, cfg, { lease, initialExpansions: 2, nextExpansions: 2, maxNodes: 100 });
    return { lease, session };
  }
  const delayed = start();
  for (let i = 0; i < 8; i++) {
    const x = delayed.session.next();
    assert.equal(x.done, false);
    assert.equal(x.value.expanded, 2);
    assert.ok(x.value.request > delayed.lease.bytes);
    assert.ok(Number.isFinite(x.value.wakeAt));
  }
  const ended = delayed.session.next();
  assert.ok(ended.done);
  assert.equal(ended.value.end, 'stalled');
  assert.equal(ended.value.stats.extra.hub_idle_sleep_ms, 1 + 2 + 4 + 8 + 16 + 32 + 64 + 64);
  const granted = start();
  const first = granted.session.next().value;
  granted.lease.bytes = first.request;
  const later = granted.session.next().value;
  assert.ok(later.expanded > first.expanded);
  granted.lease.bytes = 1 << 20;
  const complete = finish(granted.session);
  assert.equal(complete.end, 'exhausted');
  assert.equal(complete.stats.extra.gen_expanded, 5);
  assert.equal(complete.stats.extra.hub_idle_sleep_ms, 2);
});

test('The generated target report records the search for that target separately from generation', () => {
  const w = world(1),
    cfg = options('hub-gen', { trace: true });
  const out = finish(hubGen(w, cfg, { initialExpansions: 7200, nextExpansions: 2048, maxNodes: 48000 }));
  const {
    stats: { portfolio: rows },
    nodes_expanded,
  } = describe('target', w, out);
  const rec = rows['hub-gen-fwd'],
    e = rec.extra;
  assert.equal(rows['hub-gen'].nodes, 0);
  assert.equal(nodes_expanded, 430);
  assert.deepEqual([rec.nodes, rec.stored, e.hub_gen[0], e.hubs_committed], [430, 108, 7200, 1]);
  assert.deepEqual(e.hub_tier_seen, [3473, 3716, 0, 1883, 0]);
  const { t_ms, fwd_ms, ...data } = e.hub_list[0];
  assert.ok(t_ms >= 0 && fwd_ms >= 0);
  assert.deepEqual(data, {
    tier: 0,
    cut: 19,
    pinned: 0,
    trapped_goal: 0,
    hot: 0,
    dist: 7,
    lb: 11,
    tail_len: 84,
    best_on: 6,
    n: 6,
    pocket: false,
    fwd_exp: 430,
    end: 'end',
  });
  assert.ok(replay(w.problem, out.route.commands).solved);
});

test('Successive target attempts keep global progress alongside the final tree counters', () => {
  const w = world(18);
  const out = finish(
    hubGen(w, options('hub-gen', { trace: true }), {
      initialExpansions: 7200,
      nextExpansions: 2048,
      maxNodes: 48000,
    }),
  );
  assert.ok(replay(w.problem, out.route.commands).solved);
  const row = describe('targets', w, out).stats.portfolio['hub-gen-fwd'];
  assert.deepEqual(
    row.extra.hub_list.map((x) => x.fwd_exp),
    [8192, 1861],
  );
  assert.deepEqual([row.nodes, row.stored, row.best_packed], [1861, 470, 7]);
  assert.deepEqual(
    row.improvements.map((x) => x.slice(1)),
    [
      [1, 1, 3],
      [50, 1, 4],
      [56, 1, 5],
      [110, 1, 6],
      [163, 1, 7],
    ],
  );
  assert.deepEqual(row.samples[0].slice(1, 3), [0, 1]);
});

test('Resume counters reset per window without losing earlier improvements', () => {
  const history = new SearchHistory(performance.now());
  history.step(11, 8, 3);
  history.begin(4096);
  history.step(4325, 8, 4);
  history.sample(4325, 231, 1000);
  history.begin(0);
  history.step(1, 9, 1);
  history.step(8, 2, 2);
  assert.deepEqual(
    history.stats.improvements.map((x) => x.slice(1)),
    [
      [11, 8, 3],
      [229, 8, 4],
      [8, 2, 4],
    ],
  );
  assert.deepEqual(history.stats.samples[0].slice(1), [229, 231, 0]);
});
