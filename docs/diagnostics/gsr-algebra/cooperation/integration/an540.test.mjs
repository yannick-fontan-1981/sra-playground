import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scene,
  edits,
  induceEffect,
  explain,
  signature,
  signedContrast,
  fit,
} from '../../../../../src/gsa/effect-laws.mjs';
import { RivalEffects, rival } from '../../../../../src/gsa/rival-effects.mjs';
import { bonuses } from '../../../../../src/gsa/causal-revision.mjs';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
function sample(x, y, c = 1, v = false) {
  const r = Array.from({ length: 6 }, () => Array(9).fill(0));
  r[y][x] = c;
  if (v) r[y + 1][x] = c;
  return scene(r);
}
test('AN532: translated patterns transfer across two recodings and distinct commands', () => {
  for (const [i, c, y, v] of [
    [2, 1, 1, false],
    [5, 7, 2, true],
    [4, 6, 3, false],
  ]) {
    const m = new RivalEffects(),
      a = sample(1, y, c, v),
      b = sample(2, y, c, v);
    m.train(a, i, b, 'first', []);
    const s = sample(5, y, c, v),
      t = sample(6, y, c, v),
      q = m.predict(s, i, 'other', [0]);
    assert.equal(fit(q.variants.relative, edits(s, t)), 1);
    assert.equal(fit(q.variants.local, edits(s, t)), 1);
    assert.ok(fit(q.variants.fixed, edits(s, t)) < 1);
    assert.equal(m.predict(s, i + 1, 'other', []), null);
  }
});
test('AN533: a duplicate breaks the rigid anchor and a contradictory witness blocks an unconditional rewrite', () => {
  const a = sample(1, 1),
    b = sample(2, 1),
    p = induceEffect(a, b);
  const s = scene([
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 0, 1, 0, 0],
    ...Array.from({ length: 4 }, () => Array(9).fill(0)),
  ]);
  const q = explain(p, s);
  assert.deepEqual(q.relative, q.fixed);
  for (const rule of p.clauses) if (rule.from === 0) assert.notDeepEqual([rule.dx, rule.dy], [0, 0]);
});
test('AN534: a repeated public state can require a predecessor and ambiguous feedback does not prove a stop', () => {
  const m = new RivalEffects(),
    s = sample(2, 1),
    left = sample(1, 1),
    right = sample(3, 1);
  m.train(s, 2, left, 'same', [0]);
  const before = m.predict(s, 2, 'same', [1]);
  const result = m.train(s, 2, right, 'same', [1], before);
  assert.equal(result.correct, false);
  assert.equal(m.predict(s, 2, 'same', []).source, 'ambiguous');
  assert.equal(m.predict(s, 2, 'same', [1]).source, 'history');
  assert.equal(fit(m.predict(s, 2, 'same', [0]).best, edits(s, left)), 1);
  m.train(s, 2, right, 'same', [0]);
  assert.equal(m.predict(s, 2, 'same', [0]).source, 'ambiguous');
});
test('AN535: paired effects cancel common writes and retain signed colours', () => {
  const s = sample(2, 1),
    a = new Map([
      [0, 4],
      [1, 2],
    ]),
    b = new Map([
      [0, 4],
      [1, 3],
    ]);
  assert.deepEqual([...signedContrast(a, b, s)], [[1, [2, 3]]]);
  assert.notEqual(signature(signedContrast(a, b, s)), signature(signedContrast(b, a, s)));
  assert.equal(signedContrast(a, a, s).size, 0);
});
test('AN536: no feedback leakage and no exploration premium at the horizon', () => {
  const m = new RivalEffects(),
    a = sample(1, 1),
    s = sample(4, 1);
  m.train(a, 0, sample(2, 1), 'a', []);
  m.train(a, 1, a, 'a', []);
  const q = m.predict(s, 0, 's', []),
    z = m.predict(s, 1, 's', []);
  const options = [q, z];
  assert.equal(rival(q, options).i, 1);
  assert.ok(bonuses(options, 'inquiry', 5).get(0) > bonuses(options, 'predict', 5).get(0));
  assert.deepEqual(bonuses(options, 'inquiry', 2), bonuses(options, 'predict', 2));
  const seal = signature(q.best);
  m.train(s, 0, s, 's', [], q);
  assert.equal(signature(q.best), seal);
  assert.equal(m.predict(s, 0, 's', []).source, 'seen');
  assert.equal(m.predict(sample(3, 1), 0, 'new', []).best.size, 0);
});
test('AN537: native pairs use different commands on a common prefix, fresh support is disjoint', () => {
  const a = read('AN535.json');
  assert.equal(a.total.paired, 137);
  for (const t of a.rows) {
    assert.notEqual(...t.commands);
    assert.equal(t.outcomes.length, 2);
    if (t.novel) assert.ok(t.newFrame && t.sources.every((k) => k === 'transfer'));
  }
});
test('AN538-540: paired starts, retained budget, native progress and intervention decisions', () => {
  const records = [0, 1, 2].flatMap((i) => unpack('AN538-' + i));
  assert.equal(new Set(records.map((r) => r.code)).size, 137);
  for (const { branches } of records)
    for (const [arm, runs] of Object.entries(branches)) {
      assert.equal(runs.length, 3);
      for (const [j, r] of runs.entries()) {
        assert.equal(r.events[0].i, branches.recall[j].events[0].i);
        assert.ok(r.events.length <= 8);
        for (const [k, e] of r.events.entries()) {
          if (k) assert.equal(e.state, r.events[k - 1].after);
          if (e.without !== e.i) assert.ok(arm === 'inquiry' && k > 0 && k <= 5);
          if (e.pass) assert.ok(e.status[1] > 0 || e.status[0] > 1 || e.status[2] === 'WIN');
        }
      }
    }
});
test('AN540: a failed opening gates transfer and successful recall remains available', () => {
  const games = read('AN540.json');
  const archive = [0, 1, 2].flatMap((j) => unpack('AN540-adaptive-' + j));
  assert.equal(archive.length, 137);
  for (const [i, g] of archive.entries()) {
    const { results, code } = games.rows[i];
    assert.equal(code, g.code);
    assert.equal(results.recall.paths[0], results.adaptive.paths[0]);
    if (results.recall.wins.includes(1)) assert.deepEqual(results.recall.paths, results.adaptive.paths);
  }
  const replay = read('AN540-replay.json');
  for (const [arm, stats] of Object.entries(games.total)) {
    const routes = replay.checks.filter((c) => c.trials.some((t) => t.arm === arm));
    assert.deepEqual([...new Set(routes.map((t) => t.code))].sort(), stats.wins);
    assert.equal(routes.flatMap((c) => c.trials.filter((t) => t.arm === arm)).length, stats.episodes);
    assert.ok(routes.every((c) => c.completed > 0));
  }
});
test('AN540: same-state decisions agree with native substitutions on the winning trajectories', () => {
  const checks = read('AN540-swaps.json').checks;
  for (const t of read('AN540-decisions.json')) {
    const step = checks.find((c) => c.code === t.code && c.trial === t.trial).steps[t.position - 1];
    assert.equal(t.views.predict.i, t.selected);
    assert.equal(t.views.recall.i, t.other);
    assert.ok(step.revision);
    assert.equal(step.alternatives.find((r) => r.k === t.other).pass, step.alternativePass);
  }
});
