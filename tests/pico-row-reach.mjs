import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World, Walk } from '../src/gsa/transport/world.ts';
import { RowReach } from '../src/gsa/transport/row-reach.ts';
import { Routes } from '../src/gsa/transport/routes.ts';
import { access } from '../src/gsa/transport/features.ts';
import { regions } from '../src/gsa/transport/rooms.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { boards } from '../src/games/pico/levels.ts';

function rectangle(width, height, reversed = false) {
  const size = width * height;
  const site = (x) => (reversed ? size - x - 1 : x);
  const inside = (x) => (x >= 0 && x < size ? site(x) : -1);
  const labels = Array.from({ length: size }, (_, i) => site(i));
  const edges = labels.map((x) => [
    inside(x - width),
    inside(x + width),
    x % width ? site(x - 1) : -1,
    (x + 1) % width ? site(x + 1) : -1,
  ]);
  return new World(
    {
      edges,
      labels,
      stride: width,
      opposite: [1, 0, 3, 2],
      goals: [site(size - 1)],
      start: { boxes: [site(1)], player: site(0) },
    },
    false,
  );
}
function compare(w, rows, mask, source, extra) {
  const occ = mask.slice();
  if (extra >= 0) occ[extra] = 1;
  const want = new Walk(w).visit(source, occ);
  const got = rows.visit(source, extra);
  assert.equal(got.anchor, want.anchor);
  let contacts = 0;
  for (const p of w.cells)
    if (occ[p]) for (let d = 0; d < w.degree; d++) if (want.has(w.back(p, d))) contacts++;
  assert.equal(got.occupiedSides(), contacts);
  assert.equal(got.regions(), regions(w, occ));
  for (const p of w.cells) assert.equal(got.has(p), want.has(p));
  for (const edge of [-1, w.size, w.size + 1]) assert.equal(got.has(edge), false);
}
test('Row floods agree with vertex traversals across word boundaries and renamed sites', () => {
  let value = 901;
  for (const width of [5, 31, 32, 33, 63, 64, 65, 103])
    for (const reverse of [true, false]) {
      const w = rectangle(width, 6, reverse),
        rows = RowReach.create(w);
      assert.ok(rows);
      for (let i = 0; i < 27; i++) {
        const mask = Uint8Array.from(w.cells, () =>
          Number((value = (Math.imul(value, 1664525) + 1013904223) >>> 0) >>> 24 < i * 7),
        );
        rows.prepare(mask);
        for (const extra of [-1, 0, 1, 31, 32, 33, 63, 64, 65, w.size - 1].filter((p) => p < w.size))
          compare(w, rows, mask, (i * 11 + extra + 1) % w.size, extra);
      }
    }
});
test('Forward and inverse row masks retain exactly the access facts of a per-item scan', () => {
  function measure(w, boxes, index, player, to, dist) {
    const state = { boxes, player };
    const before = w.walk(state),
      from = boxes[index],
      occupied = w.mask(boxes);
    occupied[from] = 0;
    const rows = RowReach.create(w);
    rows.prepare(occupied);
    rows.visit(player, to);
    occupied[to] = 1;
    const after = new Walk(w).visit(player, occupied);
    for (let variant = 0; variant < 16; variant++) {
      const flags = [1, 2, 4, 8].map((b) => !!(b & variant));
      const result = (child) => {
        const v = access(w, state, index, to, dist, before, child, occupied, ...flags);
        return { ...v, facts: v.facts.sort() };
      };
      assert.deepEqual(result(rows), result(after));
    }
  }
  for (const width of [34, 63, 64, 65, 98])
    for (const reverse of [true, false]) {
      const w = rectangle(width, 4, reverse);
      const dist = Int32Array.from(w.cells, (p) => (p % 17 === 5 ? -1 : 1));
      const boxes = [
        31,
        32,
        width + 29,
        width + 31,
        2 * width + 1,
        2 * width + 30,
        3 * width + 2,
        w.size - 1,
      ];
      for (let i = 0; i < boxes.length; i++)
        for (const to of [boxes[i], width + 30, width + 32, w.size - 2]) measure(w, boxes, i, 1, to, dist);
    }
});
test('A packed expansion preserves endpoint order, intermediate sides and operator membership', () => {
  for (const board of boards) {
    const w = new World(readGrid(board.split('\n'))),
      dist = new Int32Array(w.size);
    const packed = new Routes(w),
      scalar = new Routes(w, false);
    for (const inverse of [false, true])
      for (const from of w.start.boxes) {
        const collect = (r) =>
          Array.from(r.enumerate(w.start, from, inverse, dist), ({ walk, occ, ...step }) => [
            step,
            w.cells.filter((p) => walk.has(p)),
          ]);
        assert.deepEqual(collect(packed), collect(scalar));
      }
  }
});
test('A nonrectangular graph uses the adjacency walk even when it declares a misleading stride', () => {
  const plain = rectangle(33, 4);
  const w = new World({ ...plain.problem, stride: 16 }, false);
  assert.equal(RowReach.create(w), undefined);
  const [entry] = new Routes(w).enumerate(w.start, 1, false, new Int32Array(w.size));
  assert.ok(entry.walk instanceof Walk);
});
