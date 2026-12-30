import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { match } from '../src/gsa/transport/distances.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { reverse } from '../src/gsa/transport/reverse.ts';
import { Records } from '../src/gsa/transport/records.ts';

// Numbers measured separately with soksolv 8664be2, -nodes 18000.
// Keep the witness out of the solver and require a fresh legal replay.
const variants = [
  [{}, 11251, 13411, 363, 111],
  [{ 'rev-lanes': 1, 'rev-match': true }, 11093, 13305, 439, 131],
  [{ 'rev-free': true }, 10869, 13185, 423, 119],
  [{ 'rev-lanes': 1, 'rev-novelty': true, 'rev-supply': 0 }, 6997, 7774, 362, 103],
  [{ 'rev-supply-inherit': true }, 11251, 13409, 363, 111],
  [
    { 'rev-supply-nomacro': true, 'rev-walk-after': 200, 'rev-walk-count': 3, 'rev-walk-len': 27 },
    11258,
    13126,
    363,
    111,
  ],
  [{ compact: false, 'rev-types-every': 6 }, 11251, 13404, 375, 117],
];
test('Inverse ordering, walks, assignment and deferred supply on the first level', () => {
  const w = new World(readGrid(boards[0].split('\n')));
  for (const [overrides, nodes, stored, moves, pushes] of variants) {
    const result = finish(reverse(w, resolveOptions({ strategy: 'reverse', nodes: 18000, ...overrides })));
    const s = result.stats;
    assert.equal(result.end, 'solved');
    assert.deepEqual(
      [s.nodes, s.stored, result.route.commands.length, result.route.actions.length],
      [nodes, stored, moves, pushes],
    );
    assert.equal(replay(w.problem, result.route.commands).solved, true);
  }
});

test('A route respects the prescribed exit component even in a one-dimensional system', () => {
  const p = {
    edges: [
      [-1, 1],
      [0, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, -1],
    ],
    opposite: [1, 0],
    start: { boxes: [2], player: 0 },
    goals: [4],
  };
  const w = new World(p, false);
  const o = resolveOptions({ strategy: 'reverse' });
  assert.deepEqual(finish(reverse(w, o, { end: 1 })).route.commands, [2, 2, 2]);
  assert.equal(finish(reverse(w, o, { end: 5 })).end, 'exhausted');
  assert.equal(finish(reverse(w, o, { maxNodes: 1 })).end, 'timeout');
});

test('Matching provides a verifiable set of more demands than available slots', () => {
  const result = match([[1, 2], [2], [1], [3]], 4);
  assert.equal(result.size, 3);
  const { rows, slots } = result.witness();
  assert.deepEqual(rows.sort(), [0, 1, 2]);
  assert.deepEqual(slots.sort(), [1, 2]);
});

test('The closed set compares complete records across page boundaries and table growth', () => {
  const p = readGrid(boards[0].split('\n'));
  const w = new World(p);
  for (const packed of [true, false]) {
    const records = new Records(w, () => true, packed);
    const rows = [];
    for (let a = 6; a < w.cells.length; a++)
      for (let b = 5; b < a; b++)
        for (let c = 4; c < b; c++) {
          const boxes = [...w.cells.slice(0, 3), w.cells[c], w.cells[b], w.cells[a]];
          const player = w.cells[3];
          assert.equal(records.find(boxes, player), -1);
          const id = records.append(-1, player);
          rows[id] = { boxes, player };
        }
    assert.ok(rows.length > 4096);
    for (const [id, s] of rows.entries()) {
      assert.equal(records.find(s.boxes, s.player), id);
      assert.deepEqual(records.state(id), s);
    }
  }
});

test('Inverse keyframes span rank words, pages, hash growth and unindexed macro steps', () => {
  const initial = Array.from({ length: 14 }, (_, i) => 4 * i + 1);
  const w = new World(
    {
      edges: Array.from({ length: 61 }, (_, i) => [i === 0 ? -1 : i - 1, i === 60 ? -1 : i + 1]),
      opposite: [1, 0],
      start: { boxes: initial, player: 0 },
      goals: initial,
    },
    false,
  );
  const compact = new Records(w, () => true, true, 2, true);
  const plain = new Records(w, () => true, true, 2);
  const all = [];
  // Three additional roots force keyframes onto the sign bit.
  for (const player of [3, 4, 7]) {
    for (const db of [compact, plain]) {
      assert.equal(db.find(initial, player), -1);
      db.append(-1, player);
    }
  }
  let parent = -1;
  for (let i = 0; i <= 8750; i++) {
    const gray = i ^ (i >>> 1),
      boxes = initial.map((p, j) => p + ((gray >>> j) & 1));
    const bit = 31 - Math.clz32(i & -i);
    const action = i ? { from: boxes[bit], dir: (gray >>> bit) & 1 ? 0 : 1 } : undefined;
    const indexed = i < 5200 || i % 11 === 0;
    const player = indexed ? 60 : 0;
    for (const db of [compact, plain]) {
      if (indexed) assert.equal(db.find(boxes, player), -1);
      const id = db.append(parent, player, action, indexed);
      assert.equal(id, i + 3);
      db.set(id, 0, 42 + i);
      db.set(id, 1, i % 43);
    }
    parent = i + 3;
    all.push({ boxes, player, indexed, action });
  }
  assert.equal(compact.keyframes, 3 + Math.ceil(all.length / 4));
  assert.ok(compact.bytes < plain.bytes);
  assert.throws(() => compact.relink(8, 3, all[1].action), /immutable/);
  for (const [i, { boxes, player, indexed, action }] of all.entries()) {
    const id = i + 3;
    assert.equal(compact.get(id, 0), i + 42);
    assert.equal(compact.get(id, 1), i % 43);
    if (action) assert.deepEqual(compact.action(id), action);
    assert.deepEqual(compact.state(id), { boxes, player });
    if (indexed) assert.equal(compact.find(boxes, player), id);
  }
  assert.deepEqual(compact.path(parent, true), plain.path(parent, true));
});

test('Sparse inverse keyframes keep sorted site identifiers and fall back for oversized headers', () => {
  const w = new World(readGrid(['@' + ' '.repeat(79) + '$ .']), false);
  const db = new Records(w, () => true, true, 2, true);
  let parent = -1;
  for (let i = 0; i < 75; i++) {
    const from = 80 - i;
    assert.equal(db.find([from], 0), -1);
    parent = db.append(parent, 0, i ? { from, dir: 3 } : undefined);
    assert.deepEqual(db.state(parent), { boxes: [from], player: 0 });
  }
  assert.equal(db.keyframes, 19);
  const wide = new World(readGrid(['@' + ' '.repeat(4100) + '$ .']), false);
  assert.equal(new Records(wide, () => true, true, 2, true).keyframes, undefined);
  assert.equal(new Records(w, () => true, false, 2, true).keyframes, undefined);
});
