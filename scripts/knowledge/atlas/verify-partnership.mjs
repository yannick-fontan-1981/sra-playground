// Offline verification of the released counts, commitments and controls.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pilot, transfer } from './openings.mjs';
import { aggregate } from './decisions.mjs';
import { policy, host, changes, parent } from './partnership.mjs';
import { initialEffort } from '../../../src/gsa/knowledge/atlas/projects.mjs';
const file = (name) => readFileSync(new URL('../../../docs/knowledge/atlas/' + name, import.meta.url));
const set = (rev, suffix) => JSON.parse(gunzipSync(file(rev + '-' + suffix + '.json.gz')));
const check = (a, b) => assert.deepEqual(a, b);
const total = (xs) => xs.reduce((s, n) => s + n, 0);
const old = ['pilot', 'transfer'].flatMap((name) => set('AC10a', name).rows);
const stack = ['pilot', 'transfer'].map((name) => set('AC11a', name));
function validate(r) {
  check(r.steps, r.replay);
  check(total(r.cost), r.steps);
  assert(/^[a-f0-9]{64}$/.test(r.hash));
  if (!r.peak) return;
  for (const [key, n] of Object.entries(initialEffort())) {
    assert(Number.isSafeInteger(r.peak[key]) && r.peak[key] >= 0 && r.peak[key] <= n);
    assert(r.effort[key] >= r.peak[key] && r.effort[key] <= n * (r.won + 1));
  }
  assert(r.branches.max <= 32);
  if (r.times) check(r.times.total.n, r.counts.opportunities);
}
const rows = stack.flatMap((d) => d.rows);
check(
  rows.map((t) => t.code),
  [...pilot, ...transfer]
);
for (const [i, d] of stack.entries()) {
  check(d.group, i ? 'transfer' : 'pilot');
  check(d.protocol, 'AC11a');
  check(d.policy, policy);
  check(d.host, host);
  check(d.parent, parent);
  check(d.changes, changes);
  const { total: all, replayed } = aggregate(d.rows);
  check(d.total, all);
  check(d.replayed, replayed);
  check(d.extra, total(d.rows.flatMap((t) => Object.values(t.comparisons ?? {})).map((t) => t.replay)));
  for (const row of d.rows) {
    const previous = old.find((t) => t.code === row.code);
    check(row.opening, previous.opening);
    const a = row.model,
      b = row.withdrawals;
    for (const r of [
      a,
      row.direct,
      row.fresh,
      row.ordinary,
      row.cleared,
      row.observing,
      ...Object.values(b),
      ...Object.values(row.comparisons ?? {})
    ])
      validate(r);
    for (const v of [row.direct, row.fresh, b.passive]) {
      for (const k of ['won', 'steps', 'cost', 'hash', 'reason', 'stopped', 'effort', 'peak'])
        check(a[k], v[k]);
    }
    check(row.direct.decisionsHash, a.decisionsHash);
    check(b.previous.decisionsHash, previous.model.decisionsHash);
    check(b.passive.exposed, a.steps);
    check(b.passive.missing + b.passive.trajectories, a.steps);
    check(b.passive.states >= b.passive.trajectories, true);
    check(row.observing.hash, row.ordinary.hash);
    check(row.ordinary.hash, previous.ordinary.hash);
    check(row.cleared.hash, previous.cleared.hash);
    check(row.observing.counts.selected, 0);
    if (row.code !== 'DIM6') {
      check(a.hash, b.previous.hash);
      check(row.samples, []);
      check(row.comparisons, undefined);
    }
  }
}
const example = rows.find((t) => t.code === 'DIM6'),
  a = example.model,
  arms = example.comparisons,
  trace = example.samples;
