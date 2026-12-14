import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  projectCompensation,
  assessCompensation,
  queueBalance,
  tokenBalance,
} from '../../../../src/sic/resource-questions.ts';
const read = (lot, game) => JSON.parse(readFileSync(join(process.argv[2], lot, game + '.jsonl')));
const result = [];
const slotTotals = ([a, b]) => [a.filter(Boolean).length, b.filter((v) => v !== null).length];
const queueTotals = (q) => [q.quota, q.queue.length];
for (const game of ['RECR', 'SB26']) {
  const r = read('08A', game),
    ref = read('06V', game);
  for (const k of ['trace', 'effects', 'series', 'recoveries', 'actions', 'levels', 'authority'])
    assert.deepEqual(r[k], ref[k], k);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.authority, r.actions);
  assert.ok(
    r.levelStats.every(
      (l, i) =>
        l.won &&
        l.activeMs <= l.budget.activeTimeMs &&
        l.actions <= l.budget.actions &&
        l.prefixHash === ref.levelStats[i].prefixHash,
    ),
  );
  const forecasts = r.experiment.balances;
  const resources = r.experiment.resources;
  const cases = resources.filter(
    (e) => e.stage === 'place_selected_token' || (e.controls && e.prior.quota > 0),
  );
  assert.deepEqual(
    forecasts.map((b) => b.source),
    cases.map((e) => e.source),
  );
  const summary = {
    game,
    levels: r.levels,
    actions: r.actions,
    trace: r.trace,
    opened: resources.filter((e) => e.questions.some((q) => q.id === 'C18')).length,
    forecasts: cases.length,
    confirmed: 0,
    unknown: 0,
    directComparable: 0,
    alternatives: 0,
    multiple: 0,
  };
  for (const [i, e] of cases.entries()) {
    const { balance, direct, offers } = forecasts[i];
    const inventory = !!e.stage;
    const totals = inventory ? slotTotals : queueTotals;
    const roles = inventory ? tokenBalance : queueBalance;
    const before = totals(e.prior);
    assert.deepEqual(balance, projectCompensation(e.source, e.questions, roles, before, 1));
    assert.equal(
      projectCompensation(
        e.source,
        e.questions.filter((q) => q.id !== 'C18'),
        roles,
        before,
        1,
      ),
      undefined,
    );
    const sameContext = (next) => next && (inventory || next.room === e.prior.room);
    if (sameContext(direct)) {
      assert.deepEqual(totals(direct), balance.expected);
      summary.directComparable++;
    }
    const observed = sameContext(e.returned) ? totals(e.returned) : null;
    const outcome = assessCompensation(balance, observed);
    assert.ok(outcome === 'confirmed' || outcome === 'unknown');
    summary[outcome]++;
    assert.equal(assessCompensation(balance, [balance.expected[0], before[1]]), 'contradicted');
    const commands = new Set();
    if (inventory) {
      const active = e.prior[2];
      for (const [slot, target] of e.targets.entries())
        if (target === e.values[active] && e.prior[1][slot] === null) {
          commands.add(slot);
          const stock = e.prior[0].map((present, i) => (i === active ? false : present));
          const placed = e.prior[1].map((value, i) => (i === slot ? target : value));
          assert.deepEqual(slotTotals([stock, placed]), balance.expected);
        }
      assert.ok(commands.has(e.slot));
    } else
      for (const o of offers) {
        assert.equal(o.kind, 'assign');
        commands.add(JSON.stringify(o.command));
        assert.equal(o.expected.queue.length, balance.expected[1]);
        if (sameContext(o.expected)) assert.deepEqual(totals(o.expected), balance.expected);
      }
    assert.ok(commands.size);
    summary.alternatives += commands.size - 1;
    if (commands.size > 1) summary.multiple++;
  }
  assert.equal(summary.confirmed, game === 'RECR' ? 6 : 58);
  assert.equal(summary.unknown, game === 'RECR' ? 11 : 0);
  assert.equal(summary.directComparable, summary.confirmed);
  assert.equal(summary.multiple, game === 'RECR' ? 15 : 8);
  result.push(summary);
}
console.log(JSON.stringify(result, null, 2));
