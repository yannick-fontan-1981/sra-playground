import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { contrast, audit } from '../../../../../src/gsa/branch-contrast.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const sum = (a, f) => a.reduce((s, t, i) => s + Number(f(t, i)), 0);
const avg = (a, f) => (a.length ? sum(a, f) / a.length : null);
const sign = ([x, y], [u, v]) => x * v === y * u && x * u + y * v > 0;
const arms = ['A', 'B', 'G', 'reverse'];
function attempt(g, i, k) {
  const r = g.rows[i],
    pick = k === 'reverse' ? r.A : r[k];
  if (!pick) return { abstain: 1 };
  const e = contrast(g.rows, i, pick.role);
  if (!e) return { unreadable: 1 };
  const v = k === 'reverse' ? pick.v.map((z) => -z) : pick.v;
  const exact = equal(v, e.v);
  return {
    readable: 1,
    actor: Number(e.specific),
    direction: Number(e.specific && sign(v, e.v)),
    specific: Number(exact && e.specific),
    withRest: Number(exact && e.rest),
    exact: Number(exact),
    falseMove: Number(!moves(e.v)),
    net: Number(exact) - Number(!moves(e.v)),
  };
}
function totals(list) {
  const out = {};
  for (const key of [
    'abstain',
    'unreadable',
    'readable',
    'actor',
    'direction',
    'specific',
    'withRest',
    'exact',
    'falseMove',
    'net',
  ])
    out[key] = sum(list, (t) => t[key] ?? 0);
  return out;
}
function scene(g) {
  const { rows, code, level, split, fold } = g;
  const locks = rows.map(({ c, probe, A, B, G, p, prior }) => ({ c, probe, A, B, G, p, prior }));
  assert.equal(hash(locks), g.seal);
  assert.ok(rows.every((r) => !r.A?.donors.includes(fold)));
  const metrics = {},
    choices = {};
  const reacts = rows.map((r, i) => Object.keys(r.actual ?? {}).some((k) => contrast(rows, i, k)?.specific));
  const rank = (fn) => rows.reduce((best, r, i) => (fn(r) > fn(rows[best]) ? i : best), 0);
  for (const k of [...arms, 'reaction', 'uniform']) {
    const key = k === 'reverse' ? 'A' : k;
    const index = k === 'uniform' ? null : rank((r) => (k === 'reaction' ? r.p : (r[key]?.p ?? -1)));
    const score = (f) => (index == null ? avg(rows, (_, i) => f(i)) : Number(f(index)));
    choices[k] = {
      index,
      reacts: score((i) => reacts[i]),
      progress: score((i) => rows[i].progress),
      progress2: score((i) => rows[i].progress || !!rows[i].progress2),
    };
    if (!arms.includes(k)) continue;
    const results = rows.map((_, i) => attempt(g, i, k));
    metrics[k] = totals(results);
    choices[k].hit = results[index].specific ?? 0;
  }
  return {
    code,
    fold,
    split,
    level,
    n: rows.length,
    prior: sum(rows, (r) => r.prior),
    audit: audit(g),
    first: sum(rows, (r) => r.progress),
    second: sum(rows, (r) => !!r.progress2),
    possible: reacts.some(Boolean),
    metrics,
    choices,
  };
}
function panel(list) {
  const choices = {},
    metrics = {};
  for (const k of Object.keys(list[0].choices)) {
    if (arms.includes(k)) metrics[k] = totals(list.map((g) => g.metrics[k]));
    choices[k] = Object.fromEntries(
      ['reacts', 'progress', 'progress2', ...(arms.includes(k) ? ['hit'] : [])].map((id) => [
        id,
        avg(list, (g) => g.choices[k][id]),
      ]),
    );
  }
  const clusters = [...Map.groupBy(list, (g) => g.fold).values()];
  function compare(k) {
    let seed = 480;
    const delta = (g) => g.metrics.A.specific - g.metrics[k].specific;
    const d = clusters.map((a) => sum(a, delta));
    const draws = Array.from({ length: 2000 }, () =>
      sum(
        d,
        () => d[Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * d.length)],
      ),
    ).sort((a, b) => a - b);
    return {
      net: sum(list, delta),
      interval: [draws[49], draws[1949]],
      familiesUp: d.filter((x) => x > 0).length,
      familiesDown: d.filter((x) => x < 0).length,
      losses: list.filter((g) => delta(g) < 0).map((g) => [g.code, delta(g)]),
    };
  }
  return {
    games: list.length,
    families: clusters.length,
    possible: sum(list, (g) => g.possible),
    actions: sum(list, (g) => g.n),
    prior: sum(list, (g) => g.prior),
    first: sum(list, (g) => g.first),
    second: sum(list, (g) => g.second),
    metrics,
    choices,
    against: { B: compare('B'), G: compare('G') },
  };
}
const reports = [];
for (const name of ['AN474', 'AN474-fourth']) {
  const games = unpack(name).map(scene);
  assert.equal(new Set(games.map((g) => g.code)).size, games.length);
  if (name === 'AN474') assert.equal(games.length, 137);
  const total = panel(games),
    reserved = panel(games.filter((g) => g.split !== 'development'));
  reports.push({ name, total, reserved, games });
  for (const s of [total, reserved])
    console.log(
      name,
      s.games,
      s.actions,
      s.first,
      s.second,
      arms.map((k) => [k, s.metrics[k].specific, s.metrics[k].net].join('/')).join(' '),
    );
}
publish('AN480.json', {
  reports,
  player: { active: false, wins: null },
  inputs: ['AN474', 'AN474-fourth', 'AN477'].map((k) => read(k + '.json').digest),
});
