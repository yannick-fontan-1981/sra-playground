import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boards } from '../src/games/pico/levels.ts';
import { World, ordered } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { LocalVerdicts } from '../src/gsa/transport/local-verdicts.ts';
import { Checks } from '../src/gsa/transport/checks.ts';
import { inward } from '../src/gsa/transport/packing.ts';
import { Geometry } from '../src/gsa/transport/geometry.ts';
import { firstBarrier, expandedBarrier, cutCorridors } from '../src/gsa/transport/corrals.ts';
import { Rooms, Hotspots } from '../src/gsa/transport/rooms.ts';
import { hallLevel } from '../src/gsa/transport/hall.ts';

test('The three corral policies retain distinct fences, including inaccessible interior items', () => {
  const w = new World(readGrid(boards[6].split('\n')));
  const walk = w.walk(w.start),
    occ = w.mask(w.start.boxes),
    g = new Geometry(w),
    d = assignment(w, w.goals, true).nearest;
  const labels = (xs) => ordered(xs.map((p) => w.labels[p]));
  assert.deepEqual(labels(firstBarrier(w, occ, walk, d)), [37, 39, 50, 58, 60, 62, 72]);
  assert.deepEqual(labels(inward(w, occ, walk, (x) => d[x] >= 0)), [37, 39, 50, 58, 60, 61, 62, 72]);
  assert.deepEqual(labels(expandedBarrier(g, occ, walk, d)), [62, 72]);
});
test('Dead zones are invariant under exact flood representation and early key calculation', () => {
  const w = new World(readGrid(boards[0].split('\n')));
  const sample = { player: 34, boxes: [8, 13, 18, 28, 33, 38] };
  const rooms = new Rooms(w);
  assert.equal(rooms.score(w.mask(sample.boxes)), 6);
  assert.equal(rooms.score(w.mask(sample.boxes), true), 4);
  assert.deepEqual(new Hotspots(w, false).counts(sample.boxes), [0, 5, 5, 5, 1, 0]);
  const d = assignment(w, w.goals, true).nearest;
  for (const bits of [true, false])
    for (const early of [true, false]) {
      const model = new Checks(new Geometry(w), d, resolveOptions({ 'dz-bits': bits, 'dz-fastkey': early }));
      assert.equal(model.zones.dead(w.start), false);
      assert.equal(model.zones.dead(sample), true);
    }
});
test('A corridor with no alternative path is a bottleneck even on a non-grid graph', () => {
  const n = 8,
    edges = Array.from({ length: n }, (_, p) => [p - 1, p === n - 1 ? -1 : p + 1]);
  const w = new World({ edges, opposite: [1, 0], start: { player: 0, boxes: [3, 4] }, goals: [0, 7] }, false);
  const cuts = cutCorridors(w);
  assert.equal(cuts.blocked(w.mask(w.start.boxes), 3, w.walk(w.start)), true);
  const between = { player: 4, boxes: [3, 5] };
  assert.equal(cuts.blocked(w.mask(between.boxes), 3, w.walk(between)), false);
  const ring = edges.map((row) => row.slice());
  ring[0][0] = 7;
  ring[7][1] = 0;
  assert.equal(cutCorridors(new World({ ...w.problem, edges: ring })).rows.size, 0);
});
test('Alternating Hall paths give the same deficit as a full matching after a row edit', () => {
  for (const board of boards.slice(0, 4)) {
    const w = new World(readGrid(board.split('\n')));
    const level = hallLevel(w, [], false);
    for (const { index, state } of w.steps(w.start)) {
      const update = level.replacing(w.start.boxes, w.start.player, index);
      assert.equal(update(state.boxes[index], state.player), level.deficit(state.boxes, state.player));
    }
  }
});

test('An immovable support behind a wall is retained by the two-cell corral halo', () => {
  const w = new World(readGrid(['########', '#     ##', '#  ## ##', '#@$.#*##', '########']));
  const [load, fixed] = w.start.boxes;
  const memo = new LocalVerdicts(w);
  const c = new Checks(
    new Geometry(w),
    assignment(w, w.goals, true).nearest,
    resolveOptions({ 'corral-shared': true, 'dz-fastkey': true }),
    undefined,
    false,
    'share',
    memo,
  );
  assert.equal(c.zones.dead(w.start), false);
  const anchor = w.walk(w.start).anchor;
  assert.equal(memo.entries.get(memo.slot([load], anchor, [fixed]))?.verdict, 'open');
  assert.equal(memo.entries.has(memo.slot([load], anchor, [])), false);
});
