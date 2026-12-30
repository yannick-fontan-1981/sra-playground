import test from 'node:test';
import assert from 'node:assert/strict';
import { World, replay } from '../src/gsa/transport/world.ts';
import { closedRoot, searchGraph } from '../src/gsa/transport/observed.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { Geometry } from '../src/gsa/transport/geometry.ts';
import { Checks, reasons } from '../src/gsa/transport/checks.ts';
import { hasSuppliers, immobilized } from '../src/gsa/transport/residual.ts';
import { pullZoneDead, trappedPull } from '../src/gsa/transport/inverse-zones.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';

// Independent exhaustive graph. Do not call World.steps, routes, distance
// tables, pruning, or a production flood when determining the winners.
function exact({ edges, opposite, goals }, pull) {
  const states = new Map(),
    winning = new Set();
  function* subsets(prefix, first) {
    if (prefix.length === goals.length) yield prefix;
    else for (let i = first; i < edges.length; i++) yield* subsets([...prefix, i], i + 1);
  }
  for (const boxes of subsets([], 0)) {
    const left = new Set(edges.keys());
    for (const p of boxes) left.delete(p);
    while (left.size) {
      const player = left.values().next().value;
      const walk = new Set([player]);
      for (const v of walk) {
        left.delete(v);
        for (const q of edges[v]) if (q >= 0 && !boxes.includes(q)) walk.add(q);
      }
      const s = { boxes, player, walk, prev: [], next: [] };
      for (const p of walk) states.set(p + '/' + boxes, s);
      if (goals.every((p) => boxes.includes(p))) winning.add(s);
    }
  }
  const nodes = new Set(states.values());
  for (const s of nodes)
    for (const from of s.boxes) {
      for (const [d, to] of edges[from].entries()) {
        if (to < 0 || s.boxes.includes(to) || !s.walk.has(pull ? to : edges[from][opposite[d]])) continue;
        const player = pull ? edges[to][d] : from;
        const boxes = s.boxes.map((x) => (x === from ? to : x)).sort((a, b) => a - b);
        if (player < 0 || boxes.includes(player)) continue;
        const next = states.get(player + '/' + boxes);
        next.prev.push({ state: s, from, to, dir: d, player });
        s.next.push({ from, to, dir: d, state: next });
      }
    }
  for (const s of winning) for (const move of s.prev) winning.add(move.state);
  return { nodes, winning };
}

function circuit() {
  const edges = Array.from({ length: 10 }, (_, i) => [(i + 9) % 10, (i + 1) % 10, -1, -1, -1, -1]);
  for (const [d, ...path] of [
    [2, 0, 4, 7],
    [4, 1, 5, 9, 1],
    [2, 2, 3, 2],
  ]) {
    for (let i = 1; i < path.length; i++) {
      edges[path[i - 1]][d] = path[i];
      edges[path[i]][d + 1] = path[i - 1];
    }
  }
  return { edges, opposite: [1, 0, 3, 2, 5, 4], goals: [3, 6, 9], start: { player: 1, boxes: [2, 4, 7] } };
}

