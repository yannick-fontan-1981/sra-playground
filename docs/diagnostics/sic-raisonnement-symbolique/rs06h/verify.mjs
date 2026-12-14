import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spatialPriority } from '../../../../src/sic/spatial-priority.ts';
const [dir, out] = process.argv.slice(2);
const read = (file) => JSON.parse(readFileSync(join(dir, file), 'utf8'));
const fixture = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const prior = fixture('../rs06g/results.json')[0];
const [pilot, native, mirror] = ['distance', 'integrated', 'mirror'].map((n) => read(n + '.jsonl'));
for (const run of [pilot, native, mirror]) {
  assert.equal(run.code, 'LP85');
  assert.equal(run.levels, 8);
  assert.equal(run.mode, 'sic');
  assert.equal(run.reason, 'target_levels_completed');
  assert.equal(run.parallelWorkers, 1);
  assert.equal(run.authority, run.actions);
  assert.equal(run.actions, 109);
  assert.deepEqual(
    run.levelStats.map((t) => t.budget),
    native.levelStats.map((t) => t.budget),
  );
  assert.deepEqual(
    run.levelStats.map((t) => t.actions),
    [5, 10, 22, 14, 18, 20, 9, 11],
  );
  assert.deepEqual(run.usage, { sic_verify_slot_permutation: 109 });
}
assert.equal(native.trace, pilot.trace);
assert.deepEqual(native.effects, pilot.effects);
assert.deepEqual(read('full.json'), fixture('../rs06g/transfer.json'));
assert.deepEqual(read('integrated.json'), read('distance.json'));
assert.deepEqual(read('integrated.json.actions.json'), read('distance.json.actions.json'));
const variants = ['full', 'reverse', 'integrated'].map((name) => {
  const actions = read(name + '.json.actions.json');
  const rows = read(name + '.json');
  const summaries = rows.map((r) => {
    const local = actions.filter((t) => t.mirror === r.mirror);
    assert.equal(local.length, r.n);
    const stale = local.filter((t) => t.kind === 'sic_subset_experiment');
    assert.ok(stale.every((t) => !t.pixels));
    assert.equal(stale.length, r.credits.length === 1 ? 46 : 0);
    return {
      mirror: r.mirror,
      credits: r.credits,
      actions: r.n,
      noEffect: stale.length,
      first: r.receipts[0].point,
    };
  });
  return { name, summaries };
});
assert.deepEqual(
  variants.map((t) => t.summaries.map((s) => s.credits)),
  [
    [[9], [13, 25]],
    [[13, 25], [9]],
    [
      [9, 20],
      [9, 20],
    ],
  ],
);
const failed = read('full.json.steps.json')
  .filter((t) => t.level === 2)
  .slice(0, 4);
assert.deepEqual(
  failed.map((t) => t.models),
  [1, 1, 1, 0],
);
assert.deepEqual(
  failed.map((t) => t.changed),
  [2, 6, 7, 2],
);
const deltas = native.levelStats.map((t, i) => ({
  level: i + 1,
  prior: prior.levelsByAction[i],
  actions: t.actions,
  change: t.actions - prior.levelsByAction[i],
  budget: t.budget.actions,
}));
const exact = mirror.effects.filter(([id, { x, y }], i) => {
  const [a, p] = native.effects[i];
  return id === a && x + p.x === 63 && y === p.y;
}).length;
const direct = (a, b) => a[0] - b[0] || a[1] - b[1];
// Identical public layouts with opposite hidden functions. Effect comes after ranking.
const probes = [
  [0, 2],
  [8, 2],
];
const simple = spatialPriority({ origins: [[10, 2]], size: 1 });
const counterexamples = probes.map((useful) => ({
  useful,
  left: probes.toSorted(direct).indexOf(useful) + 1,
  proximity: probes.toSorted(simple).indexOf(useful) + 1,
}));
assert.deepEqual(
  counterexamples.map((t) => [t.left, t.proximity]),
  [
    [1, 2],
    [2, 1],
  ],
);
const result = {
  prior: prior.after,
  native: native.actions,
  mirror: mirror.actions,
  deltas,
  hashes: { native: native.trace, mirror: mirror.trace },
  reflectedClicks: exact,
  variants,
  failed: failed.map(({ point, models, changed, open }) => ({ point, models, changed, open })),
  counterexamples,
};
if (out) writeFileSync(out, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(result, fixture('results.json'));
console.log({ deltas, exact, variants: variants.map((t) => t.name) });
