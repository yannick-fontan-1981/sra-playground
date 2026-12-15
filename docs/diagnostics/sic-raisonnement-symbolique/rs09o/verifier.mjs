import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
import { reviewRetreat } from '../../../../src/sic/tracked-reactions.ts';
import { isReasoningClause, renderSentence } from '../../../../src/sic/reasoning-english.ts';
const read = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
const [r] = read('parcours.json'),
  receipt = read('tickets.jsonl'),
  tickets = receipt.executedTickets;
const { disabled: d, issued, observed, phases } = r;
assert.equal(checkRun(receipt).length, 6);
for (const level of [1, 6]) {
  const broken = structuredClone(receipt);
  for (const ticket of broken.executedTickets)
    if (ticket.level === level && ticket.actionIndex > 0) ticket.outcome.matched = false;
  assert.throws(() => checkRun(broken));
}
assert.deepEqual(receipt.levels, r.current.levels);
assert.equal(receipt.revision, r.revision);
assert.deepEqual([r.code, r.target, d.target, r.actions, d.actions], ['FUIT', 6, 1, 182, 48]);
for (const t of [r, d]) {
  assert.deepEqual(
    [t.reason, t.mode, t.parallelWorkers, t.recoveries],
    ['target_levels_completed', 'sic', 1, { reset: 0, undo: 0 }],
  );
}
assert.deepEqual(
  r.current.levels.map((s) => s.actions),
  [40, 18, 25, 47, 26, 26],
);
assert.deepEqual(
  r.prior.levels.map((s) => s.actions),
  [48, 18, 25, 47, 26, 26],
);
assert.deepEqual(d.levels, [r.prior.levels[0]]);
assert.equal(d.trace, r.prior.levels[0].hash);
assert.equal(r.later.length, 142);
assert.deepEqual(
  [...r.first, ...r.later].map((e) => 'ACTION' + e[0]),
  r.commands,
);
assert.deepEqual(r.first.slice(0, 11), d.effects.slice(0, 11));
assert.deepEqual([r.first[11][0], d.effects[11][0]], [4, 1]);
assert.equal(d.issued.length, 48);
assert.equal(issued.length, 40);
assert.equal(observed.length, 37);
assert.deepEqual(d.C13, { read: 0, proposed: 0, executed: 0, compared: 0, decisive: 0 });
assert.ok(d.issued.every((t) => !t.discriminating && !t.changed));
assert.deepEqual(r.C13, { read: 5, proposed: 5, executed: 5, compared: 0, decisive: 0 });
assert.deepEqual(
  issued.filter((t) => t.clause).map((t) => t.order),
  [12],
);
assert.deepEqual(
  issued.filter((t) => !t.retreat).map((t) => t.order),
  [8, 9, 40],
);
assert.deepEqual(
  issued.filter((t) => t.retreat?.comparison.selected.distinguishes).map((t) => t.order),
  [12, 15, 18, 22, 23],
);
const counts = {};
for (const [i, row] of issued.entries()) {
  const { at, order, command, source, index, level, retreat } = row;
  const ticket = tickets[i],
    after = ticket.outcome.observation_ref;
  assert.deepEqual(
    [order, level, index, command, 'sic-plan:' + source],
    [i + 1, ticket.level, ticket.actionIndex, ticket.action, ticket.planId],
  );
  assert.ok(row.plan <= 16 && row.plan > index);
  if (!retreat) continue;
  const result = observed.filter((o) => o.at === at);
  assert.equal(result.length, 1);
  const v = result[0];
  assert.deepEqual(
    [v.after, v.command, retreat.forecast.source, retreat.forecast.input],
    [after, command, source, command],
  );
  assert.deepEqual(v.first, retreat.forecast.before);
  assert.deepEqual(v.actual, { actor: v.second.actor, peer: v.second.peers[0] });
  const verdict = reviewRetreat(retreat, source, command, v.first, v.second);
  assert.equal(verdict, v.verdict);
  counts[verdict] = (counts[verdict] ?? 0) + 1;
}
assert.deepEqual(counts, { indistinguishable: 30, ambiguous: 2, 'conditional-only': 5 });
assert.deepEqual(
  phases.map((t) => t.order),
  [10, 11, 12, 15, 17, 18, 22, 23],
);
for (const p of phases) {
  const t = tickets[p.order - 1],
    q = issued[p.order - 1],
    test = issued.slice(p.order - 1).find((r) => r.retreat?.comparison.selected.distinguishes);
  assert.deepEqual(
    [p.family, p.at, p.source, p.origin, p.proof, p.after, p.phase, p.command, p.index, p.rules],
    [
      t.outcome.family,
      q.at,
      q.source,
      q.source,
      [q.source],
      t.outcome.observation_ref,
      test === q ? 'intervention' : 'preparation',
      q.command,
      t.actionIndex,
      ['C13'],
    ],
  );
  assert.equal(q.source, test.source);
  assert.deepEqual(JSON.parse(p.question), test.retreat.comparison.selected.tests);
  assert.equal(p.matched, t.outcome.matched);
}

const pivot = issued[11],
  before = d.pivot;
assert.equal(before.at, pivot.at);
assert.equal(before.source, pivot.source);
for (const block of [tickets.slice(9, 13), d.tickets]) {
  assert.deepEqual(
    block.map((t) => t.actionIndex),
    [0, 1, 2, 3],
  );
  assert.ok(
    block.slice(0, 3).every((t) => t.nextGuard.admitted && !t.outcome.seal_prefix && t.outcome.matched),
  );
  assert.equal(block[3].sealed, 4);
}
assert.deepEqual([pivot.remaining, before.remaining, pivot.orders, before.orders], [6, 6, 4, 4]);
const neutral = (option) => option.tests.map(({ contrast, ...t }) => t);
assert.deepEqual(
  pivot.retreat.comparison.options.map(neutral),
  before.retreat.comparison.options.map(neutral),
);
assert.equal(pivot.retreat.comparison.default, before.command);
assert.equal(d.observed.verdict, 'indistinguishable');
assert.equal(d.observed.after, d.tickets[2].outcome.observation_ref);
assert.equal(d.observed.at, pivot.at);
assert.deepEqual(d.observed.actual.peer, before.retreat.forecast.independent[0]);
assert.deepEqual(observed.find((q) => q.at === pivot.at).actual.peer, pivot.retreat.forecast.conditional[0]);
assert.ok(isReasoningClause(pivot.clause));
assert.match(renderSentence(pivot.clause), /conditional model/);
const mismatch = issued[21],
  v = observed.find((t) => t.at === mismatch.at);
assert.notDeepEqual(mismatch.forecast.peer, v.actual.peer);
assert.deepEqual(mismatch.retreat.forecast.conditional, [v.actual.peer]);
assert.equal(tickets[21].outcome.matched, false);
assert.equal(tickets[21].sealed, 1);
assert.equal(issued[22].source, v.after);
console.log(counts, renderSentence(pivot.clause));
