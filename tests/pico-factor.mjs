import test from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { Run } from '../src/gsa/transport/run.ts';
import { factor } from '../src/gsa/transport/factor.ts';
import { boxComponents, component, schedule, script } from '../src/gsa/transport/factor-schedule.ts';
import { Jobs } from '../src/gsa/transport/factor-jobs.ts';

const problem = readGrid([
  '#############',
  '#    ########',
  '#@ $ .#######',
  '##### #######',
  '#####  $  . #',
  '#############',
]);
const w = new World(problem);
const cfg = resolveOptions({ strategy: 'factor', nodes: 48000, mem: 256 });
test('The operator crosses the shared junction before the upper delivery closes it', () => {
  const { active, trivial } = boxComponents(w);
  assert.equal(active.length, 2);
  assert.equal(trivial.length, 0);
  const out = finish(factor(w, cfg, { solo: false }));
  assert.equal(out.end, 'solved');
  assert.equal(out.stats.nodes, 0);
  assert.equal(out.route.actions[0].from, w.start.boxes[1]);
  assert.equal(out.route.actions.length, 5);
  assert.ok(replay(problem, out.route.commands)?.solved);
  assert.ok(out.stats.extra.scheduled > 5);
});
test('Precomputed scripts weave and retire their consumed prefixes', () => {
  const { active, trivial } = boxComponents(w, 0);
  const live = new Map();
  for (const g of active) {
    const moves = [];
    for (let from = g.boxes[0]; from !== g.goals[0]; from = w.next(from, 3)) moves.push({ from, dir: 3 });
    live.set(g.key, script(w, g.boxes, moves));
  }
  const path = finish(schedule(new Run(w, cfg, 'factor'), w.start, active, trivial, live));
  assert.ok(path.complete);
  assert.equal(live.size, 0);
  assert.ok(w.solved(w.follow(w.start, path.moves).boxes));
  assert.equal(path.moves[0].from, w.start.boxes[1]);
  assert.throws(() => script(w, [], path.moves), /projected/);
});
test('Forced sub-solves stay independent from the full problem mailbox', () => {
  const cfg2 = { ...cfg, 'factor-free': 0 };
  const lease = { bytes: 256 << 20, mail: [] };
  const jobs = [];
  const events = [];
  const out = finish(
    factor(w, cfg2, {
      lease,
      solo: false,
      onJob: (j) => jobs.push(j),
      diagnostics: { factors: true },
      diagnose: (x) => events.push(x),
    }),
  );
  assert.equal(events.filter((x) => x.startsWith('factor: sub ') && x.includes('solved=true')).length, 2);
  assert.ok(events.some((x) => x.includes('schedule round 0 ok=true')));
  assert.equal(out.end, 'solved');
  assert.equal(jobs.filter((j) => j.reason === 'solved').length, 2);
  assert.equal(out.stats.extra.sub_solved, 2);
  assert.ok(replay(problem, out.route.commands)?.solved);
  assert.equal(out.stats.extra.solo_finish, undefined);
  assert.deepEqual(lease.mail, []);
});
test('A projected route can leave a solved subgoal to vacate a passage', () => {
  const small = new World(readGrid(['########', '#      #', '# @$ . #', '#      #', '########']));
  const from = small.start.boxes[0];
  const moves = [
    { from, dir: 3 },
    { from: from + 1, dir: 3 },
    { from: from + 2, dir: 2 },
    { from: from + 1, dir: 3 },
  ];
  const outer = new Run(small, cfg, 'macro');
  assert.equal(outer.win(moves).route.actions.length, 2);
  const inner = new Run(small, cfg, 'macro', { projected: true });
  assert.equal(inner.win(moves).route.actions.length, 4);
  assert.throws(() => inner.win(moves.slice(0, 3)), /projected/);
});
test('Projection, cancellation and budget guards apply on a graph without physical labels', () => {
  const world = new World({
    edges: problem.edges,
    start: problem.start,
    goals: problem.goals,
    opposite: problem.opposite,
  });
  const out = finish(factor(world, cfg));
  assert.equal(out.end, 'solved');
  assert.ok(replay(world.problem, out.route.commands)?.solved);
  assert.equal(finish(factor(world, cfg, { stopped: () => true })).end, 'canceled');
  const jobs = new Jobs(new Run(world, cfg, 'factor'));
  const task = { ...world.start, goals: world.goals, walls: [world.start.player] };
  jobs.pool = 48000;
  assert.equal(finish(jobs.solve(task, 'macro', 500)).reason, 'parse');
  assert.equal(finish(jobs.solve(task, 'macro', 50)).reason, 'pool');
  assert.equal(component([0, 1, 2, 3, 4], [1, 2], [2, 3], 9).free, false);
});
