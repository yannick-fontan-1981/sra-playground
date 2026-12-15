import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url), 'utf8'));
export const save = (n, t) =>
  writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(t, null, 2) + '\n');
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const key = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
const compact = (t) => ({
  trace: t.trace,
  levels: t.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    limit: l.budget.actions,
    hash: l.prefixHash,
  })),
});
function collect(root, path) {
  const revision = readFileSync(path + '.sha', 'utf8').trim();
  const references = readdirSync(root)
    .filter((p) => p.startsWith('rs05b-'))
    .flatMap((p) =>
      lines(join(root, p, 'strict.jsonl')).map((t) => ({
        ...t,
        source: readFileSync(join(root, p, 'source.sha'), 'utf8').trim(),
      })),
    );
  const results = [];
  for (const t of lines(path)) {
    const old = references.find((r) => r.code === t.code);

    assert.deepEqual(compact(t), compact(old));
    assert.deepEqual(
      t.effects.map((e) => e.slice(0, 6)),
      old.effects.map((e) => e.slice(0, 6)),
    );
    assert.equal(t.authority, t.actions);
    assert.equal(t.effects.length, t.actions);
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    const decisions = t.relations.proofs
      .filter((p) => p.viability)
      .map((p) => {
        assert.deepEqual([p.command, p.family], [key(t.effects[p.order - 1]), t.effects[p.order - 1][7]]);
        const { order, level, at, command, viability } = p;
        const chosen = viability.rows.find((t) => t.command === command);
        assert.ok(chosen);
        return { order, level, at, command, chosen, common: viability.common };
      });
    const trials = ['DNOI', 'SYME'].includes(code)
      ? lines(path + '.flow.' + code).map((d) => {
          assert.equal(
            key(t.effects[d.order - 1]),
            d.command.action_ref + ':' + d.command.data.x + ',' + d.command.data.y,
          );
          assert.equal(t.effects[d.order - 1][7], 'sic_field_repair');
          assert.deepEqual(d.proof, [d.at, ...d.trials.map((t) => t.ref)]);
          assert.deepEqual(d.lineage.shared, []);
          assert.deepEqual(d.lineage.unresolved, []);
          assert.deepEqual(
            d.lineage.evidence.map((e) => e.source),
            d.trials.map((t) => t.ref),
          );
          const { level, order, at, length, target, value, expected, strategy } = d;
          const prior = d.trials.map((trial) => {
            const { ref, source, point, expected } = trial;
            assert.equal(ref, source);
            const [prefix, rev] = ref.split(':revision:');
            assert.equal(prefix, at.split(':revision:')[0]);
            assert.equal(trial.before, value);
            const previous = Number(rev.split(':')[0]) - 1;
            assert.ok(previous < order);
            assert.equal(t.effects[previous - 1][7], 'sic_field_repair');
            return { previous, point, expected, frame: ref.split(':frame:')[1] };
          });
          return { level, order, at, length, target, value, expected, strategy, prior };
        })
      : [];
    if (trials.length)
      assert.equal(
        trials.reduce((s, d) => s + d.length, 0),
        actions,
      );
    results.push({
      code,
      revision,
      reference: old.source,
      prior: compact(old),
      current: compact(t),
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      actions,
      durations: t.levelStats.map((l) => l.ms),
      commands: t.effects.map(key),
      C15: t.relations.impact.counts.C15.executed,
      decisions,
      trials,
    });
  }
  assert.equal(results.length, 5);
  save('parcours', results);
}
if (import.meta.main) collect(process.argv[2], process.argv[3]);
