import test from 'node:test';
import assert from 'node:assert/strict';
import { distances, toPass } from '../../../../../src/gsa/goal-distances.mjs';
import { coverageGoal, contactGoal, reached } from '../../../../../src/gsa/regressed-goals.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { basis } from '../../../../../src/gsa/intervention-effects.mjs';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
test('AN565-567 same suffix for all four histories and no credit beyond a terminal', () => {
  const games = [0, 1, 2].flatMap((i) => unpack('AN566-' + i));
  assert.equal(new Set(games.map((g) => g.code)).size, 137);
  for (const g of games)
    for (const t of g.tests) {
      assert.equal(t.edges.length, 4);
      for (const [j, e] of t.edges.entries()) {
        assert.ok(g.paths[j].at(-1).valid);
        assert.equal(g.paths[j].at(-1).after, e.before);
        assert.equal(e.i, t.i);
      }
    }
});
test('AN568 amplitude matches can never include a terminal image', () => {
  for (const name of ['AN568', 'AN570'])
    for (const g of read(name + '.json').rows)
      for (const r of g.routes)
        for (const t of r.steps) {
          const controls = t.controls.filter((c) => c.pass !== null);
          assert.equal(t.contribution, controls.filter((c) => !c.pass).length / controls.length);
          for (const c of t.controls.filter((c) => c.equal)) {
            assert.notEqual(c.n, null);
            assert.equal(t.n, c.n);
          }
        }
});
test('AN569 a terminal producer can be reached through a shortcut, but not through contradictory transitions', () => {
  const edge = (before, i, after) => ({ before, i, after, valid: true });
  const e = [edge('a', 0, 'b'), edge('b', 1, 'c'), edge('a', 2, 'c'), { before: 'c', i: 3, pass: true }];
  assert.deepEqual(toPass(e, 'a', 3).path, [2, 3]);
  assert.equal(toPass(e, 'a', 1).path, null);
  assert.deepEqual(toPass([...e, edge('a', 2, 'z')], 'a', 3).path, [0, 1, 3]);
  assert.equal(toPass(e.slice(0, -1), 'a', 5).path, null);
  assert.deepEqual(distances(e, ['b', 'c'], 1).get('a'), [0]);
});
test('AN571 conjunctive completion preserves producers and prevents a destructive last step', () => {
  const s = [[0, 0, 0, 0]],
    block = basis({
      origin: { frame: s },
      results: [[[1, 2, 0, 0]], [[0, 1, 0, 0]], s].map((frame) => ({ frame, comparable: true })),
    });
  const g = coverageGoal(block, scene(s), [0, 1, 2], 3, new Set());
  assert.deepEqual(g.route, [0, 1]);
  assert.ok(reached(g, [[1, 1, 0, 0]]));
  assert.ok(!reached(g, [[1, 2, 0, 0]]));
  assert.equal(coverageGoal(block, scene(s), [0, 1, 2], 1, new Set()), undefined);
});
test('AN572 relative contact regression transfers under colour, shape and action changes', () => {
  for (const [x, y, c, b, size, i] of [
    [1, 1, 3, 6, 1, 0],
    [2, 2, 5, 4, 2, 1],
    [3, 3, 7, 2, 1, 1],
  ]) {
    const f = Array.from({ length: 9 }, () => Array(12).fill(0));
    for (let t = 0; t < size; t++) {
      f[y + t][x] = c;
      f[y + t][x + 6] = b;
    }
    const tracks = [...new MotionTree(f).tracks];
    const [subject] = tracks.find(([, p]) => p.color === c),
      [target] = tracks.find(([, p]) => p.color === b);
    const rows = [0, 1].map((k) => ({
      i: k,
      roles: [{ key: subject }],
      actual: { [subject]: [i === k ? 2 : -2, 0], [target]: [0, 0] },
    }));
    const g = contactGoal(f, rows, [0, 1], 4, new Set());
    assert.deepEqual(g.route, [i, i, i]);
    assert.ok(!reached(g, f));
    assert.equal(contactGoal(f, rows, [0, 1], 2, new Set()), undefined);
  }
});
test('AN574-576 the public budget, receipts and causal comparisons cover every arm', () => {
  const { total, rows } = read('AN576.json'),
    replay = read('AN576-replay.json');
  assert.equal(rows.length, 137);
  for (const [arm, stats] of Object.entries(total)) {
    const trials = replay.checks.flatMap((r) => r.trials.filter((t) => t.arm === arm));
    assert.equal(trials.length, stats.passed);
    assert.ok(replay.checks.every((c) => c.completed > 0));
    assert.equal(stats.passed - total.reference.passed, stats.added - stats.lost);
  }
  for (const { results } of rows)
    for (const runs of Object.values(results)) {
      assert.equal(runs.length, 3);
      runs.forEach((r, i) => {
        assert.ok(r.path.split('/').length <= 8);
        assert.equal(r.path.split('/')[0], results.reference[i].path.split('/')[0]);
      });
    }
});
test('AN575 action substitution preserves the budget and a genuine equal-volume contrast excludes terminal images', () => {
  for (const t of read('AN575.json').rows) {
    assert.notEqual(t.route[0], t.other);
    assert.ok(t.prefix.length + t.route.length <= 8);
    if (t.actualEqual) {
      assert.notEqual(t.chosen.n, null);
      assert.equal(t.control.n, t.chosen.n);
    }
  }
});
test('AN576 speculative veto respects observed terminal evidence and distinct controls', () => {
  for (const j of [0, 1, 2])
    for (const g of unpack('AN576-' + j)) {
      for (const arm of ['observed', 'cautious', 'challenge'])
        for (const r of g.branches[arm])
          for (const { goal } of r.events) {
            if (!goal) continue;
            const best = goal.route[0];
            if (arm === 'observed' || goal.kind === 'pass') assert.equal(goal.target, best);
            if (goal.kind !== 'pass') {
              assert.notEqual(arm, 'observed');
              assert.ok(goal.margin.find((m) => m[0] === best)[1] > 0);
            }
          }
    }
});

import { vetoed } from '../../../../../src/gsa/goal-revision.mjs';
test('AN576 the previous veto concerns only the exact contradicted step', () => {
  const pair = { stage: 'veto', seq: [3, 1], at: 'finish' };
  assert.equal(vetoed(pair, 1), true);
  assert.equal(vetoed(pair, 3), false);
  assert.equal(vetoed({ ...pair, at: 'start' }, 3), true);
  assert.equal(vetoed(null, 1), false);
});
