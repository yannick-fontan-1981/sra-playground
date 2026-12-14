import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { orbitValues } from '../../../../src/logos-engine/v6-orbit-constraints.ts';
const observations = [],
  actions = [];
globalThis.traceAction = (mirror, n, x, y, entry, prior, after) => {
  const proposal = entry.snapshot.proposal;
  actions.push({
    mirror,
    n,
    x,
    y,
    kind: proposal?.kind,
    source: entry.snapshot.lastDecision?.family,
    pixels: after.frame.flat().filter((v, i) => v !== prior[i]).length,
  });
};
globalThis.auditRole = (before, after, rows, p, i, state, success) => {
  const { positions, size, targetValues } = p.board,
    { control, values, prediction } = p.route[i];
  const actual = orbitValues(rows, positions, size);
  const scene =
    i === 0 && Object.keys(p.local.models).length === 0
      ? { positions, size, targetValues, values }
      : undefined;
  const models = Object.values(state?.models ?? {});
  const matching = models.find((m) => m.key[0] === control[0] && m.key[1] === control[1]);
  const matches = (x) => targetValues.filter(([idx, v]) => x[idx] === v).length;
  observations.push({
    level: before.level_epoch,
    scene,
    step: before.revision,
    point: control,
    targets: targetValues.length,
    plan: p.route.length,
    at: i,
    open: !!success,
    models: matching?.permutations.length ?? null,
    sizes: models.map((m) => m.permutations.length),
    changed: actual.filter((v, j) => v !== values[j]).length,
    match: prediction ? JSON.stringify(actual) === JSON.stringify(prediction) : null,
    old: matches(values),
    next: matches(actual),
    hash: before.frame_hash,
    after: after.frame_hash,
  });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/slot-permutation.ts')) {
      const src = String(r.source),
        token = 'if (result.resolutionCompletion || !actual.length) return result;';
      assert.equal(src.split(token).length, 2);
      r.source = src.replace(
        token,
        'globalThis.auditRole(before,after,second,proposal,index,state,success);\n      ' + token,
      );
    }
    if (url.endsWith('/rs06g/transfer.mjs')) {
      const src = String(r.source);
      r.source = src
        .replace(
          'const before = b.levelsCompleted;',
          'const prior=b.frame.flat();const before = b.levelsCompleted;',
        )
        .replace('n++;', 'n++;globalThis.traceAction(mirror,n,x,y,entry,prior,b);');
    }
    return r;
  },
});
const out = process.argv[2];
await import('../rs06g/transfer.mjs');
if (out) writeFileSync(out + '.actions.json', JSON.stringify(actions, null, 2) + '\n', { flag: 'wx' });
if (out) writeFileSync(out + '.steps.json', JSON.stringify(observations, null, 2) + '\n', { flag: 'wx' });
