import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from './an316-io.mjs';
import { contrasts, exemplars, estimate } from '../../../../../src/gsa/action-contrast.mjs';
import { anticipate, background, pairedScores } from '../../../../../src/gsa/procedure-compression.mjs';
import { cat, physical } from './an670.mjs';
test('AN662–663 offline subsequences are not the cost of a live solution', () => {
  for (const suffix of ['', '-alt']) {
    const rows = read('AN663' + suffix + '.json');
    assert.equal(rows.length, 16);
    for (const r of rows) {
      assert.ok(r.successes.some((s) => s.length === r.length));
      assert.ok(
        r.successes.every(
          (s) => s.length >= r.successes[0].length && s.every((x, j) => j === 0 || x > s[j - 1]),
        ),
      );
    }
  }
});
test('AN664–665 no majority on ties, no related worlds or held examples in the votes', () => {
  const probe = (group) => ({ group, shape: Array(18).fill(0), near: false, size: 1, pass: false });
  assert.deepEqual(contrasts([probe(0), probe(1)]), []);
  assert.deepEqual(contrasts([probe(1), probe(1)]), []);
  const probes = [probe(1), probe(1), probe(2)];
  assert.deepEqual(
    contrasts(probes).map((r) => r.active),
    [false, false, true],
  );
  const model = exemplars(
    ['development', 'confirmation', 'development'].map((split, fold) => ({ split, fold, probes })),
    0,
  );
  assert.deepEqual(
    model.map((e) => e.id),
    [2],
  );
  const db = cat(664);
  for (const fold of new Set(db.map((t) => t.fold)))
    assert.ok(exemplars(db, fold).every((g) => g.id !== fold));
  assert.deepEqual(estimate(probes[0].shape, []), { active: 0, remote: 0, from: [] });
});
test('AN666 distinguish common changes from equal volumes and refuse to chain imaginary silences', () => {
  const commands = [{ data: { x: 1, y: 1 } }, { data: { x: 2, y: 1 } }];
  const change = [{ x: 9, y: 9 }];
  const tests = [0, 1].map((i) => ({
    events: [0, 1].map((j) => ({ state: j, after: j + 1, i, effect: { n: 1 } })),
  }));
  assert.deepEqual(background(tests, commands, change), change);
  tests[1].events[1].after = 8;
  assert.deepEqual(background(tests, commands, change), []);
  const point = (x) => ({
    point: { x, y: 1 },
    width: 1,
    height: 1,
    shape: [0, 0, 0, 1],
    color: 1,
    delta: [],
  });
  assert.equal(anticipate(point(3), [], [point(1), { ...point(2), virtual: true }], []), null);
  assert.equal(anticipate(point(3), [], [point(1), point(2)], []).kind, 'silent');
  assert.equal(anticipate(point(3), [point(1), point(2), point(3)], [], change).kind, 'common');
  assert.equal(anticipate(point(3), [point(1), point(2), point(3)], [], [{ x: 3, y: 1 }]), null);
});
test('AN667–670 virtual choices do not advance the game, and matched failures are retained', () => {
  for (const key of [668, 669, 671, '671-alt']) {
    const rows = cat(key);
    const route = (code) => rows.find((t) => t.code === code).branches.joint;
    assert.equal(physical(route('AMZE')).length, 3);
    assert.equal(physical(route('TICT')).length, 6);
    for (const r of rows)
      for (const arm of Object.values(r.branches)) {
        assert.ok(arm.trace.length <= 16 && physical(arm).length <= 8);
        assert.ok(arm.trace.every((e) => !e.virtual || (!e.pass && e.state === e.after)));
      }
  }
});
test('AN671 pool reflected controls without changing the available candidates', () => {
  const frame = [Array(10).fill(0)];
  const pool = [1, 8].map((x, i) => ({ width: 2, height: 1, point: { x, y: 0 }, shape: Array(18).fill(i) }));
  const model = [{ id: 1, items: pool.map((p, i) => ({ shape: p.shape, active: !!i, remote: false })) }];
  assert.deepEqual(
    pairedScores(pool, frame, model).map((t) => t.estimate.active),
    [0.5, 0.5],
  );
  assert.deepEqual(
    pairedScores(pool, frame, model, false).map((t) => t.estimate.active),
    [0, 1],
  );
});
test('AN672 the second attribution depends on a distinct source in development', async () => {
  const { default: r } = await import('./an672.mjs');
  assert.deepEqual(r.replicated, ['VC33']);
  for (const x of r.series) {
    assert.equal(x.games, 137);
    assert.equal(x.held, 35);
    assert.equal(x.stats.joint.won.length, 18);
    assert.equal(x.stats.joint.held, 8);
    assert.deepEqual(x.stats.joint.lost, []);
    assert.equal(x.stats.joint.priorCost - x.stats.joint.currentCost, 5);
    const t = x.transfers.find((t) => t.strict);
    assert.equal(t.split, 'development');
    assert.deepEqual(t.decisive[0].games, ['TEQU']);
    assert.deepEqual(t.decisive[0].necessaryAt, [1]);
    assert.equal(t.decisive[0].alone, false);
    assert.equal(x.transfers.find((t) => t.code === 'LP85').strict, false);
  }
});
