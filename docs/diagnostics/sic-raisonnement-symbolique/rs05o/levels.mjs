import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8').trim();
const [header, ...old] = read('../rs05m/niveaux.csv').split(/\r?\n/);
const { runs } = JSON.parse(read('receipts.json'));
const rows = [];
for (const code of ['SS10', 'SS11', 'SS12', 'SS13', 'SS14', 'SS15', 'PRSM']) {
  const base = old.filter((s) => s.startsWith(code + ',complete,')).map((s) => s.split(','));
  const r = runs.find((x) => x.code === code && x.label === 'joint');
  if (!r) {
    for (const row of base) {
      row[1] = 'M-reused';
      row[10] = '';
      rows.push(row);
    }
    continue;
  }
  const offset = base.filter((x) => x[9] === '1').reduce((n, x) => n + Number(x[8]), 0);
  assert.equal(r.episode.at, r.executed[offset][0]);
  for (const [i, l] of r.levels.entries()) {
    if (i < r.prior) assert.deepEqual(base[i].slice(-2), [l.trace, l.tickets]);
    rows.push([
      code,
      'O-joint',
      r.revision,
      240,
      l.level,
      l.actions,
      l.undo,
      l.reset,
      l.actions + l.reset + l.undo,
      l.won ? 1 : 0,
      offset + 1,
      l.trace,
      l.tickets,
    ]);
  }
}
const won = rows.filter((x) => Number(x[9]) === 1);
assert.equal(won.length, 28);
assert.equal(
  won.reduce((n, x) => n + Number(x[8]), 0),
  1431,
);
console.log([header, ...rows.map((x) => x.join(','))].join('\n'));
