import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const [r] = JSON.parse(readFileSync(new URL('receipts.json', import.meta.url)));
const script = fileURLToPath(new URL('simulate.mjs', import.meta.url));
for (const expected of r.controls) {
  const sample = JSON.parse(
    process.argv[2]
      ? readFileSync(process.argv[2] + '/final-' + expected.mode + '.json')
      : execFileSync(process.execPath, [script, r.code, expected.mode], {
          env: { ...process.env, RS_REUSE: 'complete' },
        }),
  );
  const { episode, ...summary } = sample;
  if (episode?.refutation) summary.refutation = episode.refutation;
  if (episode) summary.actions = episode.executed.map((t) => t.action);
  assert.deepEqual(summary, expected);
  if (sample.mode === 'complete') {
    assert.deepEqual(episode.stages, r.revisionStages);
    assert.deepEqual(
      episode.plans.map((p) => p.projections),
      r.episode.plans.map((p) => p.projections),
    );
    for (const [i, t] of episode.executed.entries()) {
      const saved = r.episode.executed[i];
      for (const k of ['before', 'after']) assert.equal(saved[k].split(':').at(-1), t[k].split(':').at(-1));
    }
  }
  console.log(sample.mode, sample.steps, sample.credit, sample.stop ?? 'no proposal');
}
