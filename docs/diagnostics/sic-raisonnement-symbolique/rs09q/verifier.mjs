import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { read, save } from './archive.mjs';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
import { collectContinuityReturn } from '../../../../scripts/sic-continuity-evidence.mjs';
import { tokenQuestions, assessCompensation } from '../../../../src/sic/resource-questions.ts';
import { rankQueueReserves } from '../../../../src/sic/queue-reserves.ts';
import { slotTotals } from '../../../../src/sic/slot-reserves.ts';
const hooks = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    return url.endsWith('/sic/slot-transfer.ts')
      ? { ...mod, source: mod.source + '\nexport {planAllocations};' }
      : mod;
  },
});
const { planAllocations, createSicSlotTransfer } = await import('../../../../src/sic/slot-transfer.ts');
hooks.deregister();
const [a, b] = read('parcours'),
  before = read('avant');
const tickets = JSON.parse(readFileSync(new URL('tickets.jsonl', import.meta.url)));
const key = ({ action_ref: id, data: d }) => id + (id === 'ACTION6' ? ':' + d.x + ',' + d.y : '');
for (const r of [a, b]) {
  assert.deepEqual(r.prior, r.current);
  assert.deepEqual(r.recoveries, { reset: 0, undo: 0 });
  assert.equal(r.mode, 'sic');
  assert.equal(r.parallelWorkers, 1);
  assert.deepEqual(r.priorSeries, []);
  assert.equal(r.actions, r.commands.length);
  assert.ok(r.current.levels.every((l) => l.won));
}
assert.equal(a.actions, 124);
assert.equal(b.actions, 53);
assert.equal(a.rows.length, a.actions);
assert.equal(a.revision, b.revision);
assert.equal(a.revision, tickets.revision);
assert.equal(tickets.executedTickets.length, a.actions);
checkRun(tickets);
const sample = tickets.executedTickets.findIndex((t) => t.nextGuard);
for (const change of [
  (t) => delete t.nextGuard,
  (t) => (t.nextGuard.point = false),
  (t) => (t.outcome.matched = false),
  (t) => (t.sealed = 1),
  (t) => (t.outcomeCount = 2),
]) {
  const broken = structuredClone(tickets);
  change(broken.executedTickets[sample]);
  assert.throws(() => checkRun(broken));
}
const actual = tickets.executedTickets[sample],
  plan = {
    id: actual.planId,
    family: actual.outcome.family,
    sessionId: 's',
    level: actual.level,
    decisionRevision: actual.decisionRevision,
  };
const check = (ref) =>
  collectContinuityReturn({ ...actual, sessionId: 's' }, plan, [
    { ...actual.outcome, kind: 'actual_outcome' },
    {
      kind: 'before_guard',
      index: actual.actionIndex + 1,
      observation_ref: ref,
      admitted: true,
      point_bound: true,
    },
  ]).nextGuard;
