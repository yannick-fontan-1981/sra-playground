// Offline verification. No solver runs, network calls or writes.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { reviseModels } from '../../../../src/sic/inner-voice-experiment-choice.ts';
const file = (name) => new URL(name, import.meta.url);
const read = (name) => JSON.parse(readFileSync(file(name + '.json')));
function run(name, ...args) {
  return JSON.parse(
    execFileSync(process.execPath, [fileURLToPath(file(name + '.mjs')), ...args], {
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
    }),
  );
}
for (const [name, receipt] of Object.entries({
  continuity: 'continuity',
  transfer: 'transfer',
  proximity: 'proximity',
  learn: 'learn',
  read: 'reading',
  ask: 'dialogue',
})) {
  assert.deepEqual(run(name), read(receipt), name);
}
const { runs } = read('continuity');
for (const { episode: e, tickets } of runs) {
  const initial = e.results[0];
  const domain = e.models.map((m) => m.id);
  const evidence = Object.values(e.proof);
  const actual = tickets[258 + initial.test.at].ref;
  assert.equal(actual, initial.after);
  const judge = (after, cut) =>
    reviseModels(
      domain,
      initial.test,
      initial.before,
      after,
      initial.result,
      after === actual && !evidence.includes(cut),
    );
  assert.equal(judge(tickets[0].ref).measured, false);
  for (const cut of evidence) assert.deepEqual(judge(actual, cut).remaining, domain);
  assert.deepEqual(judge(actual, tickets[0].ref).remaining, initial.remaining);
}
const { results, totals } = read('levels');
const { input, status } = read('reading');
assert.equal(totals.previous, 22);
assert.equal(totals.current, 26);
assert.equal(input.length, 7);
for (const r of input) {
  const m = results.find((x) => x.code === r.code && x.mode === 'complete');
  assert.equal(m.trace, r.trace);
  assert.equal(m.tickets, r.tickets);
  assert.equal(
    r.rows.length,
    m.levels.reduce((n, l) => n + l.actions, 0),
  );
  assert.equal(m.credit, r.rows.filter((x) => x.f.credit).length);
  assert.equal(
    m.spent,
    m.levels.filter((x) => x.won).reduce((n, l) => n + l.actions + l.undo + l.reset, 0),
  );
}
assert.equal(status.why.composed, 5);
assert.equal(status.check.composed, 126);
assert.equal(status.observed.composed, 2262);
assert.equal(run('ask', 'SS11', 'Pourquoi au geste 262 ?').status, 'grounded');
assert.equal(run('ask', 'SS10', 'Pourquoi au geste 1 ?').status, 'unknown');
const { summary, rows, timing, after } = read('catalogue');
assert.equal(after.conclusion, 'success');
assert.equal(timing.jobs, 29);
assert.equal(summary.games, 111);
assert.equal(new Set(rows.map((x) => x.code)).size, 111);
assert.equal(
  rows.reduce((n, x) => n + x.levels, 0),
  720,
);
assert.equal(
  rows.reduce((n, x) => n + x.actions, 0),
  19632,
);
for (const row of rows) {
  assert.equal(row.delta, 0);
  assert.equal(row.levels, row.prior);
  assert.ok(row.valid && !row.mismatch.length && !row.changed.length);
  assert.equal(row.cues + row.roles + row.attempts + row.experiments, 0);
}
console.log({ checks: 'ok', totals, summary });
