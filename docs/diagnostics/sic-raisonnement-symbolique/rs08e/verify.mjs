import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const file = (p) => new URL(p, import.meta.url);
const root = process.argv[2];
const reference = read(file('../rs08d/resultat.json')).games.find((g) => g.code === 'SS14');
const failed = read(join(root, '08D/SS14-active.json.error'));
const pilot = read(join(root, 'M/complete-complet/SS14-observe.json'));
const r = read(join(root, '08E/SS14-active.json'));
const { events } = r.audit;
assert.equal(r.code, 'SS14');
assert.equal(r.mode, 'active');
assert.equal(r.workers, 1);
assert.equal(r.cap, reference.cap);
assert.equal(r.reason, 'level_action_budget');
assert.equal(r.credit, 1);
assert.equal(r.levels[0].trace, reference.levels[0].trace);
assert.equal(r.trace, pilot.trace);
assert.equal(pilot.revision, reference.pilot);
assert.deepEqual(
  r.levels.map((l) => [l.actions, l.undo, l.reset, +l.won]),
  reference.reference.levels,
);
assert.equal(events.length, 428);
assert.equal(failed.audit.events.length, 244);
const view = (e) => [e.ref, e.level, e.action, e.family, e.strategy];
assert.deepEqual(events.slice(0, 244).map(view), failed.audit.events.map(view));
assert.deepEqual(events.map(view), pilot.experiment.decisions.map(view));
assert.ok(events.every((e) => e.digest && e.ref));
const result = {
  revision: r.revision,
  code: r.code,
  mode: r.mode,
  workers: r.workers,
  cap: r.cap,
  levels: r.levels,
  reason: r.reason,
  commands: events.length,
  credit: r.credit,
  around: events.slice(243, 247),
  samePriorPrefix: true,
  samePilotDecisions: true,
  samePilotTrace: true,
  samePilotTickets: pilot.tickets === r.tickets,
  trace: r.trace,
  tickets: r.tickets,
};
if (process.argv.includes('--write'))
  writeFileSync(file('resultat.json'), JSON.stringify(result, null, 2) + '\n');
assert.deepEqual(read(file('resultat.json')), result);
console.log(
  r.revision,
  r.credit,
  r.levels.map((l) => l.actions),
  r.reason,
  result.samePilotTickets,
);
