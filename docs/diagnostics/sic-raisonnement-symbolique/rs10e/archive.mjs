import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url), 'utf8'));
export const save = (n, t) =>
  writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(t, null, 2) + '\n');
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const key = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
const frame = (ref) => ref.slice(ref.indexOf(':epoch:'));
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
  const timed = lines(path + '.flow.timing');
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
    assert.equal(t.actions, t.effects.length);
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    const phases = t.relations.phases.filter((p) => p.rules.includes('C12'));
    const rows = phases.map((p) => {
      const selected = timed.filter((q) => q.at === p.at);
      assert.equal(selected.length, 1);
      const q = selected[0];
      for (const k of ['family', 'level', 'at', 'index', 'order', 'command', 'origin', 'question', 'phase'])
        assert.equal(q[k], p[k], k);
      assert.deepEqual([p.command, p.family], [key(t.effects[p.order - 1]), t.effects[p.order - 1][7]]);
      assert.equal(p.closed, true);
      assert.ok(p.matched === true || p.credit);
      assert.equal(p.index, 0);
      assert.deepEqual(p.proof, [p.origin]);
      const [probe, forecasts, evidence] = JSON.parse(p.question);
      assert.ok(evidence.every((e) => e.source === p.origin));
      const [a, b] = evidence.map((e) => e.terms);
      assert.deepEqual(a.slice(0, 4), b.slice(0, 4));
      assert.notEqual(a[4], b[4]);
      assert.notEqual(a[1], a[2]);
      assert.deepEqual(probe, ['attendreDepuis', a[1], a[3]]);
      assert.deepEqual(forecasts, [['phase', a[2]]]);
      const prior = t.levelStats.slice(0, p.level - 1).reduce((s, l) => s + l.actions, 0);
      const { question, at, origin, ...entry } = q;
      return {
        ...entry,
        gesture: p.order - prior,
        at: frame(at),
        origin: frame(origin),
        after: frame(p.after),
        transition: [a, b],
        matched: p.matched,
        credit: p.credit,
      };
    });
    const impact = t.relations.impact;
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
      interventions: rows
        .filter((r) => r.phase === 'intervention')
        .map((r) => ({
          order: r.order,
          level: r.level,
          gesture: r.gesture,
          effects: t.effects.slice(r.order - 1, r.order + Number(!!r.contact)).map((e) => e.slice(0, 8)),
        })),
      C12: impact.counts.C12,
      rows,
    });
  }
  assert.deepEqual(
    results.map((r) => r.code),
    ['SMLP', 'SIGN'],
  );
  assert.equal(results.flatMap((r) => r.rows).length, timed.length);
  save('parcours', results);
  const captured = {};
  for (const key of ['markers', 'clocks', 'openings']) {
    const p = path + '.flow.' + key;
    captured[key] = existsSync(p) ? lines(p) : [];
    if (key === 'markers') captured[key] = captured[key].map((r) => ({ ...r, source: frame(r.source) }));
  }
  save('lectures', captured);
  console.table(
    results.map((t) => ({
      code: t.code,
      levels: t.current.levels.length,
      actions: t.actions,
      operations: t.rows.length,
      engaged: t.C12.executed,
    })),
  );
}
collect(process.argv[2], process.argv[3]);
