import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { historic } from './an693.mjs';
import { identity } from '../../../../../src/gsa/response-search.mjs';
import { hash } from './an313-receipts.mjs';
const names = ['transfer', 'local', 'unfiltered', 'scramble'];
const count = (a, f) => a.filter(f).length,
  sum = (a, f) => a.reduce((n, r) => n + Number(f(r)), 0);
function collect(j) {
  const suffix = j ? '-alt' : '';
  const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + suffix + '-' + i));
  const original = [0, 1, 2].flatMap((i) => unpack('AN' + (656 + j) + '-' + i));
  const review = read('AN707' + suffix + '.json');
  const replay = [0, 1, 2].flatMap((i) => read('AN702' + suffix + '-' + i + '.json'));
  assert.equal(replay.length, 137);
  assert.deepEqual(
    replay.map((g) => g.code),
    original.map((g) => g.code),
  );
  const records = replay.flatMap((t) => t.records);
  const classification = {};
  for (const key of ['suspected', 'success', 'trial']) {
    const r = records.filter((t) => t.type === key);
    classification[key] = {
      total: r.length,
      role: count(r, (t) => t.any),
      compatible: count(r, (t) => t.eligible),
      accepted: count(r, (t) => t.from.length),
      loose: count(r, (t) => t.generic),
    };
  }
  const baseline = read('AN682.json').series[j].stats.joint;
  assert.equal(
    sum(replay, (g) => g.count),
    baseline.calls,
  );
  assert.deepEqual(
    replay.filter((g) => g.pass).map((g) => g.code),
    baseline.won,
  );
  const initial = new Map(
    original.map((t) => [
      t.code,
      new Set(t.tests.flatMap((r) => r.events.flatMap((e) => [e.state, e.after]))),
    ]),
  );
  function analyze(n) {
    const rows = cat(n),
      short = n === 705,
      active = rows.filter((t) => t.arms.transfer);
    const targets = short ? original.map((t) => t.code) : read('AN686.json').candidates;
    assert.deepEqual(rows.map((t) => t.code).sort(), [...targets].sort());
    const stats = {};
    for (const arm of names) {
      const won = [],
        lost = [],
        gained = [],
        held = [];
      let actions = 0,
        newStates = 0;
      for (const g of rows) {
        const src = original.find((t) => t.code === g.code);
        assert.equal(src.fold, g.fold);
        assert.equal(src.split, g.split);
        const t = g.arms[arm];
        const pass = t ? t.pass : g.before.pass;
        if (pass) {
          won.push(g.code);
          if (g.split !== 'development') held.push(g.code);
        }
        if (pass && !g.before.pass) gained.push(g.code);
        if (!pass && g.before.pass) lost.push(g.code);
        actions += g.paid + (t ? t.calls : g.before.n);
        if (!t) continue;
        assert.equal(
          t.calls,
          sum(t.checks, (e) => e.charged),
        );
        assert.ok(t.calls <= (short ? 8 : 256));
        assert.equal(t.pass, !!t.checks.at(-1)?.pass);
        if (t.pass) {
          assert.deepEqual(t.path.map(identity), t.checks.at(-1).path);
          assert.ok(review.some((r) => r.code === g.code && r.n === n && r.wins.includes(arm)));
        }
        for (const [i, c] of t.checks.entries()) {
          assert.ok(c.path.length <= 8 && c.source !== g.fold && !c.from.includes(g.fold));
          if (c.charged === 1 && c.path.length > 1)
            assert.deepEqual(c.path.slice(0, -1), t.checks[i - 1].path);
          else assert.equal(c.charged, c.path.length);
          if (arm === 'local') assert.ok(c.source === undefined && !c.from.length);
        }
        newStates += new Set(t.checks.map((c) => c.after).filter((h) => !initial.get(g.code).has(h))).size;
      }
      const decisions = active.flatMap((t) => t.arms[arm].checks);
      stats[arm] = {
        won,
        held,
        lost,
        gained,
        actions,
        newStates,
        claims: count(decisions, (c) => c.claim),
        confirmed: count(decisions, (c) => c.claim && c.pass),
        changedVsLocal: count(
          active,
          (g) => hash(g.arms[arm].checks.map((e) => e.path)) !== hash(g.arms.local.checks.map((e) => e.path)),
        ),
      };
    }
    const possible = review
      .filter(
        (t) =>
          t.n === n &&
          t.wins.includes('transfer') &&
          !t.wins.includes('local') &&
          !t.wins.includes('scramble') &&
          !t.removed.pass &&
          t.paths.some((p) => p.arms.includes('transfer') && p.pivotal.length) &&
          !historic.has(t.code) &&
          read('AN686.json').candidates.includes(t.code),
      )
      .flatMap((t) => t.single.filter((f) => !f.pass).map((f) => [t.code, f.id]));
    return { digest: hash(rows), games: rows.length, active: active.length, stats, possible };
  }
  return { classification, short: analyze(705), extended: analyze(706) };
}
const series = [0, 1].map(collect);
const replicated = [];
for (const k of ['short', 'extended'])
  for (const [code, source] of series[0][k].possible) {
    if (series[1][k].possible.some(([c, s]) => c === code && s === source))
      replicated.push({ budget: k, code, source });
  }
const qualifiedOnly = replicated.filter((r) =>
  series.every((t) => !t[r.budget].stats.unfiltered.won.includes(r.code)),
);
const sensitivity = [];
const loadSet = (k) => Array.from({ length: 6 }, (_, i) => read('AN708-' + k + '-' + i + '.json')).flat();
const orders = loadSet('order'),
  rules = loadSet('rules');
for (const { code, source } of replicated) {
  const pick = (a) => a.filter((r) => r.code === code && r.source === source);
  const o = pick(orders),
    controls = pick(rules);
  assert.equal(o.length, 24);
  assert.equal(new Set(o.map((t) => t.order.join())).size, 24);
  assert.deepEqual(
    controls.map((t) => t.order),
    o.map((t) => t.order),
  );
  const wins = (rows, key) => count(rows, (t) => t[key].pass);
  const isolation = o.find((t) => t.isolation).isolation;
  const starts = [656, 657].map(
    (n) =>
      [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i)).find((t) => t.code === code).tests[0].events[0]
        .state,
  );
  sensitivity.push({
    code,
    source,
    distinctStarts: new Set(starts).size,
    transfer: wins(o, 'transfer'),
    local: wins(o, 'local'),
    without: wins(o, 'without'),
    paired: count(o, (t) => t.transfer.pass && !t.local.pass && !t.without.pass),
    filtered: wins(controls, 'filtered'),
    roleOnly: wins(controls, 'roleOnly'),
    isolation,
  });
}
const result = { series, replicated, qualifiedOnly, sensitivity };
publish('AN708.json', result);
export default result;
