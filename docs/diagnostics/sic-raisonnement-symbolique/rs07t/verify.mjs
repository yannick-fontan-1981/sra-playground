import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [root, file] = process.argv.slice(2);
const sha = JSON.parse(readFileSync(new URL('../rs06m/resultats.json', import.meta.url))).sha;
const refs = readdirSync(root)
  .filter((d) => d.startsWith('rs05b-'))
  .flatMap((d) => {
    assert.equal(readFileSync(join(root, d, 'source.sha'), 'utf8').trim(), sha);
    return readFileSync(join(root, d, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse)
      .filter((x) => x.code === 'EVAS');
  });
assert.equal(refs.length, 1);
const [ref] = refs,
  actual = JSON.parse(readFileSync(file));
for (const key of ['code', 'levels', 'actions', 'authority', 'reason', 'effects', 'trace', 'recoveries'])
  assert.deepEqual(actual[key], ref[key], key);
assert.equal(actual.levels, 6);
assert.equal(actual.actions, 86);
assert.equal(actual.actions, actual.authority);
const levels = actual.levelStats.map((l, i) => {
  assert.equal(l.prefixHash, ref.levelStats[i].prefixHash);
  assert.ok(l.won && l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs);
  return { level: l.level, actions: l.actions, prefix: l.prefixHash };
});
console.log(
  JSON.stringify(
    { reference: sha, code: actual.code, actions: actual.actions, trace: actual.trace, levels },
    null,
    2,
  ),
);
