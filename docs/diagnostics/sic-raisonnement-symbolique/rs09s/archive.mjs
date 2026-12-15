import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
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
    const executedTickets = lines(path + '.flow.tickets');
    assert.equal(t.authority, t.actions);
    assert.equal(t.actions, t.effects.length);
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    assert.ok(['SB26', 'RECR', 'COLM'].includes(code));
    assert.deepEqual(compact(old), compact(t));
    assert.ok(
      t.effects.every((v, i) => JSON.stringify(v.slice(0, 6)) === JSON.stringify(old.effects[i].slice(0, 6))),
    );
    assert.equal(executedTickets.length, actions);
    for (const [i, ticket] of executedTickets.entries()) {
      assert.equal(
        key(t.effects[i]),
        ticket.action + (ticket.action === 'ACTION6' ? ':' + ticket.data.x + ',' + ticket.data.y : ''),
      );
      assert.equal(t.effects[i][7], ticket.outcome.family);
    }
    const measured = compact(t);
    const rows = lines(path + '.flow.returns');
    assert.equal(rows.length, actions);
    const hash = (ref) => ref.split(':frame:').at(-1);
    const steps = rows.map((r, j) => ({
      a: t.effects[j][0],
      pixels: t.effects[j][2],
      family: t.effects[j][7],
      from: hash(r.at),
      to: hash(r.after),
    }));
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
      ...(code === 'COLM' ? { steps } : {}),
    };
    if (code !== 'RECR')
      writeFileSync(new URL(code + '.jsonl', import.meta.url), JSON.stringify(receipt) + '\n');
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
      C18: t.relations.impact.counts.C18,
      C04: t.relations.impact.counts.C04,
      phases: t.relations.phases,
      rows,
      ...(code === 'SB26' ? { reuse: lines(path + '.flow.reuse') } : {}),
    });
  }
  return results;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [root, ...paths] = process.argv.slice(2);
  const results = paths.flatMap((path) => collect(root, path));
  assert.deepEqual(
    results.map((r) => r.code),
    ['SB26', 'RECR', 'COLM'],
  );
  // One line per measured act or forecast so reviews stay bounded.
  const data = JSON.stringify(results)
    .replaceAll('},{"source":', '},\n{"source":')
    .replaceAll('},{"at":', '},\n{"at":');
  writeFileSync(new URL('parcours.json', import.meta.url), data + '\n');
}
