import assert from 'node:assert/strict';
import test from 'node:test';
import { board } from '../src/games/pico/board.ts';
import { planPushes } from '../src/gsa/push-portfolio.ts';
import { policies, featureSearch } from '../src/gsa/feature-search.ts';
import { interleave } from '../src/gsa/factor-transport.ts';

function replay(b, mode, limit = 3000) {
  const plan = planPushes(b, b.start, limit, mode);
  if (plan.status === 'solved') {
    const end = plan.moves.reduce((s, id) => {
      const next = b.step(s, id);
      assert.notEqual(s, next, 'no blocked command in a solution');
      return next;
    }, b.start);
    assert.ok(b.solved(end));
  }
  return plan;
}

test('All policies reconstruct legal actions, including a backward macro', () => {
  const b = board('#########\n#   .   #\n#  $  $ #\n# @   . #\n#       #\n#########');
  for (const mode of ['features', ...policies]) assert.equal(replay(b, mode).status, 'solved', mode);
  assert.equal(planPushes(b, b.start, 0).status, 'budget');
});

test('Two disjoint cargo tracks share one operator', () => {
  const b = board('##########\n#@  $  . #\n# ########\n#   $  . #\n##########');
  const result = replay(b, 'factor');
  assert.equal(result.strategy, 'factor');
  assert.equal(result.actions.length, 6);
});

test('Interleave dependent tasks without inventing or dropping an action', () => {
  const result = interleave(
    0,
    [
      ['start', 'ship'],
      ['authorize', 'release'],
    ],
    (s, a) => {
      const order = ['authorize', 'start', 'release', 'ship'];
      if (order[s] === a) return s + 1;
    },
    String,
    20,
  );
  assert.deepEqual(result.actions, ['authorize', 'start', 'release', 'ship']);
});

test('Dynamic retargeting uses a reachable inverse witness', () => {
  const model = {
    key: String,
    solved: (v) => v === 16,
    distance: (x, y) => Math.abs(x - y),
    roots: () => [16],
    features: (v, r) => ({
      distance: r ? v : 16 - v,
      remaining: 1,
      nearest: 1,
      regions: 1,
      mobility: 1,
      inaccessible: 0,
      atoms: [v],
      prefixes: [0],
      landmarks: 0,
      spread: 16 - v,
    }),
    *moves(v, r) {
      yield { state: v + (r ? -1 : 1), actions: [1] };
    },
  };
  const result = featureSearch(model, 0, { limit: 20, window: 2 });
  assert.equal(result.status, 'solved');
  assert.ok(result.retargets > 1);
  assert.equal(
    result.actions.reduce((x, y) => x + y),
    16,
  );
  assert.ok(policies.every((p) => result.stats[p] > 0));
});

function possible(b) {
  const q = [b.start],
    vis = new Set();
  for (const s of q) {
    if (b.solved(s)) return true;
    for (let id = 1; id <= 4; id++) {
      const n = b.step(s, id);
      const key =
        n.player +
        '/' +
        n.boxes
          .slice()
          .sort((a, b) => a - b)
          .join();
      if (!vis.has(key)) {
        vis.add(key);
        q.push(n);
      }
    }
  }
  return false;
}
test('Cross-check 150 deterministic states against independent primitive BFS', () => {
  const b = board('######\n#@ $ #\n#  #.#\n#    #\n# $. #\n######');
  const cells = [...b.floor];
  let seed = 422,
    solved = 0;
  function pick() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % cells.length;
  }
  for (let i = 0; i < 150; i++) {
    const sample = new Set();
    while (sample.size < 5) sample.add(cells[pick()]);
    const [player, a, c, g, h] = [...sample];
    const start = { player, boxes: [a, c] },
      goals = [g, h];
    const p = { ...b, start, goals, solved: (s) => s.boxes.every((q) => goals.includes(q)) };
    const ok = possible(p);
    if (ok) solved++;
    for (const mode of ['compact', 'features', ...policies]) {
      const result = replay(p, mode);
      assert.equal(result.status, ok ? 'solved' : 'exhausted', mode + ' case ' + i);
    }
  }
  assert.equal(solved, 18);
});

test('Automatic search switches to feature queues above compact capacity', () => {
  const wall = '#'.repeat(39);
  const b = board([wall, '#@ $' + ' '.repeat(33) + '.#', wall].join('\n'));
  assert.equal(replay(b, 'auto').strategy, 'features');
});

test('A memory limit leaves the verdict open', () => {
  const model = {
    key: String,
    solved: (v) => v === 5,
    features: (v) => ({
      distance: 5 - v,
      nearest: 1,
      remaining: 1,
      regions: 1,
      mobility: 1,
      inaccessible: 0,
      atoms: [v],
      prefixes: [],
      landmarks: 0,
      spread: 1,
    }),
    *moves(v) {
      yield { state: v + 1, actions: [1] };
    },
  };
  assert.equal(featureSearch(model, 0, { limit: 20, maxStored: 2 }).status, 'budget');
});
