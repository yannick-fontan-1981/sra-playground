import assert from 'node:assert/strict';
import test from 'node:test';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { nativeLane } from '../src/gsa/transport/native-lane.ts';
import { knownPath, reversedPath } from '../src/gsa/transport/known-path.ts';
import { readStates, writeStates, formatSteps } from '../src/gsa/transport/event-replay.ts';
import { FourSearch } from '../src/gsa/transport/plan-four.ts';
import { boards } from '../src/games/pico/levels.ts';

const w = new World(
  readGrid(['#########', '#       #', '#@ $ .  #', '#  $ .  #', '#       #', '#########']),
  false,
);
const settings = { nodes: 256, mem: 128 };
const solved = finish(nativeLane('full', w, resolveOptions({ ...settings, strategy: 'full' })));
const reference = solved.route.commands;
test('Five independent diagnoses never return the reference as a solution', () => {
  const path = knownPath(w, reference);
  assert.equal(path.moves.length, 2);
  assert.deepEqual(
    path.moves.map((m) => m.steps.length),
    [2, 2],
  );
  assert.deepEqual(reversedPath(reversedPath(path)), path);
  for (const lane of ['macro', 'novelty', 'festbfwd', 'pull', 'hubpull']) {
    const cfg = resolveOptions({ ...settings, strategy: 'pathdiag', 'pd-lane': lane, 'pd-frac': 0.5 });
    const events = [];
    const out = finish(nativeLane('pathdiag', w, cfg, { reference, report: (k, v) => events.push([k, v]) }));
    assert.equal(out.end, 'observed');
    assert.equal(out.route, undefined);
    assert.equal(events.length, 1);
    const d = out.stats.details.diagnosis;
    assert.equal(d.lane, lane);
    assert.equal(d.macros, lane === 'festbfwd' ? 1 : 2);
    assert.equal(d.gen_at.length, d.macros + 1);
    assert.equal(d.gen_at[0], 0);
    assert.ok(d.steps[0].gen);
    assert.equal(d.steps[0].pushes, 2);
    assert.ok(d.steps[0].rank < d.steps[0].nmoves);
    assert.equal(d.steps.length, d.macros);
    assert.equal(d.hard_step, 0);
  }
  assert.throws(() => knownPath(w, reference.slice(0, -1)), /does not solve/);
  assert.ok(replay(w.problem, reference).solved);
});
test('FA2 state replay distinguishes a missing transition from a selected edge', () => {
  const { states } = knownPath(w, reference);
  const frames = readStates(w, writeStates(w, states));
  assert.deepEqual(frames, states);
  function observe(frames) {
    const out = finish(nativeLane('fa2', w, resolveOptions({ ...settings, strategy: 'fa2' }), { frames }));
    assert.equal(out.end, 'observed');
    assert.equal(out.route, undefined);
    return out.stats.details.replay;
  }
  const steps = observe(frames);
  assert.equal(steps.length, 2);
  assert.ok(steps.every((s) => s.generated));
  assert.match(formatSteps(steps)[0], /^k1 parent\(pck/);
  const skipped = observe([frames[0], frames.at(-1)]);
  assert.equal(skipped[0].generated, false);
  assert.match(formatSteps(skipped)[0], /NOT GENERATED$/);
  assert.throws(() => readStates(w, '9 9 | -1\n'), /site|configuration/);
});
test('Packed proposals and inspection mode visit the same layouts at equal planning work', () => {
  const world = new World(readGrid(boards[9].split('\n')));
  const cfg = resolveOptions({ ...settings, strategy: 'macro', 'plan4-exp': 750 });
  const packed = new FourSearch(world, cfg).step();
  const expanded = new FourSearch(world, cfg, { onChoice: () => {} }).step();
  assert.equal(packed.expanded, expanded.expanded);
  assert.deepEqual(packed.visited, expanded.visited);
  assert.deepEqual(packed.plan().order.write(world), expanded.plan().order.write(world));
  assert.ok(packed.bytes < expanded.bytes);
});
test('Diagnostics work on two-port transfers with arbitrary site labels', () => {
  const graph = new World({
    edges: [
      [1, -1],
      [2, 0],
      [3, 1],
      [4, 2],
      [-1, 3],
    ],
    opposite: [1, 0],
    labels: [11, 33, 44, 66, 99],
    start: { player: 0, boxes: [2] },
    goals: [4],
  });
  const path = knownPath(graph, [1, 1, 1]);
  assert.equal(writeStates(graph, path.states), '44 | 11\n99 | 66\n');
  const out = finish(
    nativeLane('pathdiag', graph, resolveOptions({ ...settings, strategy: 'pathdiag' }), {
      reference: [1, 1, 1],
    }),
  );
  const d = out.stats.details.diagnosis;
  assert.equal(d.steps[0].from, 44);
  assert.equal(d.steps[0].to, 99);
  assert.equal(d.solved, true);
});
