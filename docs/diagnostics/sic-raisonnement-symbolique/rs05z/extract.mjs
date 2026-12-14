import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [dir, lot] = process.argv.slice(2);
const complement = lot === 'complement';
const read = (f) => readFileSync(f, 'utf8').trim();
const catalogue = JSON.parse(read(new URL('../rs05p/catalogue.json', import.meta.url)));
const games = new Map(
  read(new URL('../../sic-causal-111/architecture/jeux.csv', import.meta.url))
    .split(/\r?\n/)
    .map((s) => s.split(';'))
    .slice(1)
    .filter((x) => ['P18', 'P22'].includes(x[2]) !== complement)
    .map(([code, , principle]) => [code, principle]),
);
const out = [];
for (const folder of readdirSync(dir).filter((s) => s.startsWith('rs05b-'))) {
  assert.equal(read(join(dir, folder, 'source.sha')), catalogue.after.head_sha);
  for (const file of read(join(dir, folder, 'strict.jsonl')).split(/\r?\n/)) {
    const { code, levels, effects, trace } = JSON.parse(file);
    if (!games.has(code)) continue;
    assert.equal(trace, catalogue.rows.find((g) => g.code === code).prefix);
    const pairs = Array.from({ length: levels }, () => []);
    let index = 0;
    for (const [id, data, , , , completed] of effects) {
      const action = data ? { id, data } : { id };
      const pair = pairs[index];
      if (pair.length < 2 && !pair.some((a) => JSON.stringify(a) === JSON.stringify(action)))
        pair.push(action);
      index = completed;
    }
    assert.equal(index, levels);
    for (const pair of pairs) pair.sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
    out.push({
      code,
      principle: games.get(code),
      known: complement ? code.startsWith('SS') : ['DC22', 'CWSE', 'ESCT', 'TEQU'].includes(code),
      pairs,
    });
  }
}
assert.equal(new Set(out.map((t) => t.code)).size, games.size);
console.log(
  JSON.stringify(
    out.sort((a, b) => a.code.localeCompare(b.code)),
    null,
    2,
  ),
);
