import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
export const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
export const physical = (run) => run.trace.filter((e) => !e.virtual);
export const prior = (g) =>
  g.tests.find((t) => t.pass) ?? g.branches.analogy ?? g.branches.gate ?? g.branches.prior;
const count = (rows, f) => rows.filter(f).length;
const sum = (rows, f) => rows.reduce((n, r) => n + f(r), 0);
export function evaluate(alt, extra = false) {
  const rows = cat(extra ? (alt ? '671-alt' : 671) : alt ? 669 : 668),
    old = cat(alt ? 657 : 656),
    ref = read('AN658.json').series[Number(alt)];
  assert.equal(hash(old), ref.digest);
  assert.equal(rows.length, 137);
  assert.equal(new Set(rows.map((r) => r.code)).size, 137);
  const stats = {},
    arms = Object.keys(rows.find((g) => g.branches.joint).branches);
  const results = rows.map((r, j) => {
    const g = old[j],
      base = prior(g);
    assert.equal(r.code, g.code);
    assert.equal(r.fold, g.fold);
    assert.equal(r.split, g.split);
    assert.equal(r.matched, hash(g));
    assert.equal(!!r.branches.joint, g.pointer);
    const cost = sum(g.tests, (t) => t.events.length);
    const before = { won: base.pass, total: cost + (g.tests.includes(base) ? 0 : base.events.length) };
    const variants = {};
    for (const arm of arms) {
      if (!g.pointer) {
        variants[arm] = before;
        continue;
      }
      const t = r.branches[arm],
        events = physical(t);
      let state = g.tests[0].events[0].state,
        n = 0;
      for (const e of t.trace) {
        assert.equal(e.at, n);
        assert.equal(e.state, state);
        assert.ok(!e.from.includes(r.fold));
        if (e.virtual) {
          assert.equal(e.after, state);
          assert.ok(!e.pass);
        } else {
          state = e.after;
          n++;
        }
      }
      assert.ok(n <= 8 && t.trace.length - n <= 8);
      assert.equal(t.pass, !!events.at(-1)?.pass);
      variants[arm] = {
        won: t.pass,
        total: cost + n,
        skipped: t.trace.length - n,
        probes: count(events, (e) => e.why === 'probe'),
        changed: hash(events.map((e) => e.point)) !== hash(base.events.map((e) => e.point)),
      };
    }
    return { code: g.code, split: g.split, before, variants };
  });
  for (const k of arms) {
    const rows = results.map((g) => ({ ...g, ...g.variants[k] }));
    const won = rows.filter((g) => g.won).map((g) => g.code),
      common = rows.filter((g) => g.before.won && g.won);
    stats[k] = {
      won,
      held: count(rows, (g) => g.won && g.split !== 'development'),
      gained: rows.filter((g) => g.won && !g.before.won).map((g) => g.code),
      lost: rows.filter((g) => g.before.won && !g.won).map((g) => g.code),
      calls: sum(rows, (g) => g.total),
      changed: count(rows, (g) => g.changed),
      skipped: sum(rows, (g) => g.skipped ?? 0),
      probes: sum(rows, (g) => g.probes ?? 0),
      common: common.length,
      priorCost: sum(common, (g) => g.before.total),
      currentCost: sum(common, (g) => g.total),
      differences: common
        .filter((g) => g.total !== g.before.total)
        .map((g) => [g.code, g.before.total, g.total]),
    };
  }
  assert.equal(
    sum(results, (g) => g.before.total),
    ref.stats.analogy.calls,
  );
  const historical = [
    ...Object.values(ref.stats),
    ...Object.values(read('AN648.json').series[Number(alt)].stats),
  ];
  const candidates = stats.joint.gained.filter(
    (c) =>
      ![
        ...historical,
        ...(extra
          ? [
              stats.local,
              stats.untrained,
              stats.edge,
              stats.reverse,
              ...Object.values(read('AN670.json').series[Number(alt)].stats),
            ]
          : [stats.compress, stats.local, stats.localReal, stats.reverse]),
      ].some((s) => s.won.includes(c)),
  );
  return {
    digest: hash(rows),
    games: rows.length,
    held: count(results, (g) => g.split !== 'development'),
    stats,
    candidates,
  };
}
const result = { series: [evaluate(false), evaluate(true)] };
publish('AN670.json', result);
export default result;
