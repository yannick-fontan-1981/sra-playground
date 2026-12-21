import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { readBranch, contrast, revisePair } from '../../../../../src/gsa/motion-inquiry.mjs';
import plans from './AN292-plans.json' with { type: 'json' };
const file = (n) => new URL(n, import.meta.url);
const hash = (p) => createHash('sha256').update(JSON.stringify(p)).digest('hex');
const save = process.argv.includes('--write');
const path = file('AN293-arms.gz');
const data = save
  ? Object.keys(plans).map((code) =>
      JSON.parse(gunzipSync(readFileSync(join(process.argv[3], code + '.trial.gz')))),
    )
  : JSON.parse(gunzipSync(readFileSync(path)));
assert.deepEqual(
  data.map((d) => d.code),
  Object.keys(plans),
);
const verdicts = {},
  counts = {},
  games = [];
for (const { code, plan, arms } of data) {
  assert.deepEqual(plan, plans[code]);
  assert(arms.length >= 2);
  const [control, probe, ...more] = arms.map((arm) => {
    assert.equal(hash(arm[0]), plan.from);
    assert(arm.length <= 3);
    const valid = arm.every((p) => p[2] === plan.level && p[3] === arm[0][3] && p[4] === 'NOT_FINISHED');
    return readBranch(plan, valid ? arm.map((p) => p[0]) : []);
  });
  const verdict = contrast(control, probe);
  verdicts[verdict] = (verdicts[verdict] ?? 0) + 1;
  const readable = [control, probe].every((b) => b.state === 'visible');
  const distinct = arms.every((arm) => arm.length >= 2) && hash(arms[0][1][0]) !== hash(arms[1][1][0]);
  const split = readable && probe.separate && !control.separate;
  const sameDrive = split && control.travel && String(control.da) === String(probe.da);
  for (const [name, v] of Object.entries({
    readable,
    distinct,
    split,
    sameDrive,
    contained: plan.contained,
    expectedSplit: plan.expectedSplit,
    steps: arms.slice(0, 2).flat().length - 2,
    extraSteps: arms.slice(2).flat().length - more.length,
  }))
    counts[name] = (counts[name] ?? 0) + Number(v);
  const ids = split
    ? arms[0][0][5].filter((id) => id >= 1 && id <= 5 && ![plan.drive.id, plan.perturb.id].includes(id))
    : [];
  assert.equal(more.length, ids.length);
  const reverse = (b) => ({ ...b, da: b.db, db: b.da, travel: b.db?.some(Boolean), left: false });
  const additional = split
    ? [probe, ...more].map((branch, i) => ({
        command: i ? { id: ids[i - 1] } : plan.perturb,
        branch,
        direct: contrast(control, branch),
        reverse: plan.contained ? null : contrast(reverse(control), reverse(branch)),
      }))
    : [];
  const revisions = additional
    .flatMap((x) =>
      [false, true]
        .filter((reverse) => !reverse || !plan.contained)
        .map((reverse) => ({ command: x.command, reverse, ...revisePair(control, x.branch, reverse) })),
    )
    .filter((x) => x.unconditional !== 'open');
  games.push({ code, control, probe, verdict, distinct, additional, revisions });
}
const body = JSON.stringify({ counts, verdicts, games }, null, 2) + '\n';
if (save) {
  writeFileSync(path, gzipSync(JSON.stringify(data)));
  writeFileSync(file('AN294.json'), body);
}
assert.equal(readFileSync(file('AN294.json'), 'utf8').replaceAll('\r\n', '\n'), body);
console.log({ counts, verdicts });
