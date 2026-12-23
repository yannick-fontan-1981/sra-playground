import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
export const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const count = (xs, p) => xs.filter(p).length;
const sum = (xs, f) => xs.reduce((n, r) => n + f(r), 0);
const path = (t) => (!t ? null : hash(t?.events.map((e) => [e.point ?? e.i, e.after, e.pass])));
const arms = [
  'prior',
  'gate',
  'inverted',
  'local',
  'reactive',
  'blind',
  'wrong',
  'analogy',
  ...Array.from({ length: 7 }, (_, i) => 'fixed/' + (i + 1)),
];
export function selected(g, k) {
  return g.branches[k] ?? (k === 'analogy' ? g.branches.gate : null) ?? g.branches.prior;
}
function stats(alt) {
  const data = cat(alt ? 657 : 656),
    old = cat(alt ? 645 : 644);
  const hist = read('AN648.json').series[Number(alt)];
  assert.equal(data.length, 137);
  assert.deepEqual(
    data.map((g) => g.code).sort(),
    read('AN313.json')
      .games.map((g) => g.code)
      .sort(),
  );
  for (const [i, g] of data.entries()) {
    const h = old[i],
      b = g.branches;
    assert.equal(h.code, g.code);
    assert.equal(g.seal, hash({ phase: h.phase, repair: h.repair, plan: h.plan, tests: g.tests }));
    assert.deepEqual(g.tests, h.branches.analogy.slice(0, 2));
    assert.equal(path(b.prior), path(h.branches.analogy[2]));
    assert.ok(!g.rules.some((r) => r.fold === g.fold));
    assert.equal(!!b.analogy, g.pointer);
    assert.equal(!!b.gate, g.rules.length > 0);
    assert.ok(!b.gate || !g.pointer);
    for (const r of [...g.tests, ...Object.values(b)]) {
      assert.ok(r.events.length <= 8);
      assert.equal(
        r.pass,
        r.events.some((e) => e.pass),
      );
      for (const [j, e] of r.events.entries()) {
        assert.equal(e.state, j ? r.events[j - 1].after : g.tests[0].events[0].state);
        assert.ok(!e.pass || j === r.events.length - 1);
        assert.ok(!e.from?.includes(g.fold));
      }
    }
  }
  const stats = {};
  for (const k of arms) {
    const won = data.filter((g) => g.tests.at(-1).pass || selected(g, k)?.pass).map((g) => g.code);
    const prior = hist.stats.analogy.won;
    stats[k] = {
      won,
      held: count(data, (g) => g.split !== 'development' && won.includes(g.code)),
      gained: won.filter((c) => !prior.includes(c)),
      lost: prior.filter((c) => !won.includes(c)),
      changed: count(data, (g) => path(selected(g, k)) !== path(g.branches.prior)),
      calls: sum(data, (g) => sum(g.tests, (t) => t.events.length) + (selected(g, k)?.events.length ?? 0)),
    };
  }
  assert.deepEqual(stats.prior.won, hist.stats.analogy.won);
  const candidates = stats.analogy.gained.filter(
    (c) =>
      !Object.values(hist.stats).some((x) => x.won.includes(c)) &&
      !arms.some((k) => k !== 'analogy' && k !== 'gate' && stats[k].won.includes(c)),
  );
  return {
    digest: hash(data),
    games: data.length,
    held: count(data, (g) => g.split !== 'development'),
    pointers: count(data, (g) => g.pointer),
    conditions: count(data, (g) => g.rules.length),
    releases: data
      .filter((g) => g.branches.gate?.events.some((e) => e.instruction?.kind === 'release' && e.forced))
      .map((g) => g.code),
    stats,
    candidates,
  };
}
const checks = read('AN652.json').checks,
  covered = checks.filter((c) => c.need);
const points = unpack('AN653');
const result = {
  offsets: checks.length,
  learned: covered.length,
  hits: count(covered, (c) => c.correct),
  errors: sum(covered, (c) => c.errors),
  examples: sum(points, (r) => r.moves.length),
  replayed: count(points, (r) => r.pass),
  families: new Set(points.map((r) => r.fold)).size,
  series: [stats(false), stats(true)],
};
publish('AN658.json', result);
export default result;
