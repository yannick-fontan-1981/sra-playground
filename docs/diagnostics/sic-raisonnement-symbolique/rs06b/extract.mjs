import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const read = (path) => readFileSync(path, 'utf8').trim();
const ledger = JSON.parse(read(new URL('../rs06a/results.json', import.meta.url)));
const source = JSON.parse(read(new URL('../rs05p/catalogue.json', import.meta.url)));
const selected = ledger.summary.all.direct.won;
const entries = [];
const dir = process.argv[2];
for (const g of readdirSync(dir).filter((f) => f.startsWith('rs05b-'))) {
  assert.equal(read(join(dir, g, 'source.sha')), source.after.head_sha);
  for (const row of read(join(dir, g, 'strict.jsonl')).split(/\r?\n/)) {
    const { code, levelStats, recoveries, effects, trace } = JSON.parse(row);
    const levels = selected
      .filter((name) => name.startsWith(code + '-'))
      .map((name) => Number(name.split('-')[1]));
    if (!levels.length) continue;
    assert.equal(trace, source.rows.find((t) => t.code === code).prefix);
    assert.deepEqual(recoveries, { reset: 0, undo: 0 });
    let i = 0;
    entries.push({
      code,
      levels,
      plans: levelStats.map(({ level, actions, prefixHash }) => {
        const orders = effects.slice(i, i + actions).map(([id, data]) => (data ? { id, data } : { id }));
        i += actions;
        const proof = ledger.raw.find((r) => r.code === code && r.level === level);
        if (levels.includes(level))
          assert.deepEqual(
            orders
              .slice(0, 2)
              .map((v) => JSON.stringify(v))
              .sort(),
            proof.actions.map((v) => JSON.stringify(v)).sort(),
          );
        return { level, prefixHash, orders };
      }),
    });
    assert.equal(i, effects.length);
  }
}
assert.equal(entries.flatMap((r) => r.levels).length, selected.length);
console.log(JSON.stringify(entries, null, 2));
