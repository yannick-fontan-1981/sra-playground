import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { assessMaintenance } from '../../../../src/sic/inner-voice-maintenance.ts';
const folder = process.argv[2];
const read = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const file = (name) => new URL(name, import.meta.url);
const r = read(join(folder, 'transport.jsonl')),
  base = read(file('../rs05k/report.json')).games.find((g) => g.code === r.code);
assert.equal(r.code, 'CGWL');
assert.equal(r.trace, base.trace);
assert.deepEqual(
  r.levelStats.map((l) => l.actions),
  base.perLevel,
);
assert.equal(r.reason, 'target_levels_completed');
const { rows, issued, consumed } = r.transport;
assert.equal(issued, r.authority);
assert.equal(issued, r.actions);
assert.equal(consumed, issued);
const epoch = (s) => Number(s.match(/:epoch:(\d+):/)[1]);
const matches = (view) => rows.filter((v) => view(v) === v.actual).length;
const events = [];
const set = new Set();
for (const v of rows) {
  const t = v.ticket;
  assert.equal(t.ref, v.at);
  assert.ok(t.pre && t.digest && t.command === v.command);
  assert.equal('ACTION' + r.effects[t.issued - 1][0], t.command);
  assert.ok(!set.has(t.issued));
  set.add(t.issued);
  const { dependency, takeover, alternatives, possible, decision } = v.forecast;
  const level = epoch(v.at);
  if (v.nextPickup) assert.equal(epoch(v.nextPickup), level);
  const model = alternatives.find((a) => a.id === 'deposit');
  // Same position and same known hazards, with no proof graph.
  v.informed =
    model.enables && !alternatives.some((a) => a.id !== 'deposit' && a.compatible) ? 'release' : 'keep';
  assert.equal(v.noRelation, 'unresolved');
  assert.equal(v.noJudgment, 'unresolved');
  assert.equal(assessMaintenance({ ...v.forecast, observed: true }).decision, decision);
  events.push({
    step: t.issued,
    level,
    kind: v.kind,
    ref: v.at,
    digest: t.digest,
    command: t.command,
    dependency,
    takeover,
    possible,
    arrival: v.direct,
    informed: v.informed,
    decision,
    actual: v.actual,
    receipt: v.ret,
    credit: v.credit,
    nextPickup: v.nextPickup,
  });
}
const releases = rows.filter((v) => v.actual === 'release');
const supported = releases.filter((v) => v.result?.result === 'confirmed');
const summary = {
  trace: r.trace,
  levels: r.levels,
  actions: r.actions,
  issued,
  consumed,
  carried: rows.length,
  arrivalMatches: matches((v) => v.direct),
  informedMatches: matches((v) => v.informed),
  judgmentMatches: matches((v) => v.forecast.decision),
  disagreements: rows.filter((v) => v.forecast.decision !== v.actual).map((v) => v.ticket.issued),
  releases: releases.length,
  confirmed: supported.length,
  nextPickup: supported.filter((v) => v.nextPickup).length,
  contradicted: releases.filter((v) => v.result?.result === 'contradicted').length,
  terminal: releases.filter((v) => v.credit).length,
};
assert.equal(summary.confirmed + summary.contradicted + summary.terminal, summary.releases);
console.log(summary);
const save = (name, value) => writeFileSync(file(name), JSON.stringify(value, null, 2) + '\n');
save('transfer.json', { summary, events });
const labs = read(join(folder, 'variations.json'));
assert.deepEqual(
  labs.map((c) => c.status),
  ['credit', 'credit', 'abstain', 'stopped', 'stopped'],
);
const frontier = read(file('frontier.json'));
const contact = read(join(folder, 'contact.json'));
assert.ok(contact.success && contact.cases[0].return.result === 'confirmed');
for (const v of labs.slice(0, 2)) {
  assert.equal(v.review.result, 'confirmed');
  assert.equal(v.actions, v.checks.length);
  assert.ok(v.checks.every((c) => c[3]));
  assert.ok(v.sources.length >= 4);
}
for (const v of labs.slice(3)) {
  assert.equal(v.start, frontier.hash);
  assert.equal(v.actions, v.checks.length);
  assert.ok(!v.checks.at(-1)[3]);
  assert.ok(v.checks.slice(0, -1).every((c) => c[3]));
  const control = contact.returns.filter(
    (e) => Number(e.before.split(':revision:')[1].split(':')[0]) < 215 + v.actions,
  );
  assert.ok(control.length > 0);
  for (const event of control) {
    const i = Number(event.before.split(':revision:')[1].split(':')[0]) - 215;
    const [before, command, after] = v.checks[i];
    assert.ok(event.before.endsWith(before));
    assert.equal(event.action, 'ACTION' + command);
    if (i === v.actions - 1) assert.ok(!event.after.endsWith(after));
    else assert.ok(event.after.endsWith(after));
  }
}
assert.equal(labs.at(-1).review.result, 'contradicted');
assert.ok(labs.at(-1).review.reopen);
save('variations.json', labs);
