// Verifies stored artifacts only. No game engine is invoked.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { aggregate } from './decisions.mjs';
import { pilot, transfer } from './openings.mjs';
import { initialEffort } from '../../../src/gsa/knowledge/atlas/projects.mjs';
import { policy, interventions } from './composition.mjs';

const file = (name) => readFileSync(new URL('../../../docs/knowledge/atlas/' + name, import.meta.url));
const dataset = (name) => JSON.parse(gunzipSync(file(name + '.json.gz')));
const groups = ['pilot', 'transfer', 'access'],
  names = [pilot, transfer, ['SS07', 'SS09', 'SS10']];
const reports = groups.map((k) => dataset('AC10a-' + k));
const history = ['diagnostics', 'transfer'].flatMap((k) => dataset('AC9c-' + k).rows);
const base = new Map(history.map((r) => [r.code, r]));
const check = (v, t) => assert.deepEqual(v, t);
const total = (xs) => xs.reduce((sum, n) => sum + n, 0);
function review(r) {
  check(r.replay, r.steps);
  check(total(r.cost), r.steps);
  assert(/^[a-f0-9]{64}$/.test(r.hash));
  if (r.peak) {
    for (const [key, n] of Object.entries(initialEffort())) {
      assert(Number.isSafeInteger(r.peak[key]) && r.peak[key] >= 0 && r.peak[key] <= n);
      assert(r.effort[key] >= r.peak[key] && r.effort[key] <= n * (r.won + 1));
    }
    assert(r.branches.max <= 32);
    if (r.counts) check(r.counts.opportunities, r.times.total.n);
  }
}
for (const [i, data] of reports.entries()) {
  check(data.protocol, 'AC10a');
  check(data.host, 'c2f2e6eadb548647da79754ceabc8930d12211c5');
  check(data.previous, '91f400a250f00204866f843f81dcdc8cbda2605d');
  check(data.policy, policy);
  check(data.group, groups[i]);
  check(
    data.rows.map((r) => r.code),
    names[i]
  );
  if (data.group === 'access') check(data.interventions, interventions);
  for (const [k, v] of Object.entries(data.interventions)) check(v, interventions[k]);
  const a = aggregate(data.rows);
  check(data.total, a.total);
  check(data.replayed, a.replayed);
  for (const row of data.rows) {
    const old = base.get(row.code);
    check(row.opening, old.opening);
    check(Object.keys(row.withdrawals), Object.keys(data.interventions));
    for (const k of ['model', 'direct', 'fresh', 'ordinary', 'cleared', 'observing']) review(row[k]);
    for (const x of Object.values(row.withdrawals)) review(x);
    for (const k of ['hash', 'won', 'steps', 'cost', 'stopped', 'reason', 'effort']) {
      for (const t of [row.direct, row.fresh]) check(row.model[k], t[k]);
      check(row.withdrawals.previous[k], old.model[k]);
    }
    check(row.model.decisionsHash, row.direct.decisionsHash);
    check(row.withdrawals.previous.decisionsHash, old.model.decisionsHash);
    check(row.cleared.hash, old.cleared.hash);
    check(row.ordinary.hash, old.ordinary.hash);
    check(row.observing.hash, row.ordinary.hash);
    check(row.observing.counts.selected, 0);
    for (const s of row.samples) {
      if (s.proposal?.enlisted) {
        assert(s.proposal.investigation.expanded <= 1800);
        assert(s.proposal.investigation.edges <= 24000);
        assert(s.proposal.enlisted.projections <= 1024);
      }
      assert(s.at >= 1 && s.at <= row.model.steps);
    }
  }
}
const rows = reports[0].rows.concat(reports[1].rows);
for (const x of reports[2].rows) {
  const y = rows.find((r) => r.code === x.code);
  check(x.samples, y.samples);
  check(x.model.decisionsHash, y.model.decisionsHash);
  for (const k of Object.keys(y.withdrawals))
    check(x.withdrawals[k].decisionsHash, y.withdrawals[k].decisionsHash);
}
const s = reports[2].rows[0];
check(s.model.cost, [41, 59, 1]);
check(s.samples.length, 41);
check(s.samples[0].proposal.enlisted.options, [[2], [1, 3, 4]]);
check(s.samples[1].result.left, 3);
check(s.samples[2].proposal.enlisted.options, [[2], [1]]);
check(s.samples[2].result.left, 1);
check(s.samples[7].result.left, 1);
check(s.samples[13].result.newLinks.length, 1);
check(s.samples[14].proposal.length, 27);
assert(s.samples[40].credit);
for (const k of ['joint', 'useful', 'opposite', 'holders']) {
  check(s.withdrawals[k].won, 0);
  check(s.withdrawals[k].difference.at, 3);
}
check(s.withdrawals.single.cost, [40, 59, 1]);
const forms = new Set(rows.flatMap((r) => Object.keys(r.model.used)));
check(forms.size, 20);
const totals = aggregate(rows);
check(totals.total.model.won, 32);
check(totals.total.model.steps, 1535);
check(totals.total.previous.won, 30);
check(totals.total.ordinary.won, 29);
check(totals.total.single.steps, 1534);
const timings = JSON.parse(file('AC10a-temps.json'));
check(timings.protocol, 'AC10a');
check(timings.options, policy);
check(timings.sessions.length, 40);
for (const [i, row] of rows.entries()) {
  const sessions = timings.sessions.slice(i * 4, i * 4 + 4);
  check(
    sessions.map((v) => v.name),
    i % 2 ? ['direct', 'model', 'model', 'direct'] : ['model', 'direct', 'direct', 'model']
  );
  for (const r of sessions) {
    check(r.code, row.code);
    check(r.hash, row.model.hash);
    check(r.n, row.model.steps);
    check(r.won, row.model.won);
    assert(r.branches.max <= 32);
  }
}
const timed = total(timings.sessions.map((x) => x.n));
const count = total(reports.map((d) => d.replayed));
console.log(
  JSON.stringify(
    { checks: count, timed, verified: timed + count, forms: forms.size, totals: totals.total },
    null,
    2
  )
);
