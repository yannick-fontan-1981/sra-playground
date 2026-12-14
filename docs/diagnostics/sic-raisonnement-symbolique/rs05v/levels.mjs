import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').trim();
const [header, ...base] = read('../rs05o/niveaux.csv').split(/\r?\n/);
const changed = JSON.parse(read('receipts.json'));
const rows = [];
for (const code of new Set(base.map((s) => s.split(',')[0]))) {
  const item = changed.find((r) => r.code === code);
  const prior = base.filter((s) => s.startsWith(code + ',')).map((s) => s.split(','));
  if (!item) {
    rows.push(...prior);
    continue;
  }
  for (const [i, l] of item.levels.entries()) {
    if (i < prior.filter((r) => Number(r[9])).length)
      assert.deepEqual(prior[i].slice(-2), [l.trace, l.tickets]);
    rows.push([
      code,
      'V',
      item.revision,
      item.cap,
      l.level,
      l.actions,
      l.undo,
      l.reset,
      l.actions + l.reset + l.undo,
      Number(l.won),
      item.delta.at,
      l.trace,
      l.tickets,
    ]);
  }
}
const won = rows.filter((r) => Number(r[9]) === 1);
assert.equal(won.length, 30);
assert.equal(
  won.reduce((n, r) => n + Number(r[8]), 0),
  1511,
);
console.log([header, ...rows.map((r) => r.join(','))].join('\n'));
