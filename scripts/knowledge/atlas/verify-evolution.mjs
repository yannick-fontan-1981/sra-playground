// Audit compressed examiner results. Native trajectory equality is checked in
// evolution.mjs at collection time. This reader does not launch any game.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { aggregate } from './decisions.mjs';
import { policy, interventions } from './evolution.mjs';
import { pilot, transfer } from './openings.mjs';
import { initialEffort } from '../../../src/gsa/knowledge/atlas/projects.mjs';
import { pathToFileURL } from 'node:url';
function load(name, compressed = true) {
  const data = readFileSync(
    new URL(
      '../../../docs/knowledge/atlas/AC9c-' + name + '.json' + (compressed ? '.gz' : ''),
      import.meta.url
    )
  );
  return JSON.parse(compressed ? gunzipSync(data) : data);
}

export function verify() {
  const rows = [],
    cost = initialEffort();
  for (const [group, expected] of [
    ['diagnostics', pilot],
    ['transfer', transfer]
  ]) {
    const data = load(group);
    assert.equal(data.protocol, 'AC9c');
    assert.equal(data.group, group);
    assert.deepEqual(data.policy, policy);
    assert.deepEqual(data.interventions, interventions);
    assert.deepEqual(
      data.rows.map((t) => t.code),
      expected
    );
    assert.deepEqual(aggregate(data.rows), { total: data.total, replayed: data.replayed });
    for (const row of data.rows) {
      assert.deepEqual(Object.keys(row.withdrawals), Object.keys(interventions));
      assert.equal(row.direct.decisionsHash, row.model.decisionsHash);
      assert.equal(row.withdrawals.independentMeasures.decisionsHash, row.model.decisionsHash);
      assert.equal(row.observing.hash, row.ordinary.hash);
      assert.equal(row.observing.counts.selected, 0);
      assert.equal(row.fresh.hash, row.model.hash);
      assert.equal(row.withdrawals.repeatAccess.hash, row.model.hash);
      for (const k of Object.keys(data.total)) {
        const v = row[k] ?? row.withdrawals[k];
        assert.equal(v.steps, v.replay);
        assert.equal(
          v.cost.reduce((s, n) => s + n, 0),
          v.steps
        );
        if (!v.peak) continue;
        assert(v.branches.max <= 32);
        for (const key of Object.keys(cost)) assert(v.peak[key] >= 0 && v.peak[key] <= cost[key]);
      }
      rows.push(row);
    }
  }
  let samples = 0;
  // Both timing orders are retained. The first collection inverted the
  // start order only once, so the second balances it across all ten codes.
  for (const nameOfSeries of ['temps', 'alternance']) {
    const { sessions, total, options } = load(nameOfSeries, false);
    assert.deepEqual(options, policy);
    assert.equal(sessions.length, rows.length * 4);
    for (const [i, r] of rows.entries()) {
      const pairs = sessions.slice(i * 4, i * 4 + 4);
      assert.deepEqual(
        pairs.map((s) => s.name),
        (nameOfSeries === 'temps' ? i : i % 2)
          ? ['direct', 'model', 'model', 'direct']
          : ['model', 'direct', 'direct', 'model']
      );
      for (const x of pairs) {
        assert.equal(x.code, r.code);
        assert.equal(x.n, r.model.steps);
        assert.equal(x.hash, r.model.hash);
        assert.equal(x.won, r.model.won);
        samples += x.n;
      }
    }
    for (const name of ['model', 'direct']) {
      for (const [k, s] of Object.entries(total[name].series)) {
        const subset = sessions.filter((x) => x.name === name);
        assert.equal(
          s.n,
          subset.reduce((t, x) => t + x.series[k].n, 0)
        );
        assert.equal(
          s.over2,
          subset.reduce((t, x) => t + x.series[k].over2, 0)
        );
        assert(s.p95 >= 0 && s.p95 <= s.peak);
      }
    }
  }
  const usage = {},
    branches = { before: 0, after: 0 };
  for (const r of rows) {
    for (const [id, count] of Object.entries(r.model.used)) usage[id] = (usage[id] ?? 0) + count;
    branches.before += r.withdrawals.repeatAccess.branches.total;
    branches.after += r.model.branches.total;
  }
  return { ...aggregate(rows), samples, usage, branches };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(verify()));
