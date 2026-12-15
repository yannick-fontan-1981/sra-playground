// Reuse the billed SS10 trajectory. Recreate each offered prefix from the
// public frame and acquired roles and check it against the executed tickets.
import assert from 'node:assert/strict';
import { x } from '../rs09d/lecteur.mjs';
import { run, read, save } from '../rs09h/source.mjs';
const { DecisionPhases } = await import('../../../../src/sic/decision-phases.ts');
const { relationImpact } = await import('../../../../src/sic/relation-impact.ts');
const { observedCommandKey: key } = await import('../../../../src/sic/observed-command-frontier.ts');
const r = run(process.argv[2]);
const frame = read('entree'),
  h = read('parcours');
assert.equal(r.summary.revision, h.summary.revision);
const start = r.tickets.findIndex((t) => t.ref === frame.o.observation_ref);
assert.deepEqual(r.tickets.slice(start), h.commands);
const ledger = new DecisionPhases();
const events = new Map(r.executed.map((e) => [e.b.observation_ref, e]));
for (const [i, t] of r.tickets.slice(0, start).entries()) {
  // Prior evidence also comes from readers other than the actor family.
  // Warm only the observation IDs of actually issued native tickets.
  assert.equal(t.ref, r.actions[i].ref);
  const stamp = { observation_ref: t.ref, level_epoch: t.level };
  ledger.release(stamp, { kind: t.family, status: 'proposed', actions: [] }, t.family, t.index, i + 1);
}
globalThis.injectTransfer = frame.transfer;
const family = x.createObservedActorComposition();
delete globalThis.injectTransfer;
let pos = start;
const stops = [];
while (pos < r.actions.length) {
  const begin = pos,
    entry = r.actions[pos];
  const p = await family.propose(events.get(entry.ref).b, entry.rows, {}, frame.remaining - (pos - start));
  assert.ok(p.phasePlan, 'missing plan ' + pos);
  const queue = [];
  for (const [i, command] of p.actions.entries()) {
    const { ref, rows, index } = r.actions[pos];
    const t = r.tickets[pos],
      actual = events.get(ref);
    const { b, a, action } = actual;
    assert.deepEqual([p.kind, i, key(command)], [t.family, index, key(action)]);
    assert.ok(p.phasePlan.proof.every((id) => actual.refs.includes(id)));
    assert.equal(family.before(p, i, { frame_rows: rows }, b).admitted, true);
    ledger.release(b, p, t.family, i, pos + 1);
    const next = r.actions[pos + 1];
    if (next) assert.equal(a.observation_ref, next.ref);
    else assert.equal(a.levels_completed, b.levels_completed + 1);
    // The archive only contains the official credit on the last return.
    const c = next ? family.after(p, i, b, a, rows, next.rows) : { matched: null, seal_prefix: true };
    ledger.returned(b, a, command, i, c);
    if (next) {
      assert.equal(c.matched, true, 'guard ' + pos);
      queue.push([b, a, command, rows, next.rows, p, i]);
    }
    pos++;
    if (c.seal_prefix || !next) break;
  }
  assert.equal(pos - begin, h.progress[stops.length].count);
  stops.push(pos - start);
  for (const args of queue) family.record(...args);
}
const receipts = ledger.report();
console.log(
  receipts.length,
  stops.length,
  receipts.filter((t) => t.phase === 'intervention').map((t) => t.order - start),
);
assert.equal(receipts.length, h.commands.length);
const interventions = receipts.filter((t) => t.phase === 'intervention');
assert.equal(interventions.length, h.receipts.length);
for (const [i, t] of interventions.entries()) {
  const actual = h.receipts[i];
  assert.deepEqual(
    [t.order - start, t.at, t.after, t.question],
    [actual.at, actual.before, actual.after, 'deposit/' + actual.site],
  );
}
const impact = relationImpact([], [], [], receipts);
assert.equal(impact.executed, 5);
assert.equal(impact.compared, 0);
const compact = receipts.map(
  ({ order, phase, question, rules, closed, credit, matched, command, index }) => ({
    at: order - start,
    phase,
    question,
    rules,
    closed,
    credit,
    matched,
    command,
    index,
  }),
);
save('../rs09j/relecture', {
  revision: r.summary.revision,
  starts: stops.length,
  stops,
  steps: compact,
  interventions,
});
