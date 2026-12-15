import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { isDeepStrictEqual as equal } from 'node:util';
const [dir, oldDir] = process.argv.slice(2);
const read = (path, code) => JSON.parse(readFileSync(path + '/' + code + '-observe.json'));
const games = ['SS10', 'SS11', 'SS12', 'SS13', 'SS14', 'SS15', 'PRSM'];
const file = (n) => new URL(n, import.meta.url);
const results = [];
const steps = (l) => l.actions + l.reset + l.undo;
function compare(b, r, mode) {
  assert.equal(r.cap, b.cap);
  assert.equal(r.target, b.target);
  assert.equal(r.workers, 1);
  assert.equal(r.harness, b.harness);
  const { code, credit, revision, trace, tickets, reason, levels, cap, experiment: x } = r;
  const spent = levels.filter((l) => l.won).reduce((n, l) => n + steps(l), 0);
  assert.equal(credit, levels.filter((l) => l.won).length);
  assert.equal(
    x.decisions.length,
    levels.reduce((n, l) => n + l.actions, 0),
  );
  assert.ok(levels.every((l) => l.actions <= cap));
  const before = b.maintenance.tickets,
    after = r.maintenance.tickets;
  const i = after.findIndex((t, i) => !equal(t.action, before[i]?.action));
  const first =
    i < 0
      ? null
      : {
          index: i + 1,
          level: after[i].level,
          source: after[i].ref,
          old: before[i]?.action,
          action: after[i].action,
          choice: x.decisions[i].strategy,
        };
  if (i >= 0 && before[i]) assert.equal(before[i].ref, after[i].ref);
  const unchanged = trace === b.trace && tickets === b.tickets;
  const roles = x.start.retours
    .filter((y) => y.avis && y.step.contraste)
    .map(({ entrée, retour, avis }) => ({ entrée, retour, retained: avis.retenus }));
  if (mode !== 'late') assert.ok(x.cues.every((c) => c.source.includes(':revision:1:')));
  return {
    code,
    mode,
    revision,
    cap,
    prior: b.credit,
    credit,
    spent,
    reason,
    unchanged,
    first,
    levels,
    trace,
    tickets,
    signals: x.cues,
    experiments: x.episodes.length,
    roles,
    reservation: x.start.réservation,
    observed: x.start.retours.length,
  };
}
for (const code of games) {
  const base = read(oldDir, code),
    r = read(dir + (code === 'SS10' ? '/corrected' : '/complete-complet'), code);
  const row = compare(base, r, 'complete');
  results.push(row);
  if (['SS10', 'SS12', 'SS14', 'PRSM'].includes(code)) assert.ok(row.unchanged, code);
  if (code === 'SS10') results.push(compare(base, read(dir + '/complete-complet', code), 'late'));
  if (code === 'PRSM') assert.ok(r.experiment.decisions.every((t) => t.strategy === 'sic_measure_and_match'));
  let modes =
    code === 'SS11'
      ? ['direct', 'ratio']
      : ['SS13', 'SS15'].includes(code)
        ? ['sans-iv', 'sans-bca', ...(code === 'SS15' ? ['sans-c06'] : [])]
        : [];
  for (const mode of modes) {
    const control = read(
      dir + '/' + (mode.startsWith('sans-') ? 'complete-' + mode : mode + '-complet'),
      code,
    );
    const item = compare(r, control, mode);
    if (mode === 'sans-iv') assert.equal(item.credit, 0);
    if (mode === 'sans-c06') assert.equal(item.first.index, 8);
    results.push(item);
  }
}
const complete = results.filter((r) => r.mode === 'complete');
assert.deepEqual(
  complete.map((r) => r.credit),
  [8, 8, 0, 2, 1, 1, 6],
);
const totals = {
  previous: complete.reduce((n, r) => n + r.prior, 0),
  current: complete.reduce((n, r) => n + r.credit, 0),
  spent: complete.reduce((n, r) => n + r.spent, 0),
};
writeFileSync(file('levels.json'), JSON.stringify({ totals, results }, null, 2) + '\n');
const rows = results.flatMap((r) =>
  r.levels.map((l) => [
    r.code,
    r.mode,
    r.revision,
    r.cap,
    l.level,
    l.actions,
    l.undo,
    l.reset,
    steps(l),
    +l.won,
    r.first?.index ?? '',
    l.trace,
    l.tickets,
  ]),
);
writeFileSync(
  file('niveaux.csv'),
  'jeu,bras,version,plafond,niveau,actions,undo,reset,gestes,credit,premier_ecart_action,trace,tickets\n' +
    rows.map((v) => v.join(',')).join('\n') +
    '\n',
);
console.table(
  results.map(({ code, mode, credit, spent, first }) => ({ code, mode, credit, spent, first: first?.index })),
);
