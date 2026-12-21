// Re-run changed games and all games issuing a matched translation test.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const replay = promisify(execFile);
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
const [folder, dest] = process.argv.slice(2),
  lab = import.meta.dirname;
const phase = process.env.GSA_REPLAY_PHASE ?? 'AN204';
assert(['AN204', 'AN216', 'AN216b'].includes(phase));
const read = (suffix) => JSON.parse(readFileSync(join(lab, phase + suffix + '.json')));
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
  ...Object.entries(pairs.roles?.games ?? {})
    .filter(([id, g]) => id.startsWith('active/') && (g.occupied || g.indicators || g.interventions))
    .map(([id]) => id.split('/')[1]),
  ...pairs.pairs.map((p) => p.k.split('/')[0]),
  ...Object.entries(pairs.semantic.games)
    .filter(([k, v]) => k.startsWith('active/') && v.progress > 0)
    .map(([k]) => k.split('/')[1]),
]);
const runs = [];
const queue = [...selected];
async function inspect(code) {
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
      return;
    }
  }
  const { stdout: result } = await replay(
    process.execPath,
    [join(lab, 'an-replay.mjs'), folder, code, phase, ...arms],
    {
      windowsHide: true,
      encoding: 'utf8',
    },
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
// Distinct games run in independent processes. Each game keeps one worker
// and all its levels and arms are replayed in order.
const width = ['AN216', 'AN216b'].includes(phase) ? 3 : 1;
await Promise.all(
  Array.from({ length: width }, async () => {
    while (queue.length) await inspect(queue.shift());
  }),
);
const order = new Map([...selected].map((v, i) => [v, i]));
runs.sort((a, b) => order.get(a.code) - order.get(b.code));
const totals = { partner: 0, control: 0, both: 0, neither: 0 };
for (const x of runs)
  if (x.arm === 'active') for (const key of Object.keys(totals)) totals[key] += x.score[key];
writeFileSync(
  join(dest, phase + '-replay.json'),
  JSON.stringify({ source: report.source, sample, changed, totals, runs }, null, 2) + '\n',
);
console.log(totals);
