import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { read, run, save } from './source.mjs';
import { frameFrom } from '../rs09f/recueillir.mjs';

export function check(a) {
  const { prior, summary, commands, proof, progress, receipts, returns } = a;
  const { base, variants, withheld, relaxations, control } = read('variantes');
  assert.deepEqual(
    summary.levels.slice(0, 7).map(({ elapsedMs, ...t }) => t),
    prior,
  );
  assert.equal(
    prior.reduce((n, t) => n + t.actions + t.undo + t.reset, 0),
    410,
  );
  assert.deepEqual([summary.credit, summary.levels.at(-1).actions, commands.length], [8, 153, 153]);
  assert.deepEqual(proof.reason.rules, ['C04', 'C21', 'C28']);
  assert.deepEqual(proof.ticket.questions, proof.reason.rules);
  assert.ok(variants.every((x) => x.cost === base.cost) && base.cost === commands.length);
  assert.equal(withheld.length, 14);
  assert.equal(control.status, 'truncated');
  assert.ok(relaxations.every((e) => e.without.alternatives === 0 && !e.without.truncated));
  assert.deepEqual(
    receipts.map((r) => r.site),
    base.deposits,
  );
  assert.deepEqual(
    receipts.map((r) => r.at),
    base.effects,
  );
  assert.deepEqual(
    progress.map((e) => e.ref),
    commands.filter((c) => c.index === 0).map((c) => c.ref),
  );
  assert.ok(progress.every((p) => p.count > 0 && p.count <= 16));
  assert.equal(returns, commands.length);
  const compact = commands.filter((t) => t.action.id !== 6);
  assert.deepEqual(
    compact.map((c) => 'ACTION' + c.action.id),
    base.actions.map((t) => t[1]),
  );
  let selected = 0;
  let i = 0;
  for (const c of commands) {
    if (c.action.id === 6) selected = 1 - selected;
    else assert.equal(base.actions[i++][0], selected);
  }
  for (const r of receipts) {
    assert.equal(commands[r.at - 1].ref, r.before);
    assert.equal(commands[r.at].ref, r.after);
    assert.ok(progress.find((p) => p.ref === r.after)?.seen.includes(r.after));
  }
  console.log(
    summary.revision,
    summary.credit,
    commands.length,
    progress.length,
    receipts.map((t) => t.at),
    summary.levels.at(-1).elapsedMs,
  );
}

if (process.argv[2]) {
  const baseline = run(process.argv[2]),
    current = run(process.argv[3]);
  const frame = read('entree');
  assert.deepEqual(frameFrom(baseline), frame);
  assert.deepEqual(frameFrom(current), frame);
  const start = baseline.tickets.findIndex((c) => c.ref === frame.o.observation_ref);
  assert.equal(start, 409);
  assert.deepEqual(baseline.tickets.slice(0, start), current.tickets.slice(0, start));
  const commands = current.tickets.slice(start);
  const prior = baseline.summary.levels.slice(0, 7).map(({ elapsedMs, ...t }) => t);
  assert.equal(current.records.filter((t) => t.kind === 'mismatch').length, 0);
  const log = current.records.filter((t) => t.kind === 'reason' && t.reason.construction);
  const first = log[0];
  const { proof } = first.reason.construction;
  const premises = [
    ...new Set([
      ...Object.values(proof),
      frame.transfer.verifiedRoster.observation,
      ...Object.values(frame.transfer.roles).flatMap((role) => role.controls.map((d) => d.evidence)),
    ]),
  ];
  assert.ok(premises.every((ref) => current.actions[start].refs.includes(ref)));
  const progress = log.map((t) => {
    const index = current.actions.findIndex((a) => a.ref === t.ref);
    const seen = t.reason.construction.receipts.map((r) => r.after);
    assert.ok(seen.every((r) => current.actions[index].refs.includes(r)));
    let count = 1;
    while (current.tickets[index + count]?.index === count) count++;
    return { ref: t.ref, seen, count, offered: t.linked.steps.length };
  });
  const receipts = log.at(-1).reason.construction.receipts.map((r) => {
    const at = commands.findIndex((c) => c.ref === r.before) + 1;
    assert.ok(at > 0);
    const evt = current.executed.find((e) => e.b.observation_ref === r.before);
    assert.equal(evt.a.observation_ref, r.after);
    const t = evt.step.relay;
    assert.equal(t.before.loads.length, r.remaining + 1);
    assert.equal(t.after.loads.length, r.remaining);
    assert.ok(t.after.supports.includes(r.site));
    const {
      phase: [u, v],
      pitch,
    } = frame.shape;
    const x = (r.site % 64) * pitch + u,
      y = (r.site >> 6) * pitch + v;
    const tile = (index) =>
      current.actions[index].rows
        .slice(y, y + pitch)
        .flatMap((row) => row.slice(x, x + pitch))
        .map((i) => frame.o.palette[i]);
    assert.ok(tile(start + at - 1).every((c) => c === frame.transfer.support.medium));
    assert.deepEqual(tile(start + at), frame.transfer.support.pattern);
    return { ...r, at };
  });
  const returns = current.executed.filter((e) => e.b.levels_completed === 7);
  assert.deepEqual(
    returns.map((e) => e.b.observation_ref),
    commands.map((t) => t.ref),
  );
  const data = {
    prior,
    summary: current.summary,
    commands,
    returns: returns.length,
    prefix: createHash('sha256')
      .update(JSON.stringify(current.tickets.slice(0, start)))
      .digest('hex'),
    proof: { ticket: commands[0], premises, reason: first.reason },
    progress,
    receipts,
  };
  check(data);
  save('parcours', data);
} else check(read('parcours'));
