// Compare supplemental probes to the pinned active player. Never pool them with GitHub's three arms.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import { audit, compareRuns } from './i2-review.mjs';
import { routes, sha } from './i3b-audit.mjs';
import catalog from './catalog.json' with { type: 'json' };
const [code, source, folder, out] = process.argv.slice(2);
const game = catalog.find((g) => g.code === code);
const base = load(source, game, 'active', true, undefined, sha);
audit(base);
const trials = {};
for (const name of ['admit', 'only']) {
  const patch = 'i3b-' + name + '.patch';
  const digest = createHash('sha256')
    .update(readFileSync(join(import.meta.dirname, patch), 'utf8').replaceAll('\r\n', '\n'))
    .digest('hex');
  const run = load(join(folder, name, 'receipts', code + '.active'), game, 'active', true, undefined, sha);
  const check = audit(run),
    votes = routes(run).votes;
  const diff = compareRuns(base, run, check);
  assert(diff.comparable);
  if (diff.changed) assert(votes.some((v) => v.n <= diff.changed));
  trials[name] = {
    patch,
    digest,
    meta: run.meta,
    votes,
    diff,
    levels: run.r.levels,
    actions: run.r.actions,
    reason: run.r.reason,
    trace: run.r.trace,
  };
  console.log(
    name,
    diff.changed,
    votes.map((v) => [v.n, v.issued, v.peer, v.effect]),
    run.r.reason,
  );
}
writeFileSync(out, JSON.stringify({ code, source: sha, reference: base.r.trace, trials }, null, 2) + '\n');
