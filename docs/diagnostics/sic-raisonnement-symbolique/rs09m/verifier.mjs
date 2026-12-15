import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
const read = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
const [run] = read('parcours.json'),
  before = read('avant.json'),
  receipt = read('tickets.jsonl'),
  transfers = read('transferts.json');
const ts = receipt.executedTickets;
assert.equal(checkRun(receipt).length, 6);
assert.deepEqual(run.prior, run.current);
assert.equal(receipt.revision, run.revision);
assert.deepEqual(receipt.levels, run.current.levels);
assert.equal(run.reason, 'target_levels_completed');
assert.deepEqual(run.recoveries, { reset: 0, undo: 0 });
assert.equal(run.actions, 86);
assert.equal(run.parallelWorkers, 1);
assert.deepEqual(run.series, [2, 3, 2, 3, 4]);
assert.deepEqual(run.priorSeries, [2]);
assert.equal(run.C12.executed, 0);
const timed = run.decisions;
assert.equal(timed.length, 14);
assert.equal(before.length, timed.length);
assert.equal(new Set(timed.map((d) => d.source)).size, 6);
for (const [i, d] of timed.entries()) {
  const t = ts[d.order - 1];
  assert.equal(t.action, 'ACTION6');
  assert.equal(d.order, before[i].i);
  assert.deepEqual(d.origin, before[i].from);
  assert.deepEqual(d.target, before[i].target);
  assert.equal(t.actionIndex, d.index);
  assert.equal(t.planId, 'sic-plan:' + d.source);
  assert.equal(t.outcome.family, 'sic_lit_route');
  assert.equal(d.at, ts[d.order - 2].outcome.observation_ref);
  assert.equal(d.clock, ts.find((t) => t.outcome.observation_ref === d.clock)?.outcome.observation_ref);
  assert.ok(d.cited && d.clock);
  assert.equal(d.command, run.commands[d.order - 1]);
  assert.equal(d.command, 'ACTION6:' + t.data.x + ',' + t.data.y);
  assert.equal(d.leg.at, d.fact.start);
  assert.equal(d.leg.through, d.fact.through);
  assert.equal(d.leg.through - d.leg.at, 4 * d.leg.route.length);
  assert.equal(d.fact.projected, d.index > 0);
  assert.deepEqual(d.leg.comparison, d.fact.substitution);
  const slots = transfers.filter((r) => r.i === d.order);
  assert.equal(slots.length, 3);
  for (const r of slots) assert.deepEqual(r.substitution, d.leg.comparison ?? null);
}
assert.deepEqual(
  ts.flatMap((t, i) => (t.nextGuard?.point === false ? [i + 2] : [])),
  [36, 61],
);
for (const i of [36, 61]) {
  assert.ok(ts[i - 2].sealed && ts[i - 2].sealCount === 1);
  assert.equal(ts[i - 1].actionIndex, 0);
  assert.notEqual(ts[i - 1].planId, ts[i - 2].planId);
}
const breaks = timed.filter((d) => d.leg.comparison);
assert.deepEqual(
  breaks.map((d) => d.order),
  [35, 61],
);
assert.deepEqual(
  breaks.map((d) => d.leg.comparison.alternative),
  ['interrupted', 'possible'],
);
assert.equal(breaks[0].fact.substitution.blocked, 290);
for (const bad of ['early', 'absent', 'observation', 'detached', 'single', 'counterfeit']) {
  const clone = structuredClone(receipt),
    tickets = clone.executedTickets;
  if (bad === 'early') tickets[17].sealed = 1;
  if (bad === 'absent') tickets[18].outcomeCount = 0;
  if (bad === 'observation') (tickets[59].outcome.matched = false), (tickets[60].outcome.matched = false);
  if (bad === 'detached') tickets[34].planId = 'unknown';
  if (bad === 'single') tickets[82].outcome.reason = 'stationary_observation_returned';
  if (bad === 'counterfeit') tickets[84].sealCount = 1;
  assert.throws(() => checkRun(clone), undefined, bad);
}
console.log(
  '86 commandes · 14 clics chronométrés · 6 décisions · 2 interruptions · 42 projections · 6 contrefaçons rejetées',
);