assert.deepEqual(check(actual.outcome.observation_ref), actual.nextGuard);
assert.equal(check('foreign'), undefined);
const cuts = { C04: 0, C18: 0, receipts: 0, short: 0 };
const family = createSicSlotTransfer();
const earlier = JSON.parse(
  gunzipSync(
    readFileSync(
      new URL('../../../../public/sic-lot-1-review/campaign-2/SB26-source-proof.json.gz', import.meta.url),
    ),
  ),
).examples;
const groups = [];
for (const t of a.current.levels) {
  const rows = a.rows.filter((r) => r.level === t.level);
  const starts = rows.filter((r) => !r.index);
  const observed = starts.map((r) => r.requested);
  assert.deepEqual(observed, before.levels[t.level - 1].plans);
  groups.push({ level: t.level, observed, continued: t.actions - starts.length });
  const submit = { action_ref: rows.at(-1).command, data: {} };
  for (const [i, r] of rows.entries()) {
    const ticket = tickets.executedTickets[r.order - 1];
    assert.equal(ticket.planId, 'sic-plan:' + r.source);
    assert.equal(ticket.actionIndex, r.index);
    assert.equal(r.command, a.commands[r.order - 1]);
    assert.equal(r.command, key({ action_ref: ticket.action, data: ticket.data }));
    assert.equal(ticket.outcome.matched, true);
    if (r.expected) {
      assert.equal(ticket.outcome.observation_ref, rows[i + 1].at);
      assert.deepEqual(r.expected, rows[i + 1].before);
      assert.equal(ticket.outcome.reason, 'slot_transfer_confirmed');
      assert.ok(r.reserved.matching >= r.reserved.needed);
    } else assert.equal(ticket.outcome.reason, 'official_boundary');
    if (r.forecast) assert.equal(assessCompensation(r.forecast, slotTotals(rows[i + 1].before)), 'confirmed');
    if (r.index) continue;
    const { source, before: state, layout, receipts } = r;
    const values = 'portable' in layout ? layout.tokens.map((t) => t.value) : layout.hues;
    const q = tokenQuestions(source, layout.targets, values, state[0], state[1]);
    assert.deepEqual(
      q.map((t) => t.id),
      r.resources,
    );
    const run = (questions = q, remaining = t.limit - i, proof = receipts) =>
      planAllocations(source, { layout, receipts: proof }, state, submit, questions, remaining);
    const { stock, schedule } = run();
    assert.deepEqual(stock, r.stock);
    assert.equal(schedule.length, r.requested);
    for (const [j, s] of schedule.entries()) {
      const physical = rows[i + j];
      assert.equal(physical.index, j);
      const frame = earlier[physical.order - 1],
        snapshot = frame.publicBefore.frame,
        result = frame.publicAfter.frame;
      const proposal = {
        schedule,
        stock,
        local: { layout },
        binding: { level_epoch: t.level, observation_ref: source },
      };
      const now = { level_epoch: t.level, levels_completed: t.level - 1, observation_ref: physical.at };
      assert.equal(family.before(proposal, j, { frame_rows: snapshot }, now).admitted, true);
      if (j) {
        assert.equal(
          family.before(proposal, j, { frame_rows: earlier[physical.order - 2].publicBefore.frame }, now)
            .admitted,
          false,
        );
        assert.equal(
          family.before(proposal, j, { frame_rows: snapshot }, { ...now, level_epoch: t.level + 1 }).admitted,
          false,
        );
      }
      if (s.move.expected) {
        const positive = family.after(proposal, j, now, now, snapshot, result);
        assert.equal(positive.matched, true);
        assert.equal(positive.seal_prefix, j + 1 === schedule.length);
        const denied = family.after(proposal, j, now, now, snapshot, snapshot);
        assert.equal(denied.matched, false);
        assert.equal(denied.seal_prefix, true);
      }
      assert.equal(key(s.move.command), physical.command);
      assert.deepEqual(s.before, physical.before);
      assert.deepEqual(s.move.expected, physical.expected);
      assert.deepEqual(s.balance, physical.forecast);
      if (schedule.length > 1) {
        const ref = receipts[(s.move.call ? 'call:' : '') + s.move.stage];
        assert.ok(ref && r.evidence.includes(ref));
        assert.equal(ref, physical.receipt);
        assert.ok(
          rows
            .slice(0, i)
            .some(
              (x) =>
                x.stage === s.move.stage &&
                tickets.executedTickets[x.order - 1].outcome.observation_ref === ref,
            ),
        );
      }
    }
    if (schedule.length < 2) continue;
    for (const id of ['C04', 'C18', 'receipts', 'short']) {
      const cut =
        id === 'receipts'
          ? run(q, t.limit - i, {})
          : id === 'short'
            ? run(q, stock.reserve.suffix[0].commands - 1)
            : run(q.filter((p) => p.id !== id));
      assert.equal(cut.schedule.length, 1);
      assert.equal(key(cut.schedule[0].move.command), r.command);
      if (id === 'short') assert.equal(cut.stock.reserve.gap.name, 'submit');
      cuts[id] += schedule.length - 1;
    }
  }
}
for (const n of Object.values(cuts)) assert.equal(n, 80);
for (const p of a.phases) {
  const row = a.rows[p.order - 1],
    deposit = p.phase === 'selection' ? a.rows[p.order] : row;
  assert.equal(row.at, p.at);
  assert.equal(p.source, row.source);
  assert.equal(p.source, deposit.source);
  assert.deepEqual(p.rules, ['C04', 'C18']);
  assert.ok(p.proof.every((ref) => row.evidence.includes(ref)));
  assert.deepEqual(JSON.parse(p.question), {
    source: deposit.token,
    slot: deposit.slot,
    expected: deposit.forecast.expected,
  });
  assert.equal(p.matched, true);
}
const deposits = a.rows.filter((r) => r.forecast);
assert.equal(deposits.length, 58);
assert.equal(a.phases.filter((p) => p.phase === 'intervention').length, deposits.length);
assert.equal(a.C18.executed, deposits.length);
assert.equal(a.C04.executed, deposits.length);
// Perturb the public role descriptions without changing the engine or using game state.
const transfersForSlots = [];
for (const [j, targets, submit] of [
  [0, [6, 7, 8], 'ACTION1'],
  [1, [5, 0, 3, 9], 'ACTION4'],
]) {
  const source = 'other-' + j,
    values = targets.slice().reverse(),
    available = targets.map(() => true),
    contents = targets.map(() => null);
  const inventory = targets.map((v, i) =>
    j ? [9, 10 + 6 * i, 11, 13 + 6 * i] : [5 + 6 * i, 8, 8 + 6 * i, 9],
  );
  const slots = targets.map((v, i) =>
    j ? [34, 14 + 6 * i, 37, 16 + 6 * i] : [15 + 7 * i, 28, 16 + 7 * i, 31],
  );
  const receipts = { select_matching_token: 'observed-select', place_selected_token: 'observed-placement' };
  const run = (vs = values, boxes = inventory) =>
    planAllocations(
      source,
      { layout: { inventory: boxes, slots, hues: vs, targets }, receipts },
      [vs.map(() => true), contents, null],
      { action_ref: submit, data: {} },
      tokenQuestions(
        source,
        targets,
        vs,
        vs.map(() => true),
        contents,
      ),
      20,
    );
  const { schedule } = run();
  assert.equal(schedule.length, targets.length * 2);
  assert.deepEqual(schedule.at(-1).move.expected, [available.map(() => false), targets, null]);
  assert.equal(schedule[0].move.choiceFacts.submit, submit);
  assert.deepEqual(schedule[0].move.source, inventory.at(-1));
  assert.equal(run([...values, targets[0]], [...inventory, [52, 52, 53, 53]]).schedule.length, 0);
  const changed = values.slice();
  changed[0] = 100;
  const short = run(changed);
  assert.equal(short.schedule.length, 1);
  assert.equal(short.stock.reserve.gap.name, 'slot/' + (targets.length - 1));
  transfersForSlots.push(schedule.map((t) => key(t.move.command)));
}
assert.notEqual(transfersForSlots[0][0], transfersForSlots[1][0]);
const sameCost = [];
for (const t of b.rows) {
  const { ranking: r, source, reserve, forecast } = t;
  const step = r.best[0],
    current = step.expected_context;
  const plan = { steps: r.best, cost: r.best.length, survivors: r.final };
  const rank = (proof) =>
    rankQueueReserves(source, current, reserve.final.commands + plan.cost, [plan], proof);
  assert.deepEqual(rank(forecast).best.reserve, reserve);
  assert.equal(key(step.action), b.commands[t.order - 1]);
  assert.deepEqual(step.projected_context, t.projection);
  assert.equal(r.candidates, r.alternatives.length);
  assert.equal(new Set(r.alternatives.map((q) => q[0])).size, r.types);
  const lowest = r.alternatives.filter((q) => q[1] === plan.cost);
  assert.equal(r.sameCost, lowest.length);
  assert.equal(r.options, new Set(lowest.map((q) => q[0])).size);
  const best = lowest.filter((q) => q[2] === plan.survivors);
  assert.equal(r.ties, best.length);
  assert.equal(r.selected, 1);
  assert.deepEqual([...new Set(best.map((q) => q[0]))], [JSON.stringify(step.action)]);
  assert.equal(reserve.final.queue, plan.survivors);
  if (forecast) {
    assert.equal(rank(undefined), undefined);
    assert.equal(rank({ ...forecast, source: 'elsewhere' }), undefined);
    assert.equal(step.kind, 'assign');
    assert.deepEqual(forecast.before, [current.quota, current.queue.length]);
    assert.deepEqual(forecast.expected, [current.quota - 1, current.queue.length + 1]);
    if (r.options > 1)
      sameCost.push({
        level: t.level,
        order: t.order,
        options: r.options,
        selected: r.selected,
        replaced: r.replaced,
      });
  } else assert.equal(step.kind, 'engage');
}
assert.equal(sameCost.length, 15);
const transfers = b.rows.filter((r) => r.forecast);
const results = {
  SB26: {
    levels: groups,
    actions: a.actions,
    decisions: a.rows.filter((r) => !r.index).length,
    series: a.series.length,
    cuts,
    selection: a.phases.filter((p) => p.phase === 'selection').length,
    placements: deposits.length,
    duplicates: deposits.filter((p) => p.reserved.needed > 1).length,
  },
  RECR: {
    actions: b.actions,
    decisionsRanked: b.rows.length,
    candidates: b.rows.reduce((n, x) => n + x.ranking.candidates, 0),
    assignments: transfers.length,
    visibleQuota: transfers.filter((r) => r.projection.quota !== null).length,
    sameCost,
    orderOnlyDifferences: sameCost.filter((s) => s.replaced).length,
  },
};
if (process.argv.includes('--write')) save('mesures', results);
else assert.deepEqual(results, read('mesures'));
console.log(JSON.stringify(results));
