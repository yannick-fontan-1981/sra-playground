import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { read, save } from './archive.mjs';
const h = registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const tag = 'if (!rule.needs.every';
      assert.equal(String(m.source).split(tag).length, 2);
      return {
        ...m,
        source: String(m.source).replace(tag, 'if(globalThis.omitRule===rule.id)continue;' + tag),
      };
    }
    if (url.endsWith('/sic/slot-transfer.ts'))
      return { ...m, source: String(m.source) + '\nexport {planAllocations};' };
    return m;
  },
});
const { planAllocations } = await import('../../../../src/sic/slot-transfer.ts');
const { tokenQuestions } = await import('../../../../src/sic/resource-questions.ts');
const { settleTransaction, reuseTransaction } = await import(
  '../../../../src/sic/inner-voice-transactions.ts'
);
h.deregister();
const { checkRun } = await import('../../../../scripts/verify-sic-continuity.mjs');
const [s, r, c] = read('parcours'),
  [slots, queue] = read('../rs09q/parcours');
const load = (code) => JSON.parse(readFileSync(new URL(code + '.jsonl', import.meta.url)));
const command = (id) => {
  const [action_ref, d] = id.split(':');
  if (!d) return { action_ref, data: {} };
  const [x, y] = d.split(',').map(Number);
  return { action_ref, data: { x, y } };
};
const stamp = (ref, t, after = false) => ({
  observation_ref: ref,
  level_epoch: t.epoch + Number(after && t.credit),
  revision: t.revision - Number(!after),
  levels_completed: t.epoch - 1 + Number(after && t.credit),
});
function reconstruct(row, omit) {
  const { transaction: t, prediction: p } = row;
  const first = t.facts.flatMap((f) => (f.initial !== null ? [{ site: f.site, value: f.initial }] : []));
  const last = t.facts.flatMap((f) => (f.seen !== null ? [{ site: f.site, value: f.seen }] : []));
  globalThis.omitRule = omit;
  try {
    return settleTransaction(p, stamp(row.at, t), stamp(row.after, t, true), row.index, command(t.command), {
      first,
      last,
      ...(t.frame !== null ? { frame: t.frame } : {}),
    });
  } finally {
    globalThis.omitRule = undefined;
  }
}
const facts = (x, k) => x.rows.flatMap((y) => (y.transaction?.phase === k ? [y.transaction] : []));
const summary = [];
for (const x of [s, r, c]) {
  assert.deepEqual(x.current, x.prior);
  assert.equal(x.actions, x.rows.length);
  assert.deepEqual(
    [x.mode, x.parallelWorkers, x.reason, x.recoveries],
    ['sic', 1, 'target_levels_completed', { reset: 0, undo: 0 }],
  );
  const tickets = x !== r ? load(x.code) : null;
  if (tickets) {
    assert.deepEqual(tickets.levels, x.current.levels);
    checkRun(tickets);
  }
  for (const [i, row] of x.rows.entries()) {
    const { at, after, prediction: p, transaction: t } = row;
    if (tickets) {
      const ticket = tickets.executedTickets[i];
      assert.equal(ticket.outcome.observation_ref, after);
      assert.equal(ticket.actionIndex, row.index);
      if (p) assert.equal(ticket.planId, 'sic-plan:' + p.source);
    }
    if (!p) {
      assert.equal(t, undefined);
      continue;
    }
    assert.equal(t.command, x.commands[i]);
    assert.equal(t.source, p.source);
    assert.equal(t.at, at);
    assert.equal(t.after, after);
    assert.equal(t.index, row.index);
    assert.equal(t.epoch, row.level);
    assert.deepEqual(reconstruct(row), t);
    assert.equal(t.refuted, false);
    const cut = reconstruct(row, 'C11');
    assert.deepEqual(cut.verdicts, t.verdicts);
    assert.deepEqual(cut.links, []);
  }
  const transfers = facts(x, 'transaction');
  assert.ok(transfers.every((t) => t.verdicts.receipt === 'confirmed' && t.links.includes('receipt')));
  summary.push({
    code: x.code,
    actions: x.actions,
    selection: facts(x, 'selection').length,
    preparation: facts(x, 'preparation').length,
    transfers: transfers.length,
    validation: facts(x, 'validation').length,
    debit: transfers.filter((t) => t.verdicts.debit === 'confirmed').length,
    unread: transfers.filter((t) => t.verdicts.debit === 'unknown').length,
    creditAtReceipt: transfers.filter((t) => t.credit).length,
  });
}
assert.deepEqual(s.current, slots.current);
assert.deepEqual(r.current, queue.current);
assert.deepEqual(s.series, slots.series);
assert.deepEqual(c.series, c.priorSeries);
assert.deepEqual(
  facts(s, 'selection').flatMap((t) => t.links),
  Array(58).fill('control'),
);
assert.ok(
  facts(s, 'selection').every((t) =>
    t.facts.filter((k) => k.axis !== 'control').every((k) => k.initial === k.seen),
  ),
);
assert.ok(facts(s, 'validation').every((t) => t.credit && t.facts.length === 0));
assert.ok(facts(c, 'transaction').every((t) => t.complete && t.frame === 1));
const assignments = r.rows.filter((x) => x.transaction);
for (const row of assignments) {
  const src = queue.rows.find((x) => x.at === row.at),
    transferred = src.projection;
  assert.ok(src.forecast);
  const { verdicts, facts } = row.transaction;
  const line = facts.find((c) => c.axis === 'receipt'),
    quota = facts.find((c) => c.axis === 'debit');
  assert.equal(line.site, 'line/' + transferred.room);
  assert.deepEqual(JSON.parse(line.seen), transferred.queue);
  assert.equal(verdicts.debit, transferred.quota === null ? 'unknown' : 'confirmed');
  if (transferred.quota === null) assert.equal(quota.seen, null);
}
assert.deepEqual(
  summary.map((x) => [
    x.actions,
    x.selection,
    x.preparation,
    x.transfers,
    x.validation,
    x.debit,
    x.unread,
    x.creditAtReceipt,
  ]),
  [
    [124, 58, 0, 58, 8, 58, 0, 0],
    [53, 0, 0, 17, 0, 6, 11, 0],
    [103, 0, 57, 32, 0, 32, 0, 6],
  ],
);
const reused = s.reuse.filter((t) => t.actions.length > 1);
const removals = [];
for (const p of reused) {
  const start = slots.rows.find((r) => r.at === p.source),
    { before, layout, source } = start;
  const values = 'portable' in layout ? layout.tokens.map((t) => t.value) : layout.hues;
  const questions = tokenQuestions(source, layout.targets, values, before[0], before[1]);
  const submit = command(
    slots.rows.find((t) => t.level === start.level && t.stage === 'submit_completed_sequence').command,
  );
  const at = stamp(source, s.rows[start.order - 1].transaction);
  const results = Object.entries(p.results);
  const lengths = {};
  for (const omit of ['active', 'C11', 'C24', 'unrelated', 'selection', 'transaction']) {
    const receipts = {};
    for (const [role, t] of results) {
      const row = s.rows.find((r) => r.after === t.after);
      assert.deepEqual(row.transaction, t);
      assert.ok(t.revision <= at.revision && t.epoch === p.level);
      const candidate = reconstruct(row, omit);
      globalThis.omitRule = omit;
      const proof = candidate.phase === omit ? undefined : reuseTransaction(candidate, at, role);
      globalThis.omitRule = undefined;
      if (proof) receipts[role] = proof;
    }
    if (omit === 'active' || omit === 'unrelated') assert.deepEqual(receipts, p.receipts);
    else if (omit === 'selection' || omit === 'transaction') assert.ok(Object.keys(receipts).length);
    else assert.equal(Object.keys(receipts).length, 0);
    const { schedule } = planAllocations(
      source,
      { layout, receipts },
      before,
      submit,
      questions,
      start.stock.stock.commands,
    );
    const actions = schedule.map((v) => v.move.command);
    assert.deepEqual(actions[0], p.actions[0]);
    if (omit === 'active' || omit === 'unrelated') assert.deepEqual(actions, p.actions);
    else assert.equal(actions.length, 1);
    lengths[omit] = actions.length;
  }
  removals.push({ level: p.level, order: start.order, lengths });
}
assert.equal(removals.length, 10);
assert.equal(
  removals.reduce((n, r) => n + r.lengths.active - 1, 0),
  80,
);
const output = { summary, removals };
if (process.argv.includes('--write')) save('mesures', output);
else assert.deepEqual(output, read('mesures'));
console.log(summary, 'series', removals.length);
