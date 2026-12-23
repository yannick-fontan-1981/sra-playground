import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
import { publish, read } from './an316-io.mjs';
import { cat, prior, physical } from './an670.mjs';
const sum = (rows, f) => rows.reduce((n, r) => n + Number(f(r)), 0);
const arms = ['before', 'guard', 'transfer', 'local', 'rare', 'reverse', 'hidLocal', 'joint'];
export function view(g, r, b) {
  const first = g.tests.find((t) => t.pass),
    old = prior(g),
    arms0 = {};
  for (const k of arms) {
    if (!g.pointer) {
      arms0[k] = { pass: old.pass, trace: first ? [] : old.events };
      continue;
    }
    const a = r.branches;
    const h = a.hid.trace.length ? a.hid : null;
    arms0[k] =
      k === 'before'
        ? { trace: physical(b.branches.joint), pass: b.branches.joint.pass }
        : k === 'joint'
          ? (h ?? a.transfer ?? a.guard)
          : k === 'hidLocal'
            ? (h ?? a.guard)
            : (a[k] ?? a.guard);
  }
  return arms0;
}
function evaluate(j) {
  const old = cat(656 + j),
    base = cat(j ? '671-alt' : 671),
    rows = cat(680 + j);
  const probes = [0, 1, 2].flatMap((i) => read('AN' + (675 + j) + '-' + i + '.json'));
  const checks = probes.flatMap((t) => t.checks),
    loo = probes.flatMap((t) => t.withheld).filter(Boolean);
  const positive = loo.filter((t) => t.base > 0);
  const offline = {
    calls: sum(probes, (t) => t.calls),
    common: sum(probes, (t) => t.base > 0),
    comparable: loo.length,
    positive: positive.length,
    confirmed: sum(positive, (t) => !t.miss),
    extra: sum(loo, (t) => t.residual > 0),
    sizeCollision: sum(loo, (t) => t.amount > t.exact),
    suppression: checks.length,
    confirmedSkips: sum(
      checks,
      (t) => !!t.test && t.test.base === t.expected && !t.test.residual && !t.test.miss,
    ),
  };
  assert.equal(rows.length, 137);
  assert.equal(new Set(rows.map((t) => t.code)).size, 137);
  const records = rows.map((r, i) => {
    const g = old[i],
      b = base[i],
      a = r.branches;
    assert.equal(r.code, probes[i].code);
    assert.equal(r.matched, hash(g));
    assert.equal(r.code, g.code);
    assert.equal(r.fold, g.fold);
    assert.equal(r.split, g.split);
    assert.equal(b.code, g.code);
    assert.equal(!!a.guard, g.pointer);
    assert.equal(!!a.transfer, r.grid);
    const cost = sum(g.tests, (t) => t.events.length);
    for (const t of Object.values(a)) {
      let state = g.tests[0].events[0].state;
      assert.ok(t.trace.length <= 8);
      for (const e of t.trace) {
        assert.equal(e.state, state);
        state = e.after;
        assert.ok(!e.from?.includes(g.fold));
      }
      assert.equal(t.pass, !!t.trace.at(-1)?.pass);
    }
    return { ...r, cost, v: view(g, r, b) };
  });
  const stats = {};
  for (const k of arms) {
    const select = (f) => records.filter((g) => f(g.v[k], g.v.before, g)).map((g) => g.code);
    const events = records.filter((g) => g.branches.guard).flatMap((g) => g.v[k].trace);
    stats[k] = {
      won: select((t) => t.pass),
      held: select((t, b, g) => t.pass && g.split !== 'development'),
      gained: select((t, b) => t.pass && !b.pass),
      lost: select((t, b) => b.pass && !t.pass),
      calls: sum(records, (g) => g.cost + g.v[k].trace.length),
      changed: select((t, b) => hash(t.trace.map((e) => e.point)) !== hash(b.trace.map((e) => e.point)))
        .length,
      predicted: sum(events, (t) => t.predicted > 0),
      refuted: sum(events, (t) => t.missing > 0),
      restored: sum(events, (t) => t.why === 'restore'),
      virtual: sum(records, (g) => g.v[k].virtual?.length ?? 0),
    };
  }
  const ref = read('AN672.json').series[j].stats.joint;
  assert.deepEqual(stats.before.won, ref.won);
  assert.equal(stats.before.calls, ref.calls);
  const seen = new Set(
    [648, 658, 672].flatMap((n) =>
      Object.values(read('AN' + n + '.json').series[j].stats).flatMap((t) => t.won),
    ),
  );
  const possible = stats.joint.held.filter(
    (c) =>
      !seen.has(c) &&
      !['local', 'rare', 'reverse', 'guard', 'hidLocal'].some((k) => stats[k].won.includes(c)),
  );
  const hid = records
    .filter((g) => g.branches.hid?.trace.length)
    .map((g) => ({
      code: g.code,
      split: g.split,
      rule: g.branches.hid.trace[0].rule,
      stop: g.branches.hid.stop,
      pass: g.branches.hid.pass,
    }));
  return {
    digest: hash(rows),
    games: rows.length,
    panels: rows.filter((g) => g.grid).map((g) => g.code),
    offline,
    stats,
    hid,
    possible,
  };
}
const series = [0, 1].map(evaluate);
publish('AN682.json', { series });
export default series;
