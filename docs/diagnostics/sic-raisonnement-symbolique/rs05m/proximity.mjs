import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const dir = process.argv[2],
  read = (f) => JSON.parse(readFileSync(f));
const r = dir ? read(dir + '/idle.jsonl') : read(new URL('proximity.json', import.meta.url)).receipt;
const base = read(new URL('../rs05k/report.json', import.meta.url)).games.find((g) => g.code === 'CGWL');
assert.equal(r.code, base.code);
assert.equal(r.trace, base.trace);
assert.equal(r.actions, 167);
assert.equal(r.authority, r.actions);
const { issued, consumed, rows } = r.transport;
assert.equal(issued, r.actions);
assert.equal(consumed, issued);
assert.equal(rows.length, 100);
const changes = [];
for (const t of rows) {
  assert.ok(t.ticket.pre && t.ticket.digest && t.ticket.ref === t.at && t.command === t.ticket.command);
  if (t.proposed !== t.forecast.decision)
    changes.push({
      at: t.ticket.issued,
      actual: t.actual,
      proposed: t.proposed,
      terminal: t.sight.terminal,
      credit: t.credit,
      returned: t.ret,
      distances: t.sight.pairs.map((p) => p.range),
      radius: t.sight.radius,
    });
}
const agree = (f) => rows.filter((t) => f(t) === t.actual).length;
const summary = {
  arrival: agree((t) => t.direct),
  prior: agree((t) => t.forecast.decision),
  proximity: agree((t) => t.proposed),
  disagreements: rows.filter((t) => t.proposed !== t.actual).map((t) => t.ticket.issued),
};
assert.equal(summary.prior, 94);
assert.equal(summary.proximity, 92);
// Retrospective only. Use a proposed terminal configuration, never the
// observed credit. Do not fit a distance cut on the held-out predictions.
summary.terminalOnly = agree((t) => (t.sight.terminal ? t.proposed : t.forecast.decision));
assert.equal(summary.terminalOnly, 96);
const { code, trace, authority, actions, transport } = r;
console.log(JSON.stringify({ summary, changes, receipt: { code, trace, authority, actions, transport } }));
