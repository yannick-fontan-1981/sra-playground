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
  const read = (f, k) => lines(f + '.motion.' + k);
  const executedTickets = read(path, 'tickets');
  const other = process.argv[4],
    disabled = lines(other)[0];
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

    const withheld = read(other, 'issued');
    const effects = (t) => t.effects.map((e) => e.slice(0, 6));
    assert.equal(readFileSync(other + '.sha', 'utf8').trim(), revision);
    const first = t.levelStats[0].actions,
      prior = old.levelStats[0].actions;
    assert.deepEqual(effects(disabled), effects(old).slice(0, prior));
    assert.equal(disabled.trace, old.levelStats[0].prefixHash);
    assert.equal(disabled.authority, disabled.actions);
    assert.deepEqual(effects(t).slice(first), effects(old).slice(prior));
    assert.deepEqual(effects(t).slice(0, 11), effects(disabled).slice(0, 11));
    assert.notDeepEqual(effects(t)[11], effects(disabled)[11]);
    assert.equal(t.authority, t.actions);
    assert.equal(t.actions, t.effects.length);
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    assert.equal(code, 'FUIT');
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

      C13: t.relations.impact.counts.C13,
      phases: t.relations.phases,
      issued: read(path, 'issued'),
      observed: read(path, 'observed'),
      first: effects(t).slice(0, first),
      later: effects(t).slice(first),
      disabled: {
        duration: disabled.levelStats[0].ms,
        target: disabled.target,
        reason: disabled.reason,
        actions: disabled.actions,
        parallelWorkers: disabled.parallelWorkers,
        mode: disabled.mode,
        recoveries: disabled.recoveries,
        trace: disabled.trace,
        levels: compact(disabled).levels,
        effects: effects(disabled),
        C13: disabled.relations.impact.counts.C13,
        series: disabled.series,
        issued: withheld.map(({ retreat, clause, ...row }) => ({
          ...row,
          discriminating: retreat?.comparison.selected.distinguishes,
          changed: !!clause,
        })),
        pivot: withheld[11],
        tickets: read(other, 'tickets').slice(9, 13),
        observed: read(other, 'observed').find((r) => r.at === withheld[11].at),
      },
    });
  }
  save('parcours', results);
}
collect(process.argv[2], process.argv[3]);
