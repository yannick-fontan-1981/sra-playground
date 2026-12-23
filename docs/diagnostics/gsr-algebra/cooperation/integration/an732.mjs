import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const modes = ['base', 'frozen', 'revise', 'localRevision'];
const sum = (a, f) => a.reduce((n, t) => n + Number(f(t)), 0);
const names = (x) => x.map((t) => t.code).sort();
const bank = (alt) => [0, 1, 2].flatMap((i) => unpack('AN731' + (alt ? '-alt-' : '-') + i));
const history = new Set(read('AN718.json').series[0].wins);
function stats(rows) {
  const out = {};
  for (const k of modes) {
    const select = (g) => g.arms[k],
      won = rows.filter((t) => select(t).pass);
    const logs = rows.flatMap((g) => select(g).log);
    const compare = (m) => ({
      changed: names(
        rows.filter(
          (t) => hash(select(t).checks.map((x) => x.path)) !== hash(t.arms[m].checks.map((x) => x.path)),
        ),
      ),
      gains: names(won.filter((t) => !t.arms[m].pass)),
      losses: names(rows.filter((t) => !select(t).pass && t.arms[m].pass)),
    });
    const metrics = logs.filter((t) => t.candidate && t.parent !== t.child);
    const loss = (name) => sum(metrics, (t) => (t[name] - t.changed) ** 2) / (metrics.length || 1);
    const summary = {
      wins: names(won),
      calls: sum(rows, (t) => select(t).calls),
      checks: sum(rows, (t) => select(t).checks.length),
      original: won.filter((t) => t.split !== 'additional').length,
      held: won.filter((t) => !['development', 'additional'].includes(t.split)).length,
      outsideShort: names(won.filter((t) => !history.has(t.code))),
      vsBase: compare('base'),
      vsFrozen: compare('frozen'),
      created: sum(logs, (t) => !!t.created),
      rejected: sum(logs, (t) => !!t.rejected),
      forecasts: metrics.length,
      parent: loss('parent'),
      child: loss('child'),
      shadow: k === 'frozen',
      localBonus: k === 'frozen' ? 0 : sum(logs, (t) => Math.abs(t.bonus ?? 0) > 1e-10),
      priorBonus: sum(logs, (t) => Math.abs(t.bias) > 1e-10),
      gamesWithSplit: rows.filter((g) => select(g).log.some((t) => t.created)).length,
      gamesWithBonus:
        k === 'frozen'
          ? 0
          : rows.filter((g) => select(g).log.some((t) => Math.abs(t.bonus ?? 0) > 1e-10)).length,
    };
    out[k] = summary;
    console.log(
      k,
      won.length,
      summary.calls,
      'base +',
      summary.vsBase.gains.join(','),
      '-',
      summary.vsBase.losses.join(','),
      'split',
      summary.created,
      'revised',
      summary.gamesWithBonus,
      summary.vsFrozen.changed.length,
    );
  }
  return out;
}
const banks = [bank(false), bank(true)];
assert.deepEqual(names(banks[0]), names(banks[1]));
const results = banks.map((rows) => {
  assert.equal(new Set(names(rows)).size, 138);
  assert.equal(rows.filter((t) => t.split === 'additional').length, 1);
  assert.equal(rows.filter((t) => !['development', 'additional'].includes(t.split)).length, 35);
  for (const g of rows)
    for (const [k, r] of Object.entries(g.arms)) {
      assert.equal(
        r.calls,
        sum(r.checks, (t) => t.charged),
      );
      assert.ok(r.calls <= 24 && r.checks.every((t) => t.path.length <= 8));
      assert.equal(
        r.pass,
        r.checks.some((t) => t.pass),
      );
      assert.ok(r.checks.every((c) => ![...c.from, ...(c.recovered ?? []), c.source].includes(g.fold)));
      if (k !== 'base') assert.equal(r.log.length, r.checks.length);
    }
  const additional = rows.find((t) => t.split === 'additional');
  return {
    summary: stats(rows),
    additional: {
      code: additional.code,
      fold: additional.fold,
      outcomes: Object.fromEntries(modes.map((k) => [k, additional.arms[k].pass])),
    },
    games: rows.map((g) => [g.code, ...modes.map((k) => (g.arms[k].pass ? g.arms[k].calls : 0))]),
  };
});
const different = names(banks[0].filter((g, i) => g.root !== banks[1][i].root));
const exploration = banks.map((rows, i) => {
  const sample = [0, 1, 2].flatMap((shard) => unpack('AN732-types' + (i ? '-alt-' : '-') + shard));
  assert.deepEqual(
    sample.map((t) => t.code),
    rows.map((t) => t.code),
  );
  return Object.fromEntries(
    ['spatial', 'usage'].map((k) => {
      for (const [j, g] of sample.entries()) {
        const r = g.arms[k];
        assert.equal(
          r.calls,
          sum(r.checks, (c) => c.charged),
        );
        assert.equal(
          r.pass,
          r.checks.some((c) => c.pass),
        );
        assert.ok(
          r.calls <= 24 &&
            r.checks.every(
              (c) => c.path.length <= 8 && ![...c.from, ...c.recovered, c.source].includes(rows[j].fold),
            ),
        );
      }
      return [
        k,
        { calls: sum(sample, (t) => t.arms[k].calls), wins: names(sample.filter((t) => t.arms[k].pass)) },
      ];
    }),
  );
});
publish('AN732.json', { different, modes, results, exploration });
