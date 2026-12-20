// Summarize paired trajectories without counting overlapping eight-step windows as wins.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const read = (k) => JSON.parse(readFileSync(join(import.meta.dirname, k + '.json')));
const out = process.argv[2] ?? join(import.meta.dirname, 'I12-impact');
const source = read('I8');
const runs = ['I9', 'I11', 'I11-recent', 'I12'].map(read);
assert.equal(new Set(runs.map((r) => r.source)).size, 3);
const totals = [],
  games = [];
const sum = (xs, f) => xs.reduce((s, x) => s + Number(f(x)), 0);
for (const [i, r] of runs.entries()) {
  const name = ['I9', 'I11', 'I11-recent', 'I12'][i];
  assert.equal(r.games.length, 137);
  const verified = r.games.filter((g) => g.changed && !g.timed);
  const affected = verified.filter((g) => g.active.credits === g.reference.credits);
  const issued = r.games.flatMap((g) => g.active.attempts).filter((x) => x.played);
  const confirmed = r.paired.filter((x) => x.compared && !x.censored && !x.timed);
  const summary = {
    name,
    source: r.source,
    interventions: issued.length,
    disagreements: sum(issued, (a) => a.conflict),
    changed: r.summary.changed,
    gains: sum(verified, (g) => Math.max(0, g.delta)),
    losses: sum(verified, (g) => Math.max(0, -g.delta)),
    moreThanI8: sum(verified, (g) =>
      Math.max(0, g.active.credits - source.games.find((h) => h.code === g.code).active.credits),
    ),
    timed: r.summary.timed,
    rawDelta: r.summary.delta,
    stepsSaved: sum(affected, (g) => g.reference.actions - g.active.actions),
    comparablePivots: confirmed.length,
    creditWithin8: {
      both: sum(confirmed, (x) => x.credit && x.refCredit),
      onlyActive: sum(confirmed, (x) => x.credit && !x.refCredit),
      onlyWitness: sum(confirmed, (x) => !x.credit && x.refCredit),
    },
    noCreditRevisit: sum(issued, (a) => a.back && !a.credit && !a.censored),
    isolatedForecasts: r.summary.active.conflicts,
    transferCorrect: r.summary.active.correct,
    lastCorrect: r.summary.active.control,
  };
  totals.push(summary);
}
for (const [i, g] of source.games.entries()) {
  const records = runs.map((r) => r.games[i]);
  assert(records.every((r) => r.code === g.code));
  const [early, full, ablated, final] = records;
  assert(JSON.stringify(full.active)===JSON.stringify(ablated.active),g.code);
  games.push([
    g.code,
    g.levels,
    g.active.credits,
    ...records.flatMap((x) => [
      x.reference.credits,
      x.active.credits,
      x.timed,
      x.changed ?? '',
      x.reference.actions - x.active.actions,
    ]),
    final.active.attempts.filter((v) => v.played).length,
    final.active.attempts.filter((v) => v.played && v.experiment).length,
  ]);
}
const head = [
  'game',
  'target',
  'I8_credits',
  ...totals.flatMap((s) =>
    ['reference', 'credits', 'timed', 'first_change', 'raw_steps_saved'].map((t) => s.name + '_' + t),
  ),
  'final_votes',
  'prepared_redirected',
];
writeFileSync(out + '.csv', [head, ...games].map((row) => row.join(',')).join('\n') + '\n');
writeFileSync(out + '.json', JSON.stringify(totals, null, 2) + '\n');
console.log(totals.map((t) => [t.name, t.interventions, t.changed.length, t.gains, t.losses, t.stepsSaved]));
