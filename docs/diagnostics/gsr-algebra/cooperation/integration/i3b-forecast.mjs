// Equal coverage comparison. Fallback to the last effect of this gesture on abstention.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const lab = import.meta.dirname;
const read = (k) => JSON.parse(readFileSync(join(lab, 'I3B-' + k + '.json')));
const pilot = new Set(read('pilot').reports.map((r) => r.code));
const active = read('native');
const data = read('stream');
assert.equal(active.summary.source, data.sha);
assert.equal(pilot.size, 40);
const rows = [
  [
    'game',
    'pilot',
    'commands',
    'forecasts',
    'conflicts',
    'decided',
    'routed_hits_decided',
    'control_hits_decided',
    'control_hits',
    'routed_with_fallback_hits',
    'net',
    'no_native_prior',
  ],
];
const summary = {};
for (const g of data.reports) {
  const native = active.games.find((x) => x.code === g.code);
  assert.equal(native.active.actions, g.actions);
  const base = g.control;
  assert.equal(base.attempts - g.all.attempts, g.conflicts - g.accepted);
  const matching = base.hits - (g.all.hits - g.correct + g.controlCorrect);
  assert(matching >= 0 && matching <= g.conflicts - g.accepted);
  const hits = g.all.hits + matching,
    net = hits - base.hits;
  rows.push([
    g.code,
    Number(pilot.has(g.code)),
    g.actions,
    base.attempts,
    g.conflicts,
    g.accepted,
    g.correct,
    g.controlCorrect,
    base.hits,
    hits,
    net,
    g.noNativePrior,
  ]);
  for (const group of ['all', pilot.has(g.code) ? 'pilot' : 'remaining']) {
    const counts = (summary[group] ??= {});
    for (const [k, v] of Object.entries({
      games: 1,
      forecasts: base.attempts,
      control: base.hits,
      hits,
      net,
      conflicts: g.conflicts,
      answered: g.accepted,
      correct: g.correct,
      reference: g.controlCorrect,
      up: Number(net > 0),
      down: Number(net < 0),
    }))
      counts[k] = (counts[k] ?? 0) + v;
  }
}
assert.equal(summary.remaining.games, 97);
assert.equal(new Set(data.reports.map((g) => g.code)).size, 137);
console.log(summary);
const dest = process.argv[2] ?? join(lab, 'I3B-forecast.csv');
writeFileSync(dest, rows.map((row) => row.join(',')).join('\n') + '\n');
