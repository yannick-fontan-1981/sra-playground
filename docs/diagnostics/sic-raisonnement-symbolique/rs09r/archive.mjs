import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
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

const effects = (t) => t.effects.map((e) => e.slice(0, 6));
function collect(path, other, rail) {
  const [t] = lines(path),
    [disabled] = lines(other),
    [g] = lines(rail);
  const [previous] = read('../rs09o/parcours'),
    [earlier] = read('../rs09n/parcours');
  const revision = readFileSync(path + '.sha', 'utf8').trim();
  for (const f of [other, rail]) assert.equal(readFileSync(f + '.sha', 'utf8').trim(), revision);
  function run(t, prior) {
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    assert.equal(t.authority, actions);
    assert.equal(t.effects.length, actions);
    assert.equal(t.code, prior.code);
    return {
      code,
      revision,
      reference: prior.revision,
      prior: prior.current,
      current: compact(t),
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      actions,
      durations: t.levelStats.map((l) => l.ms),
      commands: t.effects.map(key),
      series: t.series,
      C13: t.relations.impact.counts.C13,
      phases: t.relations.phases,
    };
  }
  const sample = (p, name) => lines(p + '.motion.' + name);
  const executedTickets = sample(path, 'tickets');
  assert.equal(executedTickets.length, t.actions);
  for (const [i, ticket] of executedTickets.entries()) {
    assert.equal(ticket.action, key(t.effects[i]));
    assert.equal(ticket.outcome.family, t.effects[i][7]);
  }
  const receipt = {
    code: t.code,
    revision,
    solver: t.mode,
    start: t.levelStats[0].level,
    initialCompleted: t.effects[0][5],
    parallelWorkers: t.parallelWorkers,
    levels: compact(t).levels,
    issued: t.actions,
    sic: t.authority,
    executedTickets,
  };
  assert.deepEqual(effects(disabled), previous.first);
  assert.deepEqual(effects(t).slice(t.levelStats[0].actions), previous.later);
  assert.deepEqual(effects(t).slice(0, 23), previous.first.slice(0, 23));
  assert.notDeepEqual(effects(t)[23], previous.first[23]);
  assert.deepEqual(compact(g), earlier.current);
  assert.deepEqual(g.effects.map(key), earlier.commands);
  const flow = (p, r) => ({
    issued: sample(p, 'issued'),
    revisions: sample(p, 'revisions'),
    first: effects(r).slice(0, r.levelStats[0].actions),
  });
  const motion = {
    ...run(t, previous),
    ...flow(path, t),
    observed: sample(path, 'observed'),
    later: effects(t).slice(t.levelStats[0].actions),
    disabled: { ...run(disabled, previous), ...flow(other, disabled), tickets: sample(other, 'tickets') },
  };
  const transfers = {
    ...run(g, earlier),
    C16: g.relations.impact.counts.C16,
    rows: lines(rail + '.responses'),
  };
  writeFileSync(new URL('tickets.jsonl', import.meta.url), JSON.stringify(receipt) + '\n');
  const result = JSON.stringify([motion, transfers])
    .replaceAll('},{"order":', '},\n{"order":')
    .replaceAll('},{"at":', '},\n{"at":')
    .replaceAll('},{"source":', '},\n{"source":');
  writeFileSync(new URL('parcours.json', import.meta.url), result + '\n');
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  collect(...process.argv.slice(2));
