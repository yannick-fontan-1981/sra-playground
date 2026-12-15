import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { pair } from '../rs05z/intervention.mjs';
import { judge } from './judge.mjs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const prefixes = JSON.parse(readFileSync(new URL('starts.json', import.meta.url)));
const games = JSON.parse(readFileSync(new URL('inputs.json', import.meta.url)));
const [out, ...filter] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
for (const { code, principle, known, pairs } of games) {
  if (filter.length && !filter.includes(code)) continue;
  const prepare = judge();
  for (const [i, actions] of pairs.entries()) {
    const level = i + 1,
      file = join(out, code + '-' + level + '.json'),
      fresh = !existsSync(file);
    const { score, ...facts } = fresh
      ? await pair(code, level, actions, prefixes[code])
      : JSON.parse(readFileSync(file));
    const row = { code, principle, known, level, actions, ...facts };
    if (!fresh) assert.deepEqual(row.actions, actions);
    if (!row.reason) {
      const decision = prepare(row);
      if (!fresh) assert.deepEqual(row.before, decision.before);
      row.before = decision.before;
      if (fresh) Object.assign(row, await score());
      const result = decision.receive(row);
      if (!fresh) assert.deepEqual(row.result, result);
      row.result = result;
    }
    if (fresh) writeFileSync(file, JSON.stringify(row), { flag: 'wx' });
  }
  console.log(code, pairs.length);
}
