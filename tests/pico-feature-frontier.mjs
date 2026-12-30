import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boards } from '../src/games/pico/levels.ts';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { Run } from '../src/gsa/transport/run.ts';
import { Routes, replaced } from '../src/gsa/transport/routes.ts';
import { Frontier, Groups, RandomHeap, zero } from '../src/gsa/transport/frontier.ts';
import { Novelty, weigh } from '../src/gsa/transport/features.ts';
import { SearchTree } from '../src/gsa/transport/tree.ts';

test('Macro paths, including returning to the same site on another side, replay in both directions', () => {
  let seen = 0,
    turns = 0;
  for (const board of boards) {
    const w = new World(readGrid(board.split('\n')));
    const scan = new Routes(w);
    for (const inverse of [false, true]) {
      const start = inverse ? { boxes: w.goals, player: w.regions(w.goals)[0] } : w.start;
      for (const [i, b] of start.boxes.entries()) {
        const unique = new Set();
        for (const move of scan.enumerate(start, b, inverse, new Int32Array(w.size))) {
          const state = { player: move.player, boxes: replaced(start.boxes, i, move.to) };
          const key = w.key(state);
          assert.equal(unique.has(key), false);
          unique.add(key);
          const final = w.follow(inverse ? state : start, move.via);
          assert.ok(final);
          assert.equal(w.key(final), inverse ? w.key(start) : key);
          if (move.to === b && w.key(start) !== key) turns++;
          seen++;
        }
      }
    }
  }
  assert.ok(seen > 100);
  assert.ok(turns > 0);
});

test('Random removal preserves a strict priority queue and retry revisits the same bucket', () => {
  const h = new RandomHeap((a, b) => a < b);
  for (let i = 0; i < 121; i++) h.push((i * 31) % 121);
  for (let i = 0; i < 61; i++) h.pop((43 * i) % h.data.length);
  let last = -1;
  while (h.data.length) {
    const x = h.pop();
    assert.ok(x > last);
    last = x;
  }
  const f = new Frontier(resolveOptions({ 'fess-jump': false }));
  for (let id = 0; id < 2; id++) {
    const cell = f.project({ rank: [id], cell: [id] });
    for (let j = 0; j < 2; j++) f.push({ cell, id, version: 1, weight: 1, dead: false }, j, 0, zero());
  }
  assert.equal(f.select(-1, 0, () => true).id, 0);
  f.retry();
  assert.equal(f.select(-1, 0, () => true).id, 0);
  assert.equal(f.select(-1, 0, () => true).id, 1);
});

const flavor = { pull: false, pf: false, hf: false, novelty: 0, types: 0 };
const move = (to, weight = 1) => ({
  ...zero(),
  index: 0,
  phase: 0,
  to,
  from: 2,
  anchor: 0,
  side: 0,
  dir: 1,
  via: [{ from: 2, dir: 1 }],
  facts: [],
  weight,
  advisors: 0,
  tier: 0,
  displaces: false,
  explorer: false,
});
test('Novelty credit is limited per expansion without consuming the next unseen candidate', () => {
  const cfg = resolveOptions(),
    novelty = new Novelty(),
    node = { cell: 2, state: { boxes: [2] } };
  function run() {
    const moves = [move(3), move(4)];
    weigh(
      node,
      { parent: zero(), phase: 0, moves },
      { ...flavor, novelty: 1 },
      cfg,
      novelty,
      new Set(),
      false,
    );
    return moves.map((m) => m.weight);
  }
  assert.deepEqual(run(), [0, 1]);
  assert.deepEqual(run(), [1, 0]);
  assert.deepEqual(run(), [1, 1]);
  node.cell = 4;
  assert.deepEqual(run(), [0, 1]);
  const groups = new Groups();
  for (let i = 0; i < 33; i++) {
    groups.add(i);
    groups.join(0, i);
  }
  assert.equal(groups.size(0), 32);
  assert.equal(groups.size(32), 1);
});

test('Legacy novelty consumes the full batch and ignores new access facts and reopened windows', () => {
  const cfg = resolveOptions({ 'fix-invariants': false, novelty2: false });
  const novelty = new Novelty();
  const node = { cell: 2, state: { boxes: [2] } };
  function score(positions, offset = 0) {
    const moves = positions.map((p) => ({ ...move(p), facts: ['passage'] }));
    weigh(
      { ...node, offset },
      { parent: zero(), phase: 0, moves },
      { ...flavor, novelty: 1 },
      cfg,
      novelty,
      new Set(),
      false,
    );
    return moves.map((m) => m.weight);
  }
  assert.deepEqual(score([3, 4]), [0, 1]);
  assert.deepEqual(score([3, 4]), [1, 1]);
  assert.deepEqual(score([5], 1), [1]);
  assert.deepEqual(score([5]), [0]);
  assert.equal(novelty.count, 2);
});

test('Reparenting invalidates stale tickets. A cheaper direct arc cannot create an ancestry cycle', () => {
  const w = new World(readGrid(['########', '#@ $  .#', '########']), false);
  const run = new Run(w, resolveOptions({ 'move-window': 1 }), 'macro');
  const state = (x) => ({ boxes: [x], player: 0 });
  const policy = {
    flavor,
    evaluate: (s) => ({ actual: zero(), own: { rank: [-s.boxes[0]], cell: [s.boxes[0]] } }),
    analyze: () => ({ parent: zero(), phase: 0, moves: [move(3), move(4)] }),
  };
  const t = new SearchTree(run, policy);
  const root = t.root(state(2));
  const dest = t.add(state(3), root, move(3));
  const leaf = t.add(state(4), dest, move(4));
  const rev = t.add(state(3), root, move(3, 0));
  assert.equal(rev, dest);
  assert.equal(dest.weight, 0);
  assert.equal(dest.version, 1);
  assert.equal(t.add(state(3), leaf, move(3, -3)), undefined);
  assert.equal(dest.parent, root.id);
  t.retarget({
    ...policy,
    evaluate: (s) => ({ actual: zero(), own: { rank: [s.boxes[0]], cell: [s.boxes[0]] } }),
  });
  assert.equal(dest.cell, root.cell);
  assert.equal(t.reused, 3);
});
