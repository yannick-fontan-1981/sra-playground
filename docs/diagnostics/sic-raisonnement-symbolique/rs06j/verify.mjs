import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { compareVisibleRole } from '../../../../src/sic/visible-relations.ts';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const [file, out] = process.argv.slice(2);
const prior = read('../rs05i/audit.json'),
  veto = read('../rs05i/vetoes.json'),
  withdrawals = read('../rs05i/withdrawals.json'),
  p = read('../rs05p/catalogue.json');
const changed = prior.report
  .filter((t) => p.rows.find((g) => g.code === t.code)?.prefix !== t.trace)
  .map((t) => t.code)
  .sort();
assert.deepEqual(changed, ['COMB', 'TEQU']);
assert.equal(veto.trace, p.rows.find((g) => g.code === veto.code).prefix);
const decisions = [
  ...prior.report.flatMap((t) =>
    t.decisions.filter((d) => d.changes.length).map((d) => ({ ...d, code: t.code })),
  ),
  ...veto.decisions.filter((d) => d.changes.length),
];
const group = {};
for (const d of decisions) {
  assert.ok(!changed.includes(d.code));
  const key = d.changes.toSorted().join('+');
  group[key] = (group[key] ?? 0) + 1;
}
assert.equal(new Set(decisions.map((d) => d.code + '/' + d.order)).size, 22);
assert.deepEqual(group, { C13: 15, 'C02+C13': 3, 'C13+C20': 3, 'C08+C13+C25': 1 });
const onde = JSON.parse(readFileSync(file, 'utf8'));
const reference = prior.report.find((t) => t.code === onde.code);
assert.equal(onde.code, 'ONDE');
assert.equal(onde.trace, reference.trace);
assert.equal(onde.authority, 32);
assert.equal(onde.reason, 'target_levels_completed');
assert.deepEqual(
  onde.levelStats.map((t) => t.actions),
  [7, 4, 3, 6, 6, 6],
);
const { executed, proposed, roles } = onde.auditJ;
assert.equal(executed.length, 1);
const [e] = executed;
assert.deepEqual(e.test.relations, ['C25', 'C08']);
assert.equal(e.test.rule, 'C13');
assert.equal(e.credit, true);
assert.equal(e.b, roles[10].b);
assert.equal(e.test.evidence, roles[6].a);
assert.equal(e.test.ref, roles[6].b);
assert.equal(e.test.shift.before, roles[9].b);
assert.equal(e.test.shift.after, e.b);
assert.equal(roles[6].credit, true);
assert.deepEqual(e.command, roles[10].command);
assert.equal(e.test.action, 'ACTION6:' + e.command.data.x + ',' + e.command.data.y);
const source = proposed.filter((t) => t.probe);
assert.equal(source.length, 1);
const [{ probe, role, tied, targets, withdraw }] = source;
assert.deepEqual(probe, e.test);
assert.equal(tied.length, 29);
assert.ok(Object.values(withdraw).every((k) => k === probe.original));
const options = new Map(targets.map(([k, box]) => [k, { box }]));
const choose = (r) => compareVisibleRole(r, tied, options)?.action ?? tied[0];
assert.equal(choose(role), probe.action);
assert.equal(choose({ ...role, shift: undefined }), probe.original);
assert.equal(choose(undefined), probe.original);
// Same set of candidates, varying only the retained premises. These are
// proposals reconstructed in memory, never commands dispatched to the game.
const { shift, ...remaining } = role;
assert.deepEqual(remaining, roles[8].role);
assert.deepEqual(role, roles[9].role);
const policies = [
  ['forget', undefined, undefined],
  ['local', remaining, { ...remaining, shift: roles[9].role.shift }],
  ['blind', role, role],
].map(([policy, masked, renewed]) => ({ policy, masked: choose(masked), renewed: choose(renewed) }));
assert.deepEqual(
  policies.map((t) => [t.masked, t.renewed]),
  [
    [probe.original, probe.original],
    [probe.original, probe.action],
    [probe.action, probe.action],
  ],
);
const restored = policies[1].renewed;
assert.equal(restored, probe.action);
const falsePersistence = choose({ ...role, evidence: role.ref });
assert.equal(falsePersistence, probe.original);
const historical = withdrawals.reports.filter((t) => t.code === onde.code);
assert.equal(historical.length, 2);
for (const run of historical) {
  assert.equal(run.trace, onde.trace);
  assert.deepEqual(run.first, { order: 11, with: probe.action, without: probe.original });
}
const applied = Object.fromEntries(
  [...probe.relations, probe.rule].map((k) => [k, onde.relations.counts[k].applied]),
);
assert.ok(Object.values(applied).every((n) => n === 0));
const report = {
  historical: {
    sharedTrajectories: prior.report.length - changed.length,
    changed,
    distinct: decisions.length,
    group,
    games: [...new Set(decisions.map((t) => t.code))].sort(),
  },
  current: {
    code: onde.code,
    trace: onde.trace,
    levels: onde.levels,
    actions: onde.actions,
    level: 2,
    step: 4,
    candidates: tied.length,
    executed: probe.action,
    withdraw,
    restored,
    policies,
    applied,
    credit: e.credit,
    shift: { from: probe.shift.from, to: probe.shift.to },
    priorWithdrawals: historical.map((t) => [t.removed, t.without]),
  },
};
console.log(report);
if (out) writeFileSync(out, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(report, read('results.json'));
