import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { deletionCounts, branchRegions } from '../src/gsa/transport/articulation.ts';
import { Rooms, regions } from '../src/gsa/transport/rooms.ts';
import { Plan, EventOrder } from '../src/gsa/transport/placement.ts';
import { rankPrefix } from '../src/gsa/transport/features.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { macroLane } from '../src/gsa/transport/macro.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { compare } from '../src/gsa/transport/ordering.ts';

const hall = new World(
  readGrid([
    '###############',
    '#@    ###     #',
    '# $        .  #',
    '#  $  ### .   #',
    '#     ###     #',
    '###############',
  ]),
  false,
);
const loop = new World(
  {
    edges: Array.from({ length: 17 }, (_, p) => [1, -1, 3, -3, 6, -6].map((d) => (17 + p + d) % 17)),
    opposite: [1, 0, 3, 2, 5, 4],
    start: { boxes: [1, 2], player: 0 },
    goals: [6, 8],
  },
  false,
);
function samples() {
  let k = 18341;
  return (n) => {
    k = (Math.imul(k, 1664525) + 1013904223) >>> 0;
    return k % n;
  };
}
test('Deletion counts agree with a fresh flood, including isolated ignored fragments', () => {
  const roll = samples();
  for (const w of [hall, loop])
    for (let trial = 0; trial < 120; trial++) {
      const occupied = Uint8Array.from(w.cells, () => Number(roll(3) === 1));
      const ignore = Uint8Array.from(w.cells, () => Number(roll(5) < 3));
      const after = deletionCounts(w, occupied, ignore);
      for (const q of w.cells)
        if (!occupied[q]) {
          const next = occupied.slice();
          next[q] = 1;
          assert.equal(after[q], regions(w, next, ignore));
        }
    }
});
test('Moving endpoints preserve doorway counts, plan progress and event credit', () => {
  const roll = samples();
  const rooms = new Rooms(hall);
  assert.ok(rooms.groups.length >= 2);
  for (let trial = 0; trial < 30; trial++) {
    const selected = () => hall.cells.filter(() => roll(7) < 2);
    const plan = new Plan(
      hall,
      Array.from({ length: 8 }, () => ({ required: selected() })),
    );
    if (trial % 2)
      plan.order = new EventOrder(
        hall.goals.map((to) => ({ from: -1, to })),
        0,
      );
    const boxes = selected(),
      occ = hall.mask(boxes);
    const child = plan.children(occ, true);
    const sparse = branchRegions(hall);
    const direct = rooms.changing(occ),
      fest = rooms.changing(occ, true);
    for (const from of boxes)
      for (const to of hall.cells) {
        if (occ[to] && from !== to) continue;
        const next = occ.slice();
        next[from] = 0;
        next[to] = 1;
        assert.equal(sparse(next, from, to), regions(hall, next));
        assert.equal(direct.child(next, from, to), rooms.score(next));
        assert.equal(fest.child(next, from, to), rooms.score(next, true));
        assert.deepEqual(child(from, to, next), plan.status(next));
      }
  }
});
test('Bounded ranking retains the entire stable prefix, including ties and each later window', () => {
  const roll = samples();
  for (const n of [0, 1, 4, 9, 32, 61, 128, 503]) {
    const keys = Array.from({ length: n }, () => [roll(3), roll(7), roll(4)]);
    const expected = keys.map((_, i) => i).sort((a, b) => compare(keys[a], keys[b]));
    for (let k = 1; k < 70; k += 4) {
      const actual = rankPrefix(keys, k);
      assert.equal(new Set(actual).size, n);
      assert.deepEqual(actual.slice(0, k), expected.slice(0, k));
    }
  }
});
test('Lazy child scoring preserves decisions on every committed expansion', () => {
  const trace = (lazy) => {
    const cfg = resolveOptions({
      strategy: 'macro',
      nodes: 500,
      mem: 128,
      'lazy-child': lazy,
      'move-window': 2,
    });
    const expanded = [];
    const result = finish(
      macroLane(hall, cfg, {
        onStep: (_t, n, m) => expanded.push([n.id, m.from, m.to, m.anchor, m.packed, m.oop]),
      }),
    );
    assert.ok(expanded.length > 0);
    return [result.end, result.route, expanded];
  };
  assert.deepEqual(trace(true), trace(false));
});
