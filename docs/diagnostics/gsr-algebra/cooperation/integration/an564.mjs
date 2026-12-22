import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const games = [0, 1, 2].flatMap((i) => {
  const guard = unpack('AN564-guard-' + i);
  return unpack('AN562-' + i).map((g, j) => {
    assert.equal(g.code, guard[j].code);
    Object.assign(g.branches, guard[j].branches);
    const cache = new Map();
    for (const runs of Object.values(g.branches)) {
      assert.equal(runs.length, 3);
      runs.forEach((r, k) => {
        const prefix = [];
        assert.equal(r.events[0].i, g.branches.baseline[k].events[0].i);
        assert.ok(r.events.length <= 8);
        for (const [t, e] of r.events.entries()) {
          if (t) assert.equal(e.state, r.events[t - 1].after);
          prefix.push(e.i);
          const key = prefix.join('/');
          if (cache.has(key)) assert.equal(cache.get(key), e.after);
          cache.set(key, e.after);
        }
      });
    }
    return g;
  });
});
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const path = (r) => r.events.map((e) => e.i).join('/');
const audit = read('AN564-audit.json');
function count(data) {
  const perArm = {};
  for (const arm of Object.keys(data[0].branches)) {
    const events = data.flatMap((g) => g.branches[arm].flatMap((r) => r.events));
    const pairs = events.map((e) => e.pair).filter(Boolean);
    const finished = pairs.filter((p) => p.stage === 'finish' && p.issued);
    const starts = pairs.filter((p) => p.stage === 'start' && p.issued);
    const successful = finished.filter((p) => p.effects?.every(Boolean));
    const runs = data.flatMap((g) => g.branches[arm].map((r, i) => ({ r, b: g.branches.baseline[i] })));
    const checks = audit.flatMap((t) =>
      data.some((g) => g.code === t.code) ? t.uses.filter((u) => u.arm === arm).map(() => t.verdict) : [],
    );
    assert.equal(successful.length, checks.length);
    perArm[arm] = {
      actions: events.length,
      changes: events.filter((e) => e.i !== e.neutral).length,
      gamesChanged: data.filter((g) =>
        g.branches[arm].some((r, j) => path(r) !== path(g.branches.baseline[j])),
      ).length,
      wins: data
        .filter((g) => g.branches[arm].some((r) => r.pass))
        .map((g) => g.code)
        .sort(),
      passed: runs.filter((t) => t.r.pass).length,
      added: runs.filter((t) => t.r.pass && !t.b.pass).length,
      lost: runs.filter((t) => !t.r.pass && t.b.pass).length,
      attempts: starts.length,
      confirmed: starts.filter((p) => p.effects?.[0]).length,
      veto: pairs.filter((p) => p.stage === 'veto').length,
      finished: finished.length,
      measured: finished.filter((t) => t.effects).length,
      both: successful.length,
      necessary: checks.filter((v) => v?.necessary).length,
      selective: checks.filter((v) => v?.selective).length,
      order: checks.filter((v) => v?.orderRequired).length,
    };
  }
  return perArm;
}
const all = [0, 1, 2].flatMap((i) => read('AN560-' + i + '.json'));
function paired(data) {
  return Object.fromEntries(
    ['fixed', 'compose'].map((k) => {
      const plans = data.flatMap((g) => (g.arms[k] ? [g.arms[k]] : []));
      const checks = plans.map((p) => p.verdict).filter(Boolean);
      return [
        k,
        {
          issued: plans.length,
          first: plans.filter((p) => p.first).length,
          measured: checks.length,
          both: checks.filter((v) => v.both).length,
          necessary: checks.filter((v) => v.necessary).length,
          selective: checks.filter((v) => v.selective).length,
          ordered: checks.filter((v) => v.orderRequired).length,
        },
      ];
    }),
  );
}
const matrix = read('AN563.json');
const roles = Object.fromEntries(
  ['first', 'second', 'sequence', 'interaction'].map((k) => {
    const rows = matrix.rows.filter((t) => t.counts?.[k]),
      valid = rows.map((t) => t.validation?.[k]).filter(Boolean);
    return [
      k,
      {
        sources: rows.length,
        measured: valid.length,
        ...Object.fromEntries(
          ['fixed', 'anchored'].map((m) => [
            m,
            {
              role: valid.filter((t) => t[m]?.role).length,
              values: valid.filter((t) => t[m]?.values).length,
            },
          ]),
        ),
      },
    ];
  }),
);
const total = count(games),
  reserve = count(games.filter((g) => g.split !== 'development'));
const rows = games.map(({ code, split, branches }) => ({
  code,
  split,
  plans: Object.fromEntries(
    Object.entries(branches).map(([k, runs]) => [k, runs.map((r) => ({ sequence: path(r), pass: r.pass }))]),
  ),
}));
publish('AN564.json', {
  total,
  reserve,
  roles,
  plans: paired(all),
  matched: paired(all.filter((g) => g.arms.fixed && g.arms.compose)),
  rows,
});
for (const [k, t] of Object.entries(total))
  console.log(
    k,
    t.actions,
    t.changes,
    t.gamesChanged,
    t.passed,
    t.added,
    t.lost,
    t.attempts,
    t.confirmed,
    t.veto,
    t.finished,
    t.measured,
    t.both,
    t.necessary,
    t.selective,
    t.order,
  );
