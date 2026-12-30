import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { nativeLane } from '../src/gsa/transport/native-lane.ts';
import { describe } from '../src/gsa/transport/interchange.ts';

// Independent recorder snapshots from 8664be2. No solution enters the search.
function trial(strategy, level, nodes, flags = {}) {
  const w = new World(readGrid(boards[level - 1].split('\n')));
  const cfg = resolveOptions({
    strategy,
    nodes,
    mem: 512,
    trace: true,
    procs: 1,
    'macro-alt-plan': false,
    ...flags,
  });
  const out = finish(nativeLane(strategy, w, cfg));
  if (out.route) assert.equal(replay(w.problem, out.route.commands)?.solved, true);
  return describe('test', w, out);
}

test('A cutoff preserves plan, proof and projected cell counters from distinct phases', () => {
  const { solved, stats: s } = trial('macro', 1, 500);
  assert.equal(solved, false);
  assert.deepEqual(
    [s.plan4_complete, s.plan4_exp, s.plan_compile_visits, s.plan_dependencies, s.plan_events],
    [true, 21, 1840, 12, 11],
  );
  assert.deepEqual(
    [s.generated, s.duplicates, s.frontier_corrals, s.max_cell_queue, s.best_cell],
    [1580, 241, 51, 109, [0, 4, 2, 4]],
  );
  assert.deepEqual(s.dz, {
    Calls: 487,
    Matching: 0,
    Corrals: 554,
    Searches: 135,
    CacheHits: 419,
    Rechecks: 0,
    Dead: 110,
    Frozen: 0,
    Unknown: 0,
    Opened: 101,
    States: 907,
  });
  const { stats: t } = trial('macro', 1, 500, {
    'plan4-anytime': true,
    'plan4-init-exp': 1,
    'plan4-anytime-ratio': 2,
    'plan4-anytime-restart': false,
  });
  assert.deepEqual(
    [
      t.plan4_complete,
      t.plan4_pending,
      t.plan4_anytime_start,
      t.plan4_anytime_swap,
      t.plan4_exp,
      t.plan4_swap,
    ],
    [true, true, 2, 9, 21, 9],
  );
  assert.deepEqual(
    [t.generated, t.duplicates, t.frontier_corrals, t.max_cell_queue, t.best_cell],
    [1370, 271, 48, 29, [1, 6, 2, 4]],
  );
  assert.deepEqual([t.dz.Calls, t.dz.Searches, t.dz.CacheHits, t.dz.States], [474, 114, 458, 811]);
});
test('The output path uses the advisor votes of the final ancestry for each search family', () => {
  for (const [strategy, count, votes] of [
    ['macro', 43, [18, 8, 0, 3, 17, 11, 3, 5]],
    ['fa2', 33, [4, 8, 0, 9, 10, 11, 6, 0]],
  ]) {
    const { solved, stats } = trial(strategy, 2, 48000);
    assert.equal(solved, true);
    assert.equal(stats.path_moves, count);
    assert.deepEqual(stats.path_advisors, votes);
  }
});
test('Stopped inverse expansions have distinct duplicate, frontier and dead-end counts', () => {
  const { stats: p } = trial('pull', 1, 500);
  assert.deepEqual(
    [p.dead_ends, p.generated, p.duplicates, p.best_cell, p.max_cell_queue],
    [100, 1926, 220, [0, 3, 2, 4], 73],
  );
  const { stats: d } = trial('dive', 1, 500);
  assert.deepEqual([d.generated, d.duplicates, d.portfolio.dive.extra.cfg_end], [1759, 974, ['timeout']]);
});

test('The outer result and per-engine counters retain distinct scopes', () => {
  for (const name of ['reverse', 'full', 'fa2']) {
    const { stats, nodes_expanded } = trial(name, 1, 500);
    // A child solver exports its expansion count. Only FA2 shares the
    // caller's actual storage. Keep local filters visible in every case.
    assert.equal(nodes_expanded, 500);
    assert.ok(stats.native.stored > 0);
    assert.equal(stats.stored, name === 'fa2' ? stats.native.stored : 0);
    assert.equal(stats.duplicates, 0);
    if (name !== 'reverse') assert.ok(stats.native.duplicates > 0);
  }
});

test('A direct lane returns the same recorder fields without an enclosing portfolio', () => {
  for (const [engine, stored] of [
    ['reverse', 667],
    ['full', 731],
  ]) {
    const report = trial(engine, 1, 500);
    const lane = report.stats.portfolio[engine];
    assert.equal(lane.end, 'timeout');
    assert.equal(lane.nodes, 500);
    assert.equal(lane.nodes, report.nodes_expanded);
    assert.equal(lane.stored, stored);
  }
});

test('A rejected option or impossible initial position gives a specific stop reason', () => {
  const bad = trial('macro', 1, 500, {
    'plan4-macro': true,
    'plan4-anytime': true,
    'plan4-macro-own': false,
  });
  assert.equal(bad.reason, 'plan4-anytime needs -plan4-macro-own');
  assert.equal(bad.stats.portfolio.macro.end, bad.reason);
  const w = new World(readGrid(['#######', '#$@  .#', '#######']));
  for (const engine of ['full', 'reverse', 'fa2', 'factor']) {
    const cfg = resolveOptions({ strategy: engine, trace: true, nodes: 500 });
    const result = describe('stuck', w, finish(nativeLane(engine, w, cfg)));
    const end =
      engine === 'factor'
        ? 'factor: fewer than 2 box components'
        : engine === 'reverse'
          ? 'goal unreachable from start squares'
          : 'box on dead square';
    assert.equal(result.reason, end);
    assert.equal(result.stats.portfolio[engine].end, ['fa2', 'factor'].includes(engine) ? '' : end);
  }
});

test('The HF driver exposes independent pull and approach recorders', () => {
  const attempt = trial('hf', 1, 500, { 'no-meet': true });
  assert.equal(attempt.reason, 'hf ended');
  const { pull, toward } = attempt.stats.portfolio;
  assert.deepEqual(
    [attempt.nodes_expanded, attempt.stats.stored, pull.stored, toward.stored, toward.end],
    [334, 0, 113, 108, 'timeout'],
  );
  const solved = trial('hf', 1, 48000, { 'no-meet': true });
  const votes = solved.stats.portfolio.toward.extra;
  assert.equal(solved.stats.furthest, 'hf');
  assert.equal(solved.stats.stored, 0);
  assert.equal(solved.stats.generated, 0);
  assert.equal(votes.path_moves, 28);
  assert.deepEqual(votes.path_advisors, [11, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(trial('hf', 1, 1).reason, 'hf needs a positive pull and forward budget');
});

test('An interrupted non-atomic opening cannot retire the last successor', () => {
  const { stats } = trial('novelty', 1, 500, {
    seed: 192,
    'move-window': 3,
    'fx-cell3': true,
    'fx-dupskip': true,
    'fx-festorder': true,
    'fx-nooop': true,
    inefficient: true,
    'stable-windows': false,
    'transactional-open': false,
    'saturate-scores': false,
    'root-bare-score': false,
    'reparent-guard': false,
    'resume-window-fix': false,
  });
  assert.deepEqual([stats.reopens, stats.dead_ends, stats.stored], [197, 2, 214]);
});