check(a.cost, [46, 20, 25, 31, 34, 45, 37, 48]);
check(a.hash, '45a2f4304306d211052973ef9d277ed266384f3ebcb0237b6dd8e2365e24e4eb');
check(a.steps, 286);
check(trace.length, 286);
check(Object.keys(arms), Object.keys(changes));
for (const key of ['directJoint', 'continuousJoint']) {
  const r = arms[key];
  check(r.won, 0);
  check(r.steps, 0);
  check(r.reason, 'search-limit');
  check(r.peak.search, 60000);
  check(r.peak.edges, 300000);
  check(r.peak.walks, 5);
}
for (const k of ['noReservation', 'noSubstitute', 'cuts', 'halls', 'order']) check(arms[k].steps, 0);
check(arms.agentGoal.reason, 'sufficient-goal-refuted');
check(arms.agentGoal.steps, 26);
check(arms.scheduledOnly.won, 2);
check(arms.push.won, 1);
check(arms.noBands.won, 6);
check(arms.planes.hash, a.hash);
check(arms.noConfirm.hash, a.hash);
for (const k of ['induction', 'revision', 'fixed']) {
  check(arms[k].won, 7);
  check(arms[k].difference.at, 260);
}
const first = trace[0];
check(first.plan.protocol.proof[0].initialCuts, [22, 23]);
check(first.plan.protocol.proof[0].afterReservation, [22, 23, 24]);
check(
  first.plan.protocol.schedule[0].requirements.map((r) => r.holder),
  ['agent', 'cargo']
);
check(
  first.plan.cost.map((t) => t.expanded),
  [259, 1210, 148]
);
check(
  first.plan.cost.map((t) => t.steps),
  [10, 24, 12]
);
check(first.effort.search, 60000 - 1617);
const denied = trace.filter((t) => t.result.status === 'revised');
check(
  denied.map((t) => t.at),
  [259, 273]
);
for (const x of denied) {
  const r = x.result.revision;
  check(r.kind, 'borrow');
  check(x.forecast[1].reading, r);
  check(x.prior, x.result.actual);
  check(x.forecast[1].positions, x.result.actual);
  check(x.result.survivors, [1]);
  check(x.forecast[0].positions.agents[r.role], r.site);
  const next = trace[x.at];
  check(next.premises.owners[r.site], r.other);
  check(next.goals[0].destinations.find((t) => t.i === r.role).site, r.site);
  assert(next.premises.supports[r.role].some((t) => t.role === 'agent' && t.layer === r.other));
}
for (const [i, x] of trace.entries()) {
  check(x.at, i + 1);
  check(x.terminal, x.forecast[0].credit);
  check(x.terminal, x.credit);
  check(x.beforeCost.branches <= 32 && x.result.cost.branches <= 32, true);
  if (x.credit) check(x.result.actual, undefined);
  else {
    check(x.result.actual, trace[i + 1].prior);
    check(x.result.explained, true);
    if (!x.result.latent.length) check(x.forecast[x.result.survivors[0]].positions, x.result.actual);
  }
  if (x.plan?.cost)
    for (const c of x.plan.cost) {
      if (c.kind === 'prepare') assert(c.expanded <= 1800 && c.edges <= 24000);
      assert(c.expanded <= 12000);
    }
}
check(trace.filter((x) => x.credit && x.forecast.every((t) => t.credit)).length, 6);
check(arms.noConfirm.outcomes.expectedCredit, 3);
check(trace.filter((t) => t.result.status === 'narrowed').length, 23);
const report = aggregate(rows);
check(report.total.model.won, 40);
check(report.total.model.steps, 1821);
check(report.total.previous.won, 32);
check(report.total.ordinary.won, 29);
const extra = total(stack.map((t) => t.extra));
const types = [...new Set(rows.flatMap((t) => Object.keys(t.model.used)))];
const counters = Object.fromEntries(
  ['world', 'reasoning', 'mobilization'].map((k) => [k, types.filter((t) => t.startsWith(k + '.')).length])
);
const time = JSON.parse(file('AC11a-temps.json'));
check(time.options, policy);
check(time.protocol, 'AC11a');
check(time.sessions.length, 40);
for (const [i, row] of rows.entries()) {
  const v = time.sessions.slice(i * 4, i * 4 + 4);
  check(
    v.map((t) => t.name),
    i % 2 ? ['direct', 'model', 'model', 'direct'] : ['model', 'direct', 'direct', 'model']
  );
  for (const t of v) {
    check(t.code, row.code);
    check(t.hash, row.model.hash);
    check(t.n, row.model.steps);
    check(t.won, row.model.won);
    assert(t.branches.max <= 32);
  }
}
const timed = total(time.sessions.map((t) => t.n));
console.log(
  JSON.stringify(
    {
      examinations: report.replayed,
      extra,
      timed,
      all: report.replayed + extra + timed,
      forms: counters,
      passive: total(rows.map((r) => r.withdrawals.passive.exposed)),
      total: report.total
    },
    null,
    2
  )
);
