import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { contrast } from '../../../../../src/gsa/branch-contrast.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const sum = (a, f) => a.reduce((n, t) => n + Number(f(t)), 0);
function compare(data) {
  const totals = (rows) => ({
    n: rows.length,
    proposed: sum(rows, (r) => !!r),
    readable: sum(rows, (r) => r?.readable ?? 0),
    specific: sum(rows, (r) => r?.actor ?? 0),
    exact: sum(rows, (r) => r?.exact ?? 0),
    falseMove: sum(rows, (r) => r?.fp ?? 0),
  });
  const pairs = [];
  for (const g of data) {
    for (const [i, r] of g.rows.entries()) {
      if (g.probes.length !== 2 || ![2, 4].includes(r.c.id)) continue;
      const other = g.rows[g.probes[r.c.id === 2 ? 0 : 1]];
      assert.equal(r.c.id, other.c.id + 1);
      const entry = Object.entries(other.actual ?? {}).find(([, v]) => moves(v));
      const score = (p) => {
        if (!p) return null;
        const e = contrast(g.rows, i, p.role);
        return {
          readable: !!e,
          actor: !!e?.specific,
          exact: !!e?.specific && !!p.v && equal(e.v, p.v),
          fp: !!e && !moves(e.v),
        };
      };
      const active = g.estimates[i];
      pairs.push({
        baseline: score(entry ? { role: entry[0], v: entry[1].map((z) => -z) } : null),
        active: score(active),
        reflected: score(active ? { role: active.role, v: active.v.map((z) => -z) } : null),
        original: score(g.plans[i].A),
      });
    }
  }
  return Object.fromEntries(
    ['baseline', 'active', 'reflected', 'original'].map((k) => [k, totals(pairs.map((r) => r[k]))]),
  );
}
const calibration = [];
for (const tag of ['AN486', 'AN486-fifth']) {
  const data = unpack(tag);
  const total = compare(data),
    reserved = compare(data.filter((t) => t.split !== 'development'));
  calibration.push({ tag, total, reserved });
  console.log(
    tag,
    ...[total, reserved].map((a) =>
      [a.active.exact, a.baseline.exact, a.reflected.exact, a.original.exact].join('/'),
    ),
  );
}
const projected = unpack('AN490'),
  decisions = unpack('AN491');
assert.equal(new Set(decisions.map((t) => t.code)).size, 137);
const table = decisions.map((g, i) => {
  const t = projected[i];
  assert.equal(t.code, g.code);
  const x = t.schedules.flat().filter((e) => !e.prior);
  const delta = (rows) =>
    sum(rows, (e) => Number(e.forecast.selected === e.change) - Number(e.forecast.publicOnly === e.change));
  const diff = (a, b) => ({
    changed: g.branches[a].path.join() !== g.branches[b].path.join(),
    events: g.branches[a].changes - g.branches[b].changes,
    progress: Number(g.branches[a].pass) - Number(g.branches[b].pass),
  });
  return {
    code: g.code,
    fold: g.fold,
    split: g.split,
    n: x.length,
    delta: delta(x),
    aliases: x.filter((e) => e.alias).length,
    aliasDelta: delta(x.filter((e) => e.alias)),
    actor: diff('actor', 'repeat'),
    clock: diff('clock', 'public'),
  };
});
function assess(list) {
  const a = [...Map.groupBy(list, (r) => r.fold).values()].map((v) => sum(v, (r) => r.delta));
  let seed = 492;
  const samples = Array.from({ length: 2000 }, () =>
    sum(
      a,
      () => a[Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * a.length)],
    ),
  ).sort((x, y) => x - y);
  return {
    delta: sum(list, (g) => g.delta),
    interval: [samples[49], samples[1949]],
    up: a.filter((x) => x > 0).length,
    down: a.filter((x) => x < 0).length,
    aliasGames: list.filter((g) => g.aliases).length,
    aliasFamilies: new Set(list.filter((g) => g.aliases).map((g) => g.fold)).size,
    decisions: Object.fromEntries(
      ['actor', 'clock'].map((k) => [
        k,
        {
          changed: sum(list, (g) => g[k].changed),
          events: sum(list, (g) => g[k].events),
          pass: sum(list, (g) => g[k].progress),
        },
      ]),
    ),
  };
}
const total = assess(table),
  reserved = assess(table.filter((g) => g.split !== 'development'));
publish('AN492.json', { calibration, total, reserved, table, player: false });
console.log(JSON.stringify(total));
