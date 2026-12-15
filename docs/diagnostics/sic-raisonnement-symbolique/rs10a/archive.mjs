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
import { gzipSync } from 'node:zlib';
function collect(root, path, selected, withdrawal = false) {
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
  for (const t of lines(path).filter((t) => selected.includes(t.code))) {
    const old = references.find((r) => r.code === t.code);

    const { code, actions, authority, mode, parallelWorkers, recoveries, reason, status, target, series } = t;
    const current = compact(t),
      prior = compact(old);
    assert.equal(actions, authority);
    assert.equal(mode, 'sic');
    assert.equal(parallelWorkers, 1);
    assert.equal(status, 'stopped');
    const flow = path + '.flow.' + code + '.';
    const boards = lines(flow + 'boards'),
      physical = lines(flow + 'physical'),
      tickets = lines(flow + 'tickets');
    assert.deepEqual([boards.length, physical.length, tickets.length], [actions, actions, actions]);
    assert.equal(boards[0].level, 1);
    const counter = [];
    for (const [i, e] of tickets.entries()) {
      const r = boards[i],
        q = physical[i];
      assert.ok(e.at === r.source && e.at === q.source && e.outcomeCount === 1 && r.index === e.actionIndex);
      assert.equal(r.order, i + 1);
      assert.equal(r.owner, e.outcome.family);
      assert.equal(e.action + ':' + e.data.x + ',' + e.data.y, key(t.effects[i]));
      assert.equal(q.done, t.effects[i][5]);
      if (i + 1 < actions && r.level === boards[i + 1].level) {
        assert.equal(e.outcome.observation_ref, boards[i + 1].source);
        assert.deepEqual(q.frame, boards[i + 1].frame);
      }
      if (!withdrawal) counter.push({ before: r, after: q, ticket: e });
    }
    const issued = t.effects.map(key),
      before = old.effects.map(key);
    const delta = issued.findIndex((a, i) => a !== before[i]);
    if (!withdrawal) {
      assert.deepEqual(current, prior);
      assert.deepEqual(
        t.effects.map((e) => e.slice(0, 6)),
        old.effects.map((e) => e.slice(0, 6)),
      );
      writeFileSync(
        new URL(code + '.json.gz', import.meta.url),
        gzipSync(JSON.stringify(counter), { level: 9 }),
      );
    }
    results.push({
      code,
      revision,
      reference: old.source,
      prior,
      current,
      actions,
      mode,
      target,
      parallelWorkers,
      recoveries,
      reason,
      status,
      durations: t.levelStats.map((l) => l.ms),
      series,
      issued,
      changesAt: delta < 0 ? null : delta + 1,
      decisions: tickets.filter((q) => q.actionIndex === 0).length,
      ...(withdrawal
        ? {
            proof: tickets.map((t, i) => ({
              order: i + 1,
              level: t.level,
              at: t.at,
              after: t.outcome.observation_ref,
              rule: boards[i].strategy,
              done: physical[i].done,
            })),
          }
        : {}),
    });
  }
  assert.deepEqual(
    results.map((t) => t.code),
    selected,
  );
  return results;
}
if (import.meta.main) {
  const [root, choices, dico, without] = process.argv.slice(2);
  if (without) save('retrait', collect(root, without, ['DICO'], true)[0]);
  else save('parcours', [...collect(root, choices, ['RLAI', 'RSRV']), ...collect(root, dico, ['DICO'])]);
}
