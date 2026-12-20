// Final cross-check. Native and controlled stops stay separate. Never overwrite the timed receipts.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { aggregate, compare, measure } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
const root = process.argv[2] ?? import.meta.dirname;
const read = (name) => {
  const b = readFileSync(join(root, 'I1-' + name));
  return JSON.parse(name.endsWith('.gz') ? gunzipSync(b) : b);
};
const { games, supplement } = read('native.json.gz');
const report = read('native.json');
const probes = read('horizon.json.gz');
const picks = read('offers.json');
const drops = read('effects.json');
assert.deepEqual(
  games.map((g) => g.code),
  catalog.map((g) => g.code),
);
assert.deepEqual(supplement.map((g) => g.code).sort(), ['HDLE', 'SS10', 'SS11']);
assert.deepEqual(report.absent, []);
for (const [k, v] of Object.entries(aggregate(games))) assert.deepEqual(report[k], v, k);
assert.equal(Object.keys(report.coherences).length, 28);
assert.equal(Object.keys(report.modules).length, 57);
const { counts } = report;
assert.equal(counts.commands, counts.linked);
assert.equal(counts.matched + counts.contradicted + counts.unclassified, counts.commands);
assert.equal(counts.answered + games.reduce((n, g) => n + g.audit.interrupted.length, 0), counts.consulted);
const expected = [],
  fixed = [],
  cohorts = {},
  marginals = {};
for (const g of games) {
  const { code, group, audit: a, meter, plain } = g;
  const h = catalog.find((x) => x.code === code);
  assert.equal(h.levels, g.levels);
  assert.deepEqual(
    h.history.map((w) => w.source),
    g.witnesses.map((w) => w.source),
  );
  assert(g.witnesses.every((w) => w.consistent));
  assert.equal(a.registered, counts.registered);
  assert.equal(a.commands.length, meter.actions);
  for (const q of a.repeated) {
    assert.equal(picks[code].trace, meter.trace);
    const choices = picks[code].picks.filter(([ref, f]) => ref === q.ref && f === q.family);
    assert.deepEqual(
      choices.map((x) => x[2]),
      [[q.query]],
    );
    assert.equal(a.commands[q.command - 1][4], q.query);
  }
  assert.equal(a.missing.length, 0);
  assert(a.levels.every((l) => l.actions === l.linked && !l.discontinuities));
  assert.equal(a.levels.length, meter.levels + Number(!!g.blocker));
  assert.equal(a.levels[0].level, 1);
  for (const [i, row] of a.commands.entries()) {
    assert.equal(row[0], i + 1);
    assert(row[2] && row[3] && row[4] && row[5] && row[8] && row[9] && row[10] && row[12]);
    assert(a.family[row[8]].commands > 0);
  }
  for (const [f, x] of Object.entries(a.family)) if (x.commands) expected.push(code + '/' + f);
  const cohort = (cohorts[group] ??= {});
  if (meter.levels) cohort.success ??= code;
  if (g.blocker) cohort.nativeStop ??= code;
  if (g.passive.identical) {
    assert(a.tail && a.impact && !a.interrupted.length);
  } else {
    assert.equal(plain.reason, 'level_wall_time_budget');
    assert.equal(plain.reason, meter.reason);
    assert.equal(plain.levels, meter.levels);
    assert.equal(a.interrupted.length, 1);
    assert.equal(g.passive.first.n, Math.min(meter.actions, plain.actions) + 1);
    const subset = probes.filter((p) => p.code === code);
    for (const n of new Set([meter.actions, Math.max(meter.actions, plain.actions)])) {
      const p = subset.find((x) => x.verified === n);
      assert(p && p.linked === n && compare(p.plain, p.meter).identical);
      const audit = measure(p.meter);
      assert(!audit.missing.length && audit.tail && !audit.interrupted.length);
      assert.deepEqual(audit.commands.slice(0, meter.actions), a.commands);
    }
    fixed.push(code);
  }
}
assert.equal(drops.results.length, expected.length, 'Missing or extra game/family pairs');
assert.deepEqual(expected.sort(), drops.results.map((x) => x.code + '/' + x.remove).sort());
assert.deepEqual([drops.issues, drops.missing, drops.errors, drops.unexpected], [[], [], [], []]);
for (const t of drops.censored) {
  assert.deepEqual(t.issues, ['no withdrawal observed']);
  assert.equal(t.offers, 0);
  assert.equal(t.prefix, t.without.actions);
  assert.equal(t.without.reason, 'level_wall_time_budget');
  assert(t.selected > t.prefix);
  assert(drops.results.some((x) => x.code === t.code && x.remove === t.remove && x.offers));
}
for (const t of drops.results) {
  const g = games.find((x) => x.code === t.code);
  assert.deepEqual(t.base.hashes, g.meter.hashes);
  assert.equal(t.delta, t.base.credits - t.without.credits);
  assert(t.offers && t.selected && !t.issues.length);
  const m = (marginals[t.remove] ??= {
    games: 0,
    changed: 0,
    positive: 0,
    neutral: 0,
    negative: 0,
    timed: 0,
  });
  m.games++;
  if (t.firstChanged?.every(Boolean)) m.changed++;
  if (t.timed) m.timed++;
  m[t.delta > 0 ? 'positive' : t.delta < 0 ? 'negative' : 'neutral']++;
  if (!t.timed && t.delta > 0 && t.without.credits < g.levels)
    cohorts[g.group].controlledStop ??= [t.code, t.remove, t.without.reason];
}
assert.equal(Object.keys(marginals).length, counts.chosen);
for (const g of Object.values(cohorts)) assert(g.success && (g.nativeStop || g.controlledStop));
const result = {
  source: report.source,
  observedGames: games.length,
  strictIdentical: counts.pairs,
  fixedHorizon: fixed,
  cohorts,
  commands: counts.linked,
  unreached: counts.levels - counts.visited,
  withdrawals: expected.length,
  censoredBeforeOffer: drops.censored.length,
  marginals,
};
writeFileSync(join(root, 'I1-check.json'), JSON.stringify(result, null, 2) + '\n');
console.log({ ...result, marginals: Object.keys(marginals).length });

const columns = [
  'jeu',
  'famille_retiree',
  'gestes_pilotes',
  'premier_geste_pilote',
  'premiere_offre_retiree',
  'premiere_commande_differente',
  'niveaux_reference',
  'niveaux_sans',
  'delta_reference_moins_sans',
  'gestes_reference',
  'gestes_sans',
  'arret_reference',
  'arret_sans',
  'limite_temps',
];
const table = drops.results.map((x) => [
  x.code,
  x.remove,
  games.find((g) => g.code === x.code).audit.family[x.remove].commands,
  x.selected,
  x.firstOffer,
  x.firstAction,
  x.base.credits,
  x.without.credits,
  x.delta,
  x.base.actions,
  x.without.actions,
  x.base.reason,
  x.without.reason,
  x.timed,
]);
writeFileSync(join(root, 'I1-retraits.csv'), [columns, ...table].map((r) => r.join(',')).join('\n') + '\n');
