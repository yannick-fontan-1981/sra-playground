import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { pair } from './intervention.mjs';
import { judge } from './judge.mjs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const [out, ...limit] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const games = JSON.parse(readFileSync(new URL('inputs.json', import.meta.url)));
for (const { code, pairs, known, principle } of games) {
  if (limit.length && !limit.includes(code)) continue;
  const prepare = judge();
  const results = [];
  for (const [index, actions] of pairs.entries()) {
    const level = index + 1;
    const file = join(out, code + '-' + level + '.json');
    const fresh = !existsSync(file);
    const raw = fresh ? await pair(code, level, actions) : JSON.parse(readFileSync(file));
    const { score, ...receipt } = raw;
    const row = { code, known, principle, level, actions, ...receipt };
    if (!fresh) assert.deepEqual(receipt.actions, actions);
    if (!row.reason) {
      const trial = prepare(...row.sizes, actions);
      if (!fresh) assert.deepEqual(row.before, trial.before);
      row.before = trial.before;
      if (fresh) Object.assign(row, await score());
      const observations = row.after.map((t, i) => ({
        before: [code, level, 'start', row.initial.hash].join('/'),
        after: [code, level, i, t.hash].join('/'),
      }));
      const result = trial.receive(
        row.retained.map((counts) => counts.every((v, i) => v === row.sizes[i])),
        observations,
      );
      if (!fresh) assert.deepEqual(row.result, result);
      row.result = result;
    }
    if (fresh) writeFileSync(file, JSON.stringify(row), { flag: 'wx' });
    results.push(row);
  }
  console.error(code, results.length, results.filter((t) => !t.reason).length);
}
