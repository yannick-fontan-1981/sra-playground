import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { contrast } from '../../../../../src/gsa/branch-contrast.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const sum = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
const keys = [
  'nomination',
  'readable',
  'actor',
  'uncoupled',
  'alias',
  'direction',
  'exact',
  'either',
  'falseMove',
];
function assess(rows, i, p) {
  if (!p) return {};
  const e = contrast(rows, i, p.role);
  if (!e) return { nomination: 1 };
  const v = p.v;
  const coupled =
    e.specific &&
    Object.keys(rows[i].actual).some(
      (k) =>
        k !== p.role &&
        rows.every((r) => r.actual?.[k] && r.actual[p.role] && equal(r.actual[k], r.actual[p.role])),
    );
  const correct = !!v && equal(v, e.v) && e.specific;
  return {
    nomination: 1,
    readable: 1,
    actor: e.specific,
    uncoupled: e.specific && !coupled && e.complete,
    alias: coupled,
    direction: e.specific && !!v && v[0] * e.v[1] === v[1] * e.v[0] && v[0] * e.v[0] + v[1] * e.v[1] > 0,
    exact: correct,
    either: correct || (!!p.second && e.specific && equal(p.second, e.v)),
    falseMove: !!v && !moves(e.v),
  };
}
const add = (items) => Object.fromEntries(keys.map((k) => [k, sum(items, (t) => t[k] ?? 0)]));
function judge(g) {
  const { code, fold, split, level, plans, policy, chosen, probes, estimates, rows } = g;
  assert.equal(hash([plans, policy, chosen, probes]), g.seal);
  assert.ok(!g.overlap);
  const cases = plans.map((p, i) => ({
    point: p.c.id === 6,
    test: probes.length === 2 && !probes.includes(i) && [1, 2, 3, 4].includes(p.c.id),
    A: assess(rows, i, p.A),
    N: assess(rows, i, p.N),
    G: assess(rows, i, p.G),
    C: assess(rows, i, estimates[i]),
    S: assess(rows, i, estimates[i] ?? p.N),
  }));
  const choices = { N: chosen, ...policy.first };
  const picked = Object.fromEntries(Object.entries(choices).map(([k, i]) => [k, rows[i].won]));
  const measure = (items, arms) => ({
    n: items.length,
    ...Object.fromEntries(arms.map((k) => [k, add(items.map((item) => item[k]))])),
  });
  return {
    code,
    fold,
    split,
    level,
    picked,
    changed: chosen !== policy.first.A,
    all: measure(cases, ['N', 'A', 'G']),
    clicks: measure(
      cases.filter((t) => t.point),
      ['N', 'A'],
    ),
    held: measure(
      cases.filter((t) => t.test),
      ['N', 'A', 'C', 'S'],
    ),
  };
}
function panel(list) {
  function pool(section) {
    const parts = list.map((t) => t[section]);
    return {
      n: sum(parts, (t) => t.n),
      ...Object.fromEntries(
        Object.keys(parts[0])
          .filter((k) => k !== 'n')
          .map((k) => [k, add(parts.map((p) => p[k]))]),
      ),
    };
  }
  const d = (g) => g.all.N.actor - g.all.A.actor;
  const deltas = [...Map.groupBy(list, (g) => g.fold).values()].map((a) => sum(a, d));
  let seed = 492;
  const draws = Array.from({ length: 2000 }, () =>
    sum(
      deltas,
      () =>
        deltas[
          Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * deltas.length)
        ],
    ),
  ).sort((a, b) => a - b);
  return {
    games: list.length,
    all: pool('all'),
    clicks: pool('clicks'),
    held: pool('held'),
    changed: sum(list, (g) => g.changed),
    actorDelta: sum(list, d),
    interval: [draws[49], draws[1949]],
    up: deltas.filter((v) => v > 0).length,
    down: deltas.filter((v) => v < 0).length,
    losses: list.filter((g) => d(g) < 0).map((g) => [g.code, d(g)]),
    passages: Object.fromEntries(
      Object.keys(list[0].picked).map((k) => [k, list.filter((g) => g.picked[k]).map((g) => g.code)]),
    ),
  };
}
const reports = [];
for (const tag of ['AN486', 'AN486-fifth']) {
  const games = unpack(tag).map(judge),
    total = panel(games),
    reserved = panel(games.filter((g) => g.split !== 'development'));
  for (const s of [total, reserved])
    console.log(
      s.games,
      s.all.n,
      ...['N', 'A', 'G'].map((k) => [k, s.all[k].actor, s.all[k].exact, s.all[k].falseMove].join('/')),
      s.interval,
      'hold',
      s.held.n,
      ...['N', 'C', 'S'].map((k) => [k, s.held[k].actor, s.held[k].exact].join('/')),
    );
  reports.push({ tag, total, reserved, games });
}
publish('AN486-scores.json', { reports });
