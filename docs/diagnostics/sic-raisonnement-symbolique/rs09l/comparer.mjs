// La comparaison commence à L1 avec le même budget et le même code moteur.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const full = lines(process.argv[2]).find((t) => t.code === 'SIGN');
const [withdrawn] = lines(process.argv[3]);
const sha = (p) => readFileSync(p + '.sha', 'utf8').trim();
assert.equal(sha(process.argv[2]), sha(process.argv[3]));
const attempts = lines(process.argv[3] + '.timing.withdrawn');
assert.ok(attempts.length > 0);
const unique = new Map();
for (const { source, first, second } of attempts) {
  assert.deepEqual(first.slice(0, 4), second.slice(0, 4));
  assert.notEqual(first[4], second[4]);
  const at = source.slice(source.indexOf(':epoch:'));
  unique.set(JSON.stringify([at, first, second]), { at, first, second });
}
assert.equal(withdrawn.authority, withdrawn.actions);
assert.equal(withdrawn.code, full.code);
assert.equal(withdrawn.parallelWorkers, 1);
assert.deepEqual(withdrawn.recoveries, { reset: 0, undo: 0 });
assert.equal(withdrawn.mode, full.mode);
assert.notEqual(withdrawn.status, 'error');
for (const [i, l] of withdrawn.levelStats.entries()) assert.deepEqual(l.budget, full.levelStats[i].budget);
const index = withdrawn.effects.findIndex(
  (e, i) => JSON.stringify(e.slice(0, 2)) !== JSON.stringify(full.effects[i]?.slice(0, 2)),
);
const prior = index < 0 ? withdrawn.actions : index;
const prefix = (t) => t.effects.slice(0, prior).map((e) => e.slice(0, 6));
assert.deepEqual(prefix(full), prefix(withdrawn));
const compare = (t) => t.effects.slice(Math.max(0, prior - 1), prior + 3).map((e) => e.slice(0, 8));
const value = {
  revision: sha(process.argv[2]),
  code: full.code,
  mode: withdrawn.mode,
  parallelWorkers: withdrawn.parallelWorkers,
  recoveries: withdrawn.recoveries,
  actions: withdrawn.actions,
  levels: withdrawn.levels,
  reason: withdrawn.reason,
  status: withdrawn.status,
  levelStats: withdrawn.levelStats.map((l) => ({
    level: l.level,
    actions: l.actions,
    won: l.won,
    ms: l.ms,
    limit: l.budget.actions,
    hash: l.prefixHash,
  })),
  trace: withdrawn.trace,
  commonPrefix: prior,
  firstDifference: index < 0 ? null : index + 1,
  normal: compare(full),
  withdrawn: compare(withdrawn),
  C12: withdrawn.relations.impact.counts.C12,
  cuts: [...unique.values()],
};
writeFileSync(new URL('retrait.json', import.meta.url), JSON.stringify(value, null, 2) + '\n');
console.log(
  value.reason,
  value.levels,
  value.actions,
  value.commonPrefix,
  value.firstDifference,
  value.cuts.length,
);
