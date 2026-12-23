import assert from 'node:assert/strict';
import series from './an682.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const key = ({ code, level }) => code + '/' + level;
const cohort = read('AN313.json').games;
const eligible = cohort
  .filter((g) => g.split !== 'development')
  .flatMap((g) => g.episodes.map((e) => key({ code: g.code, level: e[2] })).filter((k) => !k.endsWith('/1')));
function audit(j) {
  const tail = j ? '-alt' : '',
    first = series[j],
    stats = first.stats;
  const r = read('AN683' + tail + '.json');
  assert.equal(r.matched, first.digest);
  for (const [k, arm] of Object.entries(stats))
    assert.deepEqual(
      r.confirmed.filter((t) => t.paths.some((p) => p.arms.includes(k))).map((t) => t.code),
      arm.won,
    );
  const extra = unpack('AN683-levels' + tail);
  assert.deepEqual(extra.map(key), [...new Set(eligible)]);
  const checks = [],
    wins = {};
  for (const g of extra) {
    const ref = cohort.find((t) => t.code === g.code);
    assert.equal(g.split, ref.split);
    assert.notEqual(g.split, 'development');
    assert.equal(g.fold, ref.fold);
    assert.ok(g.tests.length <= 2 && g.tests.every((t) => t.events.length <= 8));
    for (const t of Object.values(g.branches)) {
      assert.ok(t.trace.length <= 8);
      for (const e of t.trace) {
        assert.ok(!e.from?.includes(g.fold));
        assert.notEqual(e.rule, 'taught-inquiry');
      }
    }
    for (const c of g.checks) {
      const b = g.branches;
      const controls = Object.keys(b).filter(
        (k) => !['transfer', 'guard', 'simple-analogy'].includes(k) && b[k].pass,
      );
      const candidate = !!(c.removed.length && c.pivotal.length && !controls.length);
      checks.push({ level: key(g), ...c, controls, candidate });
    }
  }
  for (const k of ['guard', 'transfer', 'without', 'hid']) {
    wins[k] = extra.filter((g) => g.branches[k]?.pass).map(key);
  }
  const swaps = read('AN684-swap' + tail + '.json');
  const routes = swaps.flatMap((g) =>
    g.routes.filter((t) => t.arms.includes('joint')).map((t) => ({ code: g.code, ...t })),
  );
  const scores = routes.map((t) => {
    const receipt = r.confirmed.find((g) => g.code === t.code).paths.find((p) => p.id === t.id);
    assert.ok(receipt.arms.includes('joint') && receipt.length === t.checks.length);
    return { code: t.code, sensitivity: t.checks.map((e) => (e.controls ? e.loss / e.controls : null)) };
  });
  const probes = routes.flatMap((t) => t.checks);
  const sum = (k) => probes.reduce((n, t) => n + t[k], 0);
  const substitutions = {
    actions: probes.length,
    trials: sum('controls'),
    changed: sum('changed'),
    losses: sum('loss'),
    hidden: sum('hidden'),
    fragile: probes.filter((t) => t.controls && t.loss === t.controls).length,
    scores,
  };
  const drop = read('AN684-drop' + tail + '.json');
  const stripped = unpack('AN684-drop' + tail);
  assert.equal(stripped.length, 137);
  for (const g of stripped)
    for (const b of Object.values(g.branches)) assert.ok(b.trace.every((e) => !e.from.length));
  for (const [k, t] of Object.entries(drop.stats)) {
    assert.deepEqual(
      stats[k].won.filter((c) => !t.won.includes(c)),
      t.lostOnRemoval,
    );
    assert.deepEqual(
      t.won.filter((c) => !stats[k].won.includes(c)),
      t.gainedOnRemoval,
    );
  }
  return {
    substitutions,
    removed: drop.stats.joint.lostOnRemoval,
    first: {
      passed: stats.joint.won.length,
      reserve: stats.joint.held.length,
      validation: stats.joint.held.filter(
        (code) => cohort.find((t) => t.code === code).split === 'validation',
      ).length,
      paths: r.confirmed.reduce((n, g) => n + g.paths.length, 0),
      possible: first.possible,
    },
    extra: {
      planned: extra.length,
      starts: extra.filter((g) => !g.locked).length,
      sequential: extra.filter((g) => g.entry).map(key),
      locked: extra.filter((g) => g.locked).map(key),
      universes: new Set(extra.map((g) => g.code)).size,
      initial: extra.filter((g) => g.tests.some((t) => t.pass)).map(key),
      attempted: extra.filter((g) => g.branches.guard).length,
      wins,
      checks,
    },
  };
}
const audits = [0, 1].map(audit);
const repeated = audits[0].extra.checks.filter(
  (t) =>
    t.candidate &&
    audits[1].extra.checks.some(
      (r) =>
        r.candidate && r.level === t.level && r.arm === t.arm && r.removed.some((f) => t.removed.includes(f)),
    ),
);
const data = { audits, repeated };
publish('AN684.json', data);
export default data;
