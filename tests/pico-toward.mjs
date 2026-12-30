import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { hubStrata, strataSnapshot } from '../src/gsa/transport/strata.ts';
import { drawBoard, readTargets, exportTargetPlan } from '../src/gsa/transport/hub-io.ts';
import { tfwd, characterise } from '../src/gsa/transport/hub-probe.ts';
import { toward, replacement } from '../src/gsa/transport/toward.ts';
import { readTarget } from '../src/gsa/transport/witness.ts';
import { EventOrder } from '../src/gsa/transport/placement.ts';

const world = new World(readGrid(boards[2].split('\n')));
const cfg = resolveOptions({ strategy: 'toward', nodes: 3000, mem: 128 });
let base;
finish(
  hubStrata(world, cfg, {
    report(tree, sets) {
      base = strataSnapshot(tree, sets);
    },
  }),
);
const target = base[0].target;
test('Intermediate board diagnostics distinguish reaching the right box set and reaching the right side from solving', () => {
  const text = 'HUB base\n' + drawBoard(world, target.state);
  const targets = readTargets(world, text);
  assert.deepEqual(targets[0].target.state, target.state);
  const info = characterise(world, cfg, targets[0]);
  assert.equal(info.pf_spread_sum, base[0].distance);
  let report, line;
  const out = finish(
    tfwd(world, cfg, {
      targets,
      report: (r, l) => {
        report = r;
        line = l;
      },
    }),
  );
  assert.equal(out.end, 'observed');
  assert.equal(out.route, undefined);
  assert.deepEqual(
    [report.start_match_dist, report.reached_boxset_exp, report.reached_exact_exp, report.gen_generated],
    [14, 12, 12, 117],
  );
  assert.equal(world.key(line.at(-1).state), world.key(target.state));
  const order = EventOrder.read(world, exportTargetPlan(world, target));
  assert.ok(order.entries.length >= world.goals.length);
});
test('A suffix can be adopted only after verifying the canonical component and every physical transition', () => {
  const message = { key: world.key(target.state), reverse: true, actions: target.actions };
  assert.deepEqual(readTarget(world, message), target);
  for (const patch of [
    { reverse: false },
    { key: message.key + '9' },
    { actions: target.actions.slice(1) },
    { actions: [{ from: -1, dir: 10 }] },
  ])
    assert.equal(readTarget(world, { ...message, ...patch }), undefined);
  const lease = { mail: [message], bytes: 64 * 1024 * 1024 };
  const out = finish(toward(world, cfg, { lease }));
  assert.equal(out.end, 'solved');
  assert.ok(replay(world.problem, out.route.commands).solved);
});
test('A changed target can reuse a small search frontier or retain earlier prefixes', () => {
  const other = base.find((x) => x.target.state.boxes.join() != target.state.boxes.join() && x.id !== 0);
  for (const reuse of [true, false]) {
    const result = finish(
      toward(world, { ...cfg, 'retarget-reuse': reuse }, { targets: [other.target, target], minimumWork: 1 }),
    );
    assert.equal(result.stats.extra.runs, 2);
    assert.ok((reuse ? result.stats.extra.retarget_active_nodes : result.stats.extra.previous_trees) > 0);
    assert.ok(replay(world.problem, result.route.commands).solved);
  }
});
test('Replacement destinations preserve both alternate floor symbols without confusing an intermediate state with the original goal', () => {
  for (const symbol of ['-', '_']) {
    const w = new World(readGrid(['########', '#@ $' + symbol + ' .#', '########']));
    const p = w.next(w.start.boxes[0], 3);
    const t = {
      state: { boxes: [p], player: w.start.player },
      actions: [
        { from: p, dir: 3 },
        { from: w.next(p, 3), dir: 3 },
      ],
    };
    const out = finish(replacement(w, cfg, t));
    assert.equal(out.end, 'solved');
    assert.ok(replay(w.problem, out.route.commands).solved);
    assert.equal(finish(replacement(w, { ...cfg, 'target-floor-fix': false }, t)).end, 'inapplicable');
    assert.equal(finish(replacement(w, cfg, { ...t, actions: [] })).route, undefined);
  }
});
