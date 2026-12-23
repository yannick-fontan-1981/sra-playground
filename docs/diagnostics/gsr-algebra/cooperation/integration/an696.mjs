import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { cat } from './an670.mjs';
import { hash } from './an313-receipts.mjs';
import main, { historic, compare } from './an693.mjs';
const sum = (list, f) => list.reduce((n, t) => n + Number(f(t)), 0);
function compact(rows) {
  const events = rows.flatMap((g) => g.arms.transfer?.trace.slice(1) ?? []);
  const predictions = events.filter((e) => e.expected);
  return {
    postBinding: events.length,
    silent: sum(events, (e) => e.effect === 'still'),
    forecast: predictions.length,
    correct: sum(predictions, (e) => e.effect === e.expected),
    nonterminal: sum(predictions, (e) => e.expected !== 'credit'),
  };
}
function audit(rows, j) {
  const initial = new Map(
    cat(656 + j).map((t) => [
      t.code,
      new Set(t.tests.flatMap((r) => r.events.flatMap((e) => [e.state, e.after]))),
    ]),
  );
  assert.deepEqual(rows.map((t) => t.code).sort(), read('AN686.json').candidates.sort());
  for (const g of rows) {
    assert.notEqual(g.split, 'development');
    for (const t of Object.values(g.arms)) {
      assert.ok(t.calls + g.paid <= 96);
      assert.equal(
        t.calls,
        sum(t.checks, (c) => c.charged ?? c.path.length),
      );
      assert.equal(t.pass, t.checks.at(-1)?.effect === 'credit');
      for (const [i, c] of t.checks.entries()) {
        assert.notEqual(c.source, g.fold);
        assert.ok(c.path.length <= 8);
        if (c.charged === 1 && c.path.length > 1) assert.deepEqual(c.path.slice(0, -1), t.checks[i - 1].path);
        else assert.equal(c.charged ?? c.path.length, c.path.length);
      }
    }
  }
  const stats = {};
  for (const k of ['transfer', 'local', 'scramble']) {
    const t = rows.map((g) => g.arms[k]);
    const checks = t.flatMap((a) => a.checks);
    const depth = t.map((a) => Math.max(...a.checks.map((c) => c.path.length)));
    stats[k] = {
      won: rows.filter((g) => g.arms[k].pass).map((g) => g.code),
      calls: sum(rows, (g) => g.arms[k].calls + g.paid),
      probes: checks.length,
      rootOnly: depth.filter((n) => n === 1).length,
      depthFour: depth.filter((n) => n >= 4).length,
      distinct: sum(t, (a) => new Set(a.checks.map((c) => c.after)).size),
      novel: sum(
        rows,
        (g) => new Set(g.arms[k].checks.map((c) => c.after).filter((h) => !initial.get(g.code).has(h))).size,
      ),
      terminalPredictions: sum(checks, (c) => c.expected === 'credit'),
      silent: sum(checks, (c) => c.effect === 'still'),
      matched: sum(checks, (c) => c.expected === c.effect),
      predicted: sum(checks, (c) => !!c.expected),
    };
  }
  const effects = rows.map((g) => {
    const [t, l, c] = ['transfer', 'local', 'scramble'].map(
      (k) => new Set(g.arms[k].checks.map((e) => e.after)),
    );
    return {
      code: g.code,
      transfer: t.size,
      local: l.size,
      scramble: c.size,
      unique: [...t].filter((h) => !l.has(h) && !c.has(h)).length,
      localOnly: [...l].filter((h) => !t.has(h)).length,
    };
  });
  return {
    digest: hash(rows),
    effects,
    stats,
    possible: stats.transfer.won.filter(
      (c) => !historic.has(c) && !stats.local.won.includes(c) && !stats.scramble.won.includes(c),
    ),
  };
}
const series = [0, 1].map((j) => {
  const original = cat(691 + j),
    peers = cat(j ? '694-alt' : 694);
  const second = compare(peers, j, ['transfer', 'local', 'flat', 'inverted', 'opposite', 'rotated', 'empty']);
  assert.deepEqual(main[j].fire, second.fire);
  for (const [i, t] of original.entries()) {
    if (!t.template) assert.deepEqual(peers[i], t);
    else assert.equal(t.template, peers[i].template);
  }
  const search = audit(cat(j ? '695-alt' : 695), j),
    focus = audit(cat(j ? '696-focus-alt' : '696-focus'), j);
  return {
    primary: compact(original),
    peers: compact(peers),
    second,
    search,
    focus,
    end: audit(cat(j ? '696-end-alt' : '696-end'), j),
  };
});
publish('AN696.json', series);
export default series;
