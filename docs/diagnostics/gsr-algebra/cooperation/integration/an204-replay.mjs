// Re-run changed games and all games issuing a matched translation test.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
const [folder, dest] = process.argv.slice(2),
  lab = import.meta.dirname;
const read = (suffix) => JSON.parse(readFileSync(join(lab, 'AN204' + suffix + '.json')));
const report = read(''),
  pairs = read('-pairs');
const sample = Object.entries(pairs.semantic.games)
  .filter(([k, v]) => k.startsWith('active/') && v.translations)
  .sort((a, b) => b[1].translations - a[1].translations || a[0].localeCompare(b[0]))
  .map(([k]) => k.split('/')[1]);
const changed = report.games.filter((x) => x.delta).map((x) => x.code);
const selected = new Set([
  ...changed,
  ...sample,
  ...pairs.pairs.map((p) => p.k.split('/')[0]),
  ...Object.entries(pairs.semantic.games)
    .filter(([k, v]) => k.startsWith('active/') && v.progress > 0)
    .map(([k]) => k.split('/')[1]),
]);
const runs = [];
for (const code of selected) {
  const arms =
    changed.includes(code) || pairs.pairs.some((p) => p.k.split('/')[0] === code)
      ? ['active', 'observe', 'base']
      : ['active'];
  if (process.argv[4]) {
    const checkpoint = JSON.parse(readFileSync(process.argv[4]));
    assert.equal(checkpoint.source, report.source);
    const finished = checkpoint.runs.filter((x) => x.code === code);
    if (finished.length && finished.map((x) => x.arm).join() === arms.join()) {
      runs.push(...finished);
      continue;
    }
  }
  const result = execFileSync(
    process.execPath,
    [join(lab, 'an-replay.mjs'), folder, code, 'AN204', ...arms],
    { encoding: 'utf8' },
  );
  const group = result
    .trim()
    .split(/\r?\n/)
    .filter((x) => x.startsWith('{'))
    .map((x) => JSON.parse(x));
  assert.deepEqual(
    group.map((x) => x.arm),
    arms,
  );
  runs.push(...group);
  console.log(code, group[0].score);
  if (process.argv[4])
    writeFileSync(process.argv[4] + '.partial', JSON.stringify({ source: report.source, runs }));
}
const totals = { partner: 0, control: 0, both: 0, neither: 0 };
for (const x of runs)
  if (x.arm === 'active') for (const key of Object.keys(totals)) totals[key] += x.score[key];
writeFileSync(
  join(dest, 'AN204-replay.json'),
  JSON.stringify({ source: report.source, sample, changed, totals, runs }, null, 2) + '\n',
);
console.log(totals);
