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
  const timed = lines(path + '.timing.windows'),
    executedTickets = lines(path + '.timing.tickets');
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
    assert.equal(code, 'EVAS');
    assert.equal(executedTickets.length, actions);
    for (const [i, ticket] of executedTickets.entries()) {
      assert.equal(
        key(t.effects[i]),
        ticket.action + (ticket.action === 'ACTION6' ? ':' + ticket.data.x + ',' + ticket.data.y : ''),
      );
      assert.equal(t.effects[i][7], ticket.outcome.family);
    }
    const measured = compact(t);
    const receipt = {
      code,
      revision,
      solver: mode,
      start: t.levelStats[0].level,
      initialCompleted: t.effects[0][5],
      parallelWorkers,
      levels: measured.levels,
      issued: actions,
      sic: t.authority,
      executedTickets,
    };
    writeFileSync(new URL('tickets.jsonl', import.meta.url), JSON.stringify(receipt) + '\n');
    results.push({
      code,
      revision,
      reference: old.source,
      prior: compact(old),
      current: measured,
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      actions,
      durations: t.levelStats.map((l) => l.ms),
      commands: t.effects.map(key),
      series: t.series,
      priorSeries: old.series,
      C12: t.relations.impact.counts.C12,
      decisions: timed,
    });
  }
  save('parcours', results);
}
collect(process.argv[2], process.argv[3]);
