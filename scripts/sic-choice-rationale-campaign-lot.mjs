// Execute one balanced lot, serially, against the frozen baseline and candidate.
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, copyFileSync, createReadStream, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const [manifestPath, label, baselineDirectory, outputDirectory] = process.argv.slice(2);
if (!manifestPath || !label || !baselineDirectory || !outputDirectory) {
  throw new Error('Expected manifest, lot label, baseline checkout and output directory.');
}
const candidateDirectory = process.cwd();
const output = resolve(outputDirectory), baseline = resolve(baselineDirectory);
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const lot = manifest.groups.find(group => group.label === label);
assert.ok(lot, 'lot must belong to the frozen manifest');
assert.ok(!manifest.replayLots || manifest.replayLots.includes(label), 'lot must belong to this explicit replay request');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
async function fileDigest(path) {
  const hash = createHash('sha256'); let bytes = 0;
  for await (const chunk of createReadStream(path)) { hash.update(chunk); bytes += chunk.length; }
  return { sha256: hash.digest('hex'), bytes };
}
const head = cwd => execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim();
assert.equal(head(candidateDirectory), manifest.sourceSha, 'candidate source');
assert.equal(head(baseline), manifest.baselineSha, 'baseline source');
mkdirSync(output, { recursive: true });
const instrumentation = manifest.instrumentationFiles.map(path => {
  const bytes = readFileSync(join(candidateDirectory, path));
  mkdirSync(dirname(join(baseline, path)), { recursive: true });
  copyFileSync(join(candidateDirectory, path), join(baseline, path));
  assert.equal(digest(readFileSync(join(baseline, path))), digest(bytes), 'identical baseline instrumentation');
  return { path, sha256: digest(bytes) };
});
const receipt = { schema: 'sic.choice-rationale-lot.v1', label, games: lot.games,
  candidateSha: manifest.sourceSha, baselineSha: manifest.baselineSha,
  instrumentationSha: manifest.sourceSha, instrumentation,
  runId: process.env.GITHUB_RUN_ID ?? null, attempt: Number(process.env.GITHUB_RUN_ATTEMPT ?? 1),
  startedAt: new Date().toISOString(), sides: {} };
const save = () => writeFileSync(join(output, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
save();
for (const [side, cwd, sourceSha] of [
  ['baseline', baseline, manifest.baselineSha], ['candidate', candidateDirectory, manifest.sourceSha],
]) {
  if (!manifest.phases.includes(side)) continue;
  const log = openSync(join(output, `${side}.log`), 'w');
  const startedAt = new Date().toISOString();
  let result;
  try {
    result = spawnSync(process.execPath, ['scripts/check-sic-choice-rationale.mjs', lot.games.join(','),
      'auto', join(output, `${side}.jsonl`), '1', 'sic'], {
      cwd, stdio: ['ignore', log, log],
      env: { ...process.env, SIC_REPLAY_REFERENCES: join(cwd, manifest.sources.references.path),
        SIC_CHOICE_RATIONALE_INSTRUMENTATION_SHA: manifest.sourceSha },
    });
  } finally {
    closeSync(log);
  }
  const files = {};
  for (const suffix of ['.jsonl', '.jsonl.levels', '.jsonl.audit.jsonl', '.jsonl.audit-events.jsonl', '.log']) {
    const filename = side + suffix, path = join(output, filename);
    if (!existsSync(path)) continue;
    files[filename] = await fileDigest(path);
  }
  receipt.sides[side] = { sourceSha, startedAt, finishedAt: new Date().toISOString(),
    exitCode: result?.status ?? null, signal: result?.signal ?? null,
    ...(result?.error ? { error: String(result.error) } : {}), files };
  save();
}
receipt.finishedAt = new Date().toISOString();
save();
// Coverage and semantic qualification are decided by the aggregate report. A failed
// process remains an explicit infrastructure gap even when partial receipts exist.
if (Object.values(receipt.sides).some(side => side.exitCode !== 0)) process.exitCode = 1;
