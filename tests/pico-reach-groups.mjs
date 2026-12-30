import test from 'node:test';
import assert from 'node:assert/strict';
import { ReachWorkspace, ReachGroups } from '../src/gsa/transport/reach-groups.ts';
import { supply } from '../src/gsa/transport/supply.ts';
import { SiteCuts } from '../src/gsa/transport/articulation.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { World, Walk } from '../src/gsa/transport/world.ts';
import { Sides, movesFor } from '../src/gsa/transport/distances.ts';

const hall = new World(
  readGrid([
    '###############',
    '#@    ###     #',
    '# $  $     .  #',
    '#  $  ### ..  #',
    '#     ###     #',
    '###############',
  ]),
  false,
);
const connected = new World(
  {
    edges: Array.from({ length: 19 }, (_, p) => [1, -1, 4, -4, 6, -6].map((d) => (p + d + 19) % 19)),
    opposite: [1, 0, 3, 2, 5, 4],
    start: { boxes: [1, 3, 7], player: 0 },
    goals: [6, 8, 12],
  },
  false,
);
function generator() {
  let n = 3031;
  return (k) => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) >>> 5) % k;
}

test('All positions on every side of an occupied site agree with independent walk floods', () => {
  const draw = generator();
  for (const w of [hall, connected]) {
    const cuts = new SiteCuts(w);
    for (let trial = 0; trial < 50; trial++) {
      const mask = Uint8Array.from(w.cells, () => Number(!draw(5)));
      cuts.measure(mask);
      const walk = new Walk(w);
      for (const p of w.cells) {
        if (mask[p]) continue;
        mask[p] = 1;
        const anchors = new Map();
        for (const q of w.cells) {
          const part = cuts.side(p, q);
          if (mask[q] || cuts.anchors[p] !== cuts.anchors[q]) {
            assert.equal(part, -1);
            continue;
          }
          assert.ok(part >= 0);
          const a = walk.visit(q, mask).anchor;
          if (!anchors.has(part)) anchors.set(part, a);
          assert.equal(anchors.get(part), a);
        }
        assert.equal(new Set(anchors.values()).size, anchors.size);
        mask[p] = 0;
      }
    }
  }
});

test('Lazy SCC closures match directed traversals when graphs alternate and targets exceed 256', () => {
  const draw = generator(),
    size = 317;
  const work = new ReachWorkspace(size);
  const graphs = Array.from({ length: 4 }, () => {
    const edges = Array.from({ length: size }, () => [draw(size), draw(7) === 0 ? draw(size) : -1]);
    return {
      saved: new ReachGroups(size),
      degree: 2,
      next: (v, d) => edges[v][d],
      targets: (v) => 1n << BigInt(v),
    };
  });
  for (let p = size - 1; p >= 0; p--)
    for (const g of graphs) {
      const reached = new Set([p]);
      let answer = 0n;
      for (const u of reached) {
        answer |= g.targets(u);
        for (let d = 0; d < g.degree; d++) if (g.next(u, d) >= 0) reached.add(g.next(u, d));
      }
      assert.equal(work.resolve(g, g.saved, p), answer);
    }
  const chain = 40000,
    deep = new ReachWorkspace(chain);
  const graph = {
    degree: 1,
    next: (p) => (p + 1 < chain ? p + 1 : -1),
    targets: (p) => (p === chain - 1 ? 1n : 0n),
  };
  assert.equal(deep.resolve(graph, new ReachGroups(chain), 0), 1n);
});

// Enumerate actual steps of one operator with a single mobile item.
// All previously delivered items are fixed obstacles throughout the walk.
function choices(w, start, player, parked, goals) {
  const todo = [[start, player]],
    seen = new Set([start * w.size + player]),
    available = new Set();
  function add(site, at) {
    const k = site * w.size + at;
    if (seen.has(k)) return;
    seen.add(k);
    todo.push([site, at]);
  }
  for (const [site, at] of todo) {
    if (goals.includes(site)) available.add(site);
    for (let d = 0; d < w.degree; d++) {
      const next = w.next(at, d);
      if (next < 0 || next === site || parked.has(next)) continue;
      add(site, next);
      if (w.back(at, d) === site) add(at, next);
    }
  }
  return [...available];
}
function shortage(rows, used = new Set()) {
  if (!rows.length) return 0;
  const [first, ...rest] = rows;
  let best = 1 + shortage(rest, used);
  for (const p of first) if (!used.has(p)) best = Math.min(best, shortage(rest, new Set(used).add(p)));
  return best;
}
test('Every supply macro keeps the exact sides and steps of individual floods', () => {
  const draw = generator();
  for (const w of [hall, connected]) {
    const sp = supply(w, w.goals, (p) => !!w.live[p], 32 << 20);
    for (let i = 0; i < 64; i++) {
      const boxes = [];
      while (boxes.length < 3) {
        const site = draw(w.size);
        if (!boxes.includes(site)) boxes.push(site);
      }
      const slow = new Sides(w, boxes);
      for (const player of w.regions(boxes)) {
        const state = { boxes, player },
          expected = [];
        boxes.forEach((p, j) => {
          if (w.goal[p]) return;
          for (const x of slow.routes(p, player, true, (site) => !!w.live[site], true)) {
            if (!w.goal[x.site]) continue;
            if (x.distance > 1) {
              const after = boxes.slice();
              after[j] = x.site;
              expected.push({ state: { player: x.player, boxes: after }, actions: movesFor(x, true) });
            }
            break;
          }
        });
        assert.deepEqual([...sp.placements(state)], expected);
      }
    }
    assert.ok(sp.metrics.supply_macros > 0);
  }
});
test('Supply deficits match independent operator steps and all partial assignments under eviction', () => {
  const draw = generator();
  for (const w of [hall, connected]) {
    const small = supply(w, w.goals, () => true, 8192),
      large = supply(w, w.goals, () => true, 32 << 20);
    for (let trial = 0; trial < 64; trial++) {
      const boxes = trial % 2 ? [w.goals[draw(w.goals.length)]] : [];
      while (boxes.length < w.goals.length) {
        const p = draw(w.size);
        if (!boxes.includes(p)) boxes.push(p);
      }
      const parked = new Set(boxes.filter((x) => w.goal[x]));
      for (const player of w.regions(boxes)) {
        const state = { player, boxes };
        const rows = boxes.filter((x) => !parked.has(x)).map((p) => choices(w, p, player, parked, w.goals));
        const expected = shortage(rows);
        assert.equal(small.deficit(state), expected);
        assert.equal(large.deficit(state), expected);
        assert.equal(large.deficit(state), expected);
      }
    }
    assert.ok(large.metrics.supply_misses > 0);
    assert.ok(large.metrics.supply_graphs < small.metrics.supply_graphs);
  }
});
