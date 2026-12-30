import assert from 'node:assert/strict';
import test from 'node:test';
import { World } from '../src/gsa/transport/world.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { assignmentFamily } from '../src/gsa/assignment-family.ts';

// Independent small-instance oracle. States record exactly the set of
// destinations used so far. No costs or choices are reused across calls.
function price(rows) {
  let best = new Map([[0, 0]]);
  for (const row of rows) {
    const next = new Map();
    for (const [mask, value] of best)
      for (const [j, edge] of row.entries()) {
        if (mask & (1 << j)) continue;
        const key = mask | (1 << j);
        if (value + edge < (next.get(key) ?? Infinity)) next.set(key, value + edge);
      }
    best = next;
  }
  return best.get((1 << rows.length) - 1) ?? Infinity;
}

test('Deferred dual updates preserve every sibling cost, including unreachable and tied destinations', () => {
  let seed = 7943;
  const pick = (n) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % n;
  for (let n = 1; n <= 7; n++) {
    const ids = Array.from({ length: n }, (_, i) => i);
    const value = () => (pick(3) ? pick(9) - 4 : Infinity);
    for (let trial = 0; trial < 30; trial++) {
      const rows = ids.map((i) => ids.map((j) => (i === j ? pick(7) - 3 : value())));
      const a = assignmentFamily(rows, (row, j) => row[j]);
      assert.equal(a.total, price(rows));
      for (const i of ids) {
        // Failed augmentations must leave no holes in later searches.
        assert.equal(
          a.replace(
            i,
            ids.map(() => Infinity),
          ),
          Infinity,
        );
        for (let step = 0; step < 4; step++) {
          const row = ids.map(value);
          assert.equal(a.replace(i, row), price(rows.with(i, row)));
        }
        assert.equal(a.replace(i, rows[i]), a.total);
      }
    }
  }
  const empty = assignmentFamily([], () => Infinity);
  assert.equal(empty.total, 0);
  assert.throws(() => empty.replace(0, []), RangeError);
});

test('An equally priced vacant destination ends the augmentation after one scan', () => {
  const n = 77;
  let probes = 0;
  const block = Array(n).fill(1);
  const a = assignmentFamily(block, (price) => {
    probes++;
    return price;
  });
  assert.equal(a.total, n);
  assert.equal(probes, n * n);
  for (let i = 0; i < n; i++) {
    probes = 0;
    assert.equal(a.replace(i, 3), n + 2);
    assert.equal(probes, n);
  }
});

test('A dive can alternate independent site-major prices without charging unused transposes', () => {
  const w = new World(
    {
      edges: Array.from({ length: 11 }, (_, p) => [p < 10 ? p + 1 : -1, p ? p - 1 : -1]),
      opposite: [1, 0],
      start: { player: 0, boxes: [2, 4, 6] },
      goals: [3, 7, 10],
    },
    false,
  );
  const forward = assignment(w, w.goals, true);
  const reverse = assignment(w, w.start.boxes, false);
  assert.equal(forward.transposeBytes + reverse.transposeBytes, 0);
  const parent = w.start.boxes;
  const a = forward.family(parent);
  assert.equal(reverse.transposeBytes, 0);
  const b = reverse.family(parent);
  const bytes = Int32Array.BYTES_PER_ELEMENT * w.size * parent.length;
  for (const p of w.cells) {
    for (const [f, m] of [
      [a, forward],
      [b, reverse],
    ]) {
      assert.equal(m.transposeBytes, bytes);
      for (const [i] of parent.entries()) {
        const rows = parent
          .with(i, p)
          .map((x) => m.maps.map((column) => (column[x] < 0 ? Infinity : column[x])));
        assert.equal(f.replace(i, p), price(rows));
      }
    }
  }
});
