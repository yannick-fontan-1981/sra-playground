import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const read = (p) => readFileSync(join(process.argv[2], '08G', p), 'utf8');
const failures = (tap) =>
  [...tap.matchAll(/^not ok \d+ - (.+)$/gm)].map((x) => x[1].replaceAll('\\\\', '/')).sort();
const tests = read('tests.tap'),
  old = read('old.tap');
assert.deepEqual(failures(tests), failures(old));
assert.match(tests, /# tests 3613\r?\n# suites 0\r?\n# pass 3600\r?\n# fail 13/);
assert.equal(failures(tests).length, 13);
const rows = read('continuity.txt')
  .split(/\r?\n/)
  .filter((l) => /^│\s*\d+\s*│/.test(l));
assert.equal(rows.length, 182);
assert.equal(new Set(rows.map((r) => r.split('│')[2])).size, 28);
const result = {
  tests: 3613,
  passed: 3600,
  previousModules: '4b16b963324529278f0799161b0e41abddc408b6',
  alsoFailedWithPreviousModules: failures(tests),
  archivedLevels: rows.length,
  archivedGames: 28,
};
const file = new URL('checks.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
assert.deepEqual(JSON.parse(readFileSync(file)), result);
console.log('13 failures reproduced on previous modules, 182 archived levels checked');