const boards = [
  readGrid(['@    ', ' $ $ ', ' . . ']),
  readGrid(['.   #', '  $  ', '#$ # ', '  . @']),
  readGrid(['.   .', '## ##', ' $ $ ', ' @$ .']),
  readGrid(['#  #  ', '   $ .', '@$#* #', '#  # .']),
  circuit(),
  {
    edges: [
      [-1, 1, 1, 1],
      [0, 2, 0, 0],
      [1, 3, -1, -1],
      [2, 4, -1, -1],
      [3, -1, -1, -1],
    ],
    opposite: [1, 0, 3, 2],
    goals: [1, 3, 4],
    start: { player: 2, boxes: [0, 3, 4] },
  },
  {
    edges: [
      [1, 1, -1, -1],
      [0, 0, 2, -1],
      [-1, -1, 3, 1],
      [-1, -1, -1, 2],
    ],
    opposite: [1, 0, 3, 2],
    goals: [0, 3],
    start: { player: 0, boxes: [1, 3] },
  },
  // Both directions on a two-site loop exchange the operator and the payload.
  {
    edges: [
      [1, 1],
      [0, 0],
    ],
    opposite: [1, 0],
    goals: [1],
    start: { player: 1, boxes: [0] },
  },
  {
    edges: [
      [1, 1, -1, -1],
      [0, 0, 2, -1],
      [-1, -1, -1, 1],
    ],
    opposite: [1, 0, 3, 2],
    goals: [1],
    start: { player: 1, boxes: [0] },
  },
];
const cfg = resolveOptions({ 'diag-dead': 'true', 'frozen-hall': true, 'lazy-cluster': false });
for (const pull of [false, true])
  test(
    'No ' + (pull ? 'pull' : 'push') + ' deadlock proof can reject an independently solvable state',
    () => {
      let audited = 0,
        branches = 0,
        dead = 0;
      for (const [board, problem] of boards.entries()) {
        const w = new World(problem, false),
          g = new Geometry(w);
        const dist = assignment(w, w.goals, !pull).nearest;
        const checks = new Checks(g, dist, cfg, undefined, pull);
        const { nodes, winning } = exact(problem, pull);
        for (const s of nodes) {
          const key = board + '/' + s.player + '/' + s.boxes;
          const reachable = winning.has(s);
          const proof = pull
            ? pullZoneDead(w, s, dist, 150) || trappedPull(g, s, dist, 150)
            : immobilized(w, s, cfg).misplaced ||
              !hasSuppliers(w, s.boxes, w.goals, []) ||
              checks.zones.dead(s);
          if (proof) {
            assert.ok(!reachable, 'Rejected winning root ' + key);
            dead++;
          }
          if (!reachable) continue;
          audited++;
          const occ = w.mask(s.boxes);
          const expected = s.next
            .map((m) => m.from + '/' + m.dir + '/' + m.to + '/' + m.state.player + '/' + m.state.boxes)
            .sort();
          const actual = [...w.steps(s, pull)]
            .map(({ action, state, index }) => {
              const d = pull ? w.opposite[action.dir] : action.dir;
              return (
                s.boxes[index] +
                '/' +
                d +
                '/' +
                state.boxes[index] +
                '/' +
                w.walk(state).anchor +
                '/' +
                state.boxes.slice().sort((a, b) => a - b)
              );
            })
            .sort();
          assert.deepEqual(actual, expected, key);
          for (const { from, to, player, dir } of s.prev) {
            const side = w.opposite.findIndex((_, d) => s.walk.has(w.back(to, d)));
            const m = { from, to, player, dir, side, occ, walk: s.walk, anchor: s.player, via: [] };
            const reason = pull ? checks.inverse(m, false) : checks.forward(s.boxes, m);
            assert.equal(
              reasons[reason],
              'live',
              key + ' transfer ' + from + '->' + to + ' rejected by ' + reasons[reason],
            );
            branches++;
          }
        }
      }
      assert.ok(audited > 100 && branches > 100 && dead > 100, JSON.stringify({ audited, branches, dead }));
    },
  );

test('Two ports to one neighbour can reverse a load on an apparently empty leaf', async () => {
  // Push left, swap over a second pair of ports and push right. The
  // operator could not get behind the load without visiting station 0.
  const problem = {
    edges: [
      [-1, 1, 1, 1],
      [0, 2, 0, 0],
      [1, -1, -1, -1],
    ],
    opposite: [1, 0, 3, 2],
    goals: [2],
    start: { player: 2, boxes: [1] },
  };
  assert.ok(replay(problem, [1, 3, 2])?.solved);
  for (const close of [false, true]) {
    const w = new World(problem, close);
    assert.equal(closedRoot(w, 32), undefined);
    for (const strategy of ['full', 'reverse', 'fa2', 'all']) {
      const result = await searchGraph(problem, 3, {
        settings: { strategy, nodes: 1024, 'close-holes': close },
      });
      assert.ok(result?.moves, JSON.stringify({ strategy, result }));
      assert.equal(result.moves.length, 3);
      assert.ok(replay(problem, result.moves)?.solved);
    }
  }
});
