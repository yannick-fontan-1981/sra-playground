import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
const cat = (n, alt = false) => [0, 1, 2].flatMap((i) => unpack('AN' + n + (alt ? '-alt-' : '-') + i));
const sum = (rs, f) => rs.reduce((s, r) => s + Number(f(r)), 0);
const codes = (rs) => rs.map((r) => r.code);
const series = [false, true].map((alt) => {
  const all = cat(716, alt),
    base = cat(705, alt),
    old = cat(706, alt);
  assert.equal(new Set(codes(all)).size, 137);
  assert.deepEqual(codes(all), codes(base));
  assert.deepEqual(codes(all.filter((t) => t.long)), codes(old));
  const summary = { replayed: sum(all, (t) => t.cost), wins: codes(all.filter((t) => t.base)) };
  for (const [k, ref] of [
    ['short', base],
    ['long', old],
  ]) {
    const rs = all.filter((t) => t[k]);
    const before = ref.filter((t) => t.arms.transfer);
    assert.deepEqual(codes(rs), codes(before));
    const stats = (summary[k] = { active: rs.length });
    const prior = rs.map((g, i) => ({
      ...g,
      arms: { ...g[k], prior: before[i].arms.transfer },
      paid: before[i].paid,
    }));
    for (const arm of ['prior', 'local', 'scramble', 'noSuffix', 'transfer']) {
      const pick = (r) => r.arms[arm];
      const checks = prior.flatMap((t) => pick(t).checks);
      const wins = prior.filter((r) => pick(r).pass);
      const refWins = prior.filter((r) => r.arms.prior.pass);
      const short = k === 'short';
      const others = short ? all.filter((r) => !r.short) : [];
      const total = sum(others, (t) => t.cost) + sum(prior, (r) => pick(r).calls + (short ? r.paid : 0));
      const won = [...others.filter((r) => r.base), ...wins];
      stats[arm] = {
        wins: won.length,
        held: won.filter((t) => t.split !== 'development').length,
        calls: total,
        paths: wins.map((t) => [t.code, pick(t).calls]),
        gain: codes(wins.filter((r) => !refWins.includes(r))),
        lost: codes(refWins.filter((r) => !wins.includes(r))),
        changed: sum(
          prior,
          (r) => hash(pick(r).checks.map((x) => x.path)) !== hash(r.arms.prior.checks.map((x) => x.path)),
        ),
        checks: checks.length,
        distinct: sum(prior, (r) => new Set(pick(r).checks.map((t) => t.after)).size),
        recovered: checks.filter((x) => x.recovered?.length).length,
        tp: checks.filter((x) => x.claim && x.pass).length,
        fp: checks.filter((x) => x.claim && !x.pass).length,
        fn: checks.filter((x) => !x.claim && x.pass).length,
      };
    }
  }
  return summary;
});
const edits = cat(698).flatMap((g) => g.examples.map((x) => ({ ...x, idx: g.idx, fold: g.fold })));
function collisions(key) {
  const bins = Map.groupBy(edits, key);
  const mixed = [...bins.values()].filter((a) => a.some((x) => x.pass) && a.some((x) => !x.pass));
  return {
    bins: bins.size,
    mixed: mixed.length,
    covered: sum(mixed, (a) => a.length),
    minErrors: sum(mixed, (a) =>
      Math.min(
        sum(a, (x) => x.pass),
        sum(a, (x) => !x.pass),
      ),
    ),
  };
}
const describe = (t) => JSON.stringify([t.menu, t.role, [...t.facts].sort()]);
const diagnosis = {
  observations: edits.length,
  commandRole: collisions((t) => t.menu + '/' + t.role),
  facts: collisions(describe),
  withinGame: collisions((t) => t.idx + '/' + describe(t)),
  substitutions: edits.filter((t) => t.method === 'replace').length,
};
const roots = [656, 657].map((n) => cat(n).map((t) => t.tests[0]?.events[0]?.state));
const distinctStarts = roots[0].filter((x, i) => x && roots[1][i] && x !== roots[1][i]).length;
publish('AN718.json', { diagnosis, distinctStarts, series });
console.log(JSON.stringify(diagnosis));
for (const s of series)
  for (const k of ['short', 'long'])
    console.log(k, s[k].transfer.wins, s[k].transfer.calls, JSON.stringify(s[k].transfer.paths));
