// Compare only chronologically played native campaigns from one fixed source.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { hash } from './an313-receipts.mjs';
import { read } from './an316-io.mjs';
export const path = (name) => fileURLToPath(new URL(name, import.meta.url));
export const archive = (name) => JSON.parse(gunzipSync(readFileSync(path(name + '.json.gz'))));
export const panel = read('AN741-panel.json');
export const arms = { base: 'AN752-base', compose: 'AN752', revision: 'AN752-HID13', both: 'AN752-both' };
export function index(name) {
  const a = archive(name);
  const games = new Map(a.games.map((g) => [g.code, g]));
  assert.equal(games.size, panel.length);
  assert.equal(a.games.length, panel.length);
  for (const { code, levels, budgets } of panel) {
    const g = games.get(code);
    assert.equal(g.levels, levels);
    assert.equal(g.hash, hash(g.controls));
    assert.equal(g.steps, g.controls.length);
    assert.equal(g.complete, g.won === levels);
    assert.equal(g.state === 'WIN', g.complete);
    assert.equal(g.native.length, Math.min(levels, g.won + 1));
    assert.equal(
      g.native.reduce((a, b) => a + b, 0),
      g.steps,
    );
    let start = 0;
    for (const [j, n] of g.native.entries()) {
      assert.ok(Number.isSafeInteger(n) && n >= 0 && n <= budgets[j]);
      for (const s of g.controls.slice(start, start + n)) assert.equal(s.level, j + 1);
      start += n;
    }
    const sims = g.simulations ?? [];
    const tickets = new Set();
    for (const t of sims) {
      const i = Number(t.ticket.split('/').at(-1)) - 1;
      assert.equal(t.ticket, 'solo/' + (i + 1));
      assert.ok(i >= 0 && i < g.steps && !tickets.has(i));
      tickets.add(i);
      const l = g.controls[i].level;
      assert.equal(t.outcome === 'credit', l <= g.won && g.controls[i + 1]?.level !== l);
      assert.ok(['change', 'confirmed', 'refuted', 'credit', 'still'].includes(t.outcome));
      assert.ok(Number.isSafeInteger(t.nodes) && t.nodes >= 0);
    }
    for (const [method, count] of Object.entries(g.methods))
      if (method.startsWith('compose-')) assert.equal(sims.filter((v) => v.rule === method).length, count);
    assert.equal(
      Object.values(g.methods).reduce((a, b) => a + b, 0),
      g.steps,
    );
  }
  return games;
}
const total = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
export function compare(left, right) {
  const all = [...right.values()];
  const prior = (g) => left.get(g.code);
  for (const g of all) assert.equal(g.opening, prior(g).opening);
  const gain = (g) => g.won - prior(g).won;
  const codes = (f) => all.filter(f).map((g) => g.code);
  return {
    gained: codes((g) => g.complete && !prior(g).complete),
    lost: codes((g) => !g.complete && prior(g).complete),
    moreLevels: total(all, (g) => Math.max(0, gain(g))),
    fewerLevels: total(all, (g) => Math.max(0, -gain(g))),
    net: total(all, (g) => Number(g.complete) - Number(prior(g).complete)),
    sameTrajectories: total(all, (g) => g.hash === prior(g).hash),
    regressions: codes((g) => gain(g) < 0),
    longerWinningPrefixes: all.flatMap((g) => {
      const n = Math.min(g.won, prior(g).won);
      const delta = g.native.slice(0, n).map((s, i) => s - prior(g).native[i]);
      return delta.flatMap((a, i) => (a > 0 ? [{ code: g.code, level: i + 1, extra: a }] : []));
    }),
  };
}
export const repeatArms = {
  base: 'AN753-control',
  compose: 'AN753-repeat',
  revision: 'AN753-HID13',
  both: 'AN753-both',
};
export function audit(sources = arms) {
  const { base, compose, revision, both } = Object.fromEntries(
    Object.entries(sources).map(([key, f]) => [key, index(f)]),
  );
  const historical = index('AN741');
  const source = base.values().next().value.source;
  for (const [k, a] of Object.entries({ base, compose, revision, both })) {
    for (const g of a.values()) {
      assert.equal(g.source, source);
      assert.deepEqual(g.configuration, {
        compose: k === 'compose' || k === 'both' ? 'all' : 'off',
        revision: k === 'revision' || k === 'both' ? 'full' : 'off',
      });
      if (g.configuration.compose === 'off') assert.ok(!g.simulations?.length);
    }
  }
  const totals = Object.fromEntries(
    Object.entries({ base, compose, revision, both }).map(([k, a]) => [
      k,
      {
        games: a.size,
        wins: total([...a.values()], (g) => g.complete),
        levels: total([...a.values()], (g) => g.won),
        actions: total([...a.values()], (g) => g.steps),
      },
    ]),
  );
  const comparison = {
    baseline: compare(historical, base),
    composition: compare(base, compose),
    hid: compare(base, revision),
    combined: compare(base, both),
    compositionWithHid: compare(revision, both),
  };
  const contributions = [...compose.values()]
    .filter((g) => g.simulations?.length || g.hash !== base.get(g.code).hash)
    .map((g) => {
      const before = base.get(g.code);
      const sim = g.simulations ?? [];
      const tickets = sim.map((t) => +t.ticket.split('/')[1] - 1);
      const difference = Array.from({ length: Math.max(g.steps, before.steps) }, (_, i) => i).find(
        (i) =>
          g.controls[i]?.after !== before.controls[i]?.after ||
          g.controls[i]?.action !== before.controls[i]?.action ||
          JSON.stringify(g.controls[i]?.point) !== JSON.stringify(before.controls[i]?.point),
      );
      const outcomes = Object.fromEntries(
        ['confirmed', 'refuted', 'credit', 'change', 'still'].map((k) => [
          k,
          total(sim, (t) => t.outcome === k),
        ]),
      );
      const n = before.won;
      return {
        code: g.code,
        skills: [...new Set(sim.map((t) => t.rule.slice(8)))],
        before: n,
        won: g.won,
        actions: g.steps,
        perLevel: g.native,
        firstDecision: tickets[0] + 1,
        firstDifference: difference === undefined ? null : difference + 1,
        decisions: sim.length,
        outcomes,
        matchedWithHid: g.hash === both.get(g.code).hash,
      };
    });
  return { source, totals, comparison, contributions };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const repeat = process.argv.includes('--repeat');
  const result = audit(repeat ? repeatArms : arms);
  writeFileSync(
    path(repeat ? 'AN753-audit.json' : 'AN752-audit.json'),
    JSON.stringify(result, null, 2) + '\n',
  );
  console.log(result.totals, result.comparison.composition);
}
