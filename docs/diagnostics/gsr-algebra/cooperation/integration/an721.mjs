import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { store } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
const games = read('AN313.json').games;
const root = process.env.TEACHER_BANK ?? process.env.TEMP;
const data = [];
for (let i = 0; i < 3; i++) {
  const lines = (s) =>
    readFileSync(join(root, 'teacher721-' + i + '.jsonl' + s), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  const steps = lines('.steps');
  for (const r of lines('')) {
    const { code, issued, sic, solver, levels } = r;
    const g = games.find((t) => t.code === code);
    assert.equal(g.split, 'development');
    assert.ok(solver === 'sic' && issued === sic && issued <= 48);
    const rows = steps.filter((t) => t.code === code);
    assert.equal(rows.length, issued);
    assert.equal(
      rows.some((t) => t.won),
      levels[0].won,
    );
    data.push({
      code,
      fold: g.fold,
      won: levels[0].won,
      steps: rows.map(({ code, index, ...t }, j) => {
        assert.equal(j, index);
        return t;
      }),
    });
  }
}
assert.equal(new Set(data.map((g) => g.code)).size, 31);
const byFamily = {};
for (const g of data)
  for (const t of g.steps) {
    const row = (byFamily[t.family] ??= { calls: 0, terminal: 0, silent: 0 });
    row.calls++;
    if (t.won) row.terminal++;
    if (t.effect === 'still') row.silent++;
  }
const summary = {
  digest: store('AN721', data),
  games: data.length,
  passed: data.filter((g) => g.won).length,
  actions: data.flatMap((t) => t.steps).length,
  byFamily,
};
publish('AN721.json', summary);
console.log(summary.games, summary.actions, summary.passed);
