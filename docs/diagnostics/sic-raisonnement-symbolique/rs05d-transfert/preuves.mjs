import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const dir = process.argv[2];
const read = (name) => JSON.parse(readFileSync(join(dir, name + '.jsonl'), 'utf8'));
const save = (file, obj) =>
  writeFileSync(new URL(file + '.json', import.meta.url), JSON.stringify(obj, null, 2) + '\n');
const digest = (obj) => createHash('sha256').update(JSON.stringify(obj)).digest('hex');
const compare = (a, b) => assert.equal(digest(a), digest(b));
const action = (t) => t.action + (t.data ? ':' + [t.data.x, t.data.y].join(',') : '');
const controls = (g) => g.steps.map((s) => [s.a, s.data, s.pixels]);
const testimonies = [],
  trials = [],
  journeys = [];
const rows = {};
for (const name of [
  'direct',
  'essai',
  'final',
  'final-premier',
  'final-imitation',
  'final-sans-bca',
  'final-sans-voix',
  'final-palette',
  'final-panneau',
  'final-panneau-simple',
]) {
  const g = (rows[name] = read(name));
  const variant = name.includes('panneau') ? 'panneau' : name.includes('palette') ? 'palette' : '';
  assert.equal(g.code, 'RECR');
  assert.equal(g.initialCompleted, 0);
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.solver, 'sic');
  assert.equal(g.start, 1);
  assert.equal(g.cap, 100);
  assert.equal(g.sourceInterface ?? '', variant);
  assert.equal(g.finish, variant ? 2 : 6);
  assert.equal(g.executedTickets.length, g.issued);
  assert.equal(g.steps.length, g.issued);
  assert.equal(g.issued, g.sic);
  assert.equal(g.resets, 0);
  assert.equal(g.levels.length, g.finish);
  assert.ok(g.levels.every((l) => l.won));
  const receipts = [];
  for (const [i, t] of g.executedTickets.entries()) {
    const step = g.steps[i];
    assert.equal(t.outcomeCount, 1);
    assert.equal(t.outcome.sic_plan, t.planId);
    assert.equal(t.outcome.family, step.family);
    assert.equal(t.action, 'ACTION' + step.a);
    if (step.a === 6) assert.deepEqual(t.data, step.data);
    const test = t.rs05.test;
    if (!test?.controlBank) continue;
    assert.equal(action(t), test.action);
    const j = g.executedTickets.findIndex((old) => old.planId === 'sic-plan:' + test.ref);
    assert.ok(j >= 0 && j < i);
    const origin = g.executedTickets[j];
    assert.equal(origin.outcome.observation_ref, test.evidence);
    assert.equal(origin.outcome.family, test.producer);
    assert.notEqual(test.producer, t.outcome.family);
    assert.equal(action(origin), test.actionTested);
    assert.ok(g.steps[j].pixels > 0);
    assert.equal(test.verdicts.remote, 'confirmed');
    if (test.rule === 'C13') {
      assert.ok(test.predictions.every((p) => p.action === test.action));
      assert.deepEqual(
        test.predictions.map((p) => p.outcome),
        ['changed', 'stable'],
      );
      assert.equal(new Set(test.predictions.map((p) => p.model)).size, 2);
    } else assert.equal(test.rule, 'direct');
    receipts.push({
      geste: i + 1,
      niveau: t.level,
      origine: j + 1,
      niveauOrigine: origin.level,
      lecteur: t.outcome.family,
      pixels: step.pixels,
      observation: t.outcome.observation_ref,
      décision: test,
    });
  }
  if (receipts.length) testimonies.push({ essai: name, transferts: receipts });
  trials.push({
    essai: name,
    interface: variant || 'originale',
    crédits: g.levels.filter((l) => l.won).length,
    gestes: g.issued,
    niveaux: g.levels.map((l) => l.actions),
    réinitialisations: g.resets,
    transferts: receipts.length,
    empreinte: digest(g.steps),
  });
}
const base = read('avant');
for (const [name, trial, version] of [
  ['avant', 'direct', 'bb6e96387'],
  ['apres', 'essai', 'c03a02658'],
  ['strict', 'final', '52ab5c689'],
]) {
  const g = read(name);
  assert.equal(g.code, 'RECR');
  assert.equal(g.mode, 'sic');
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.target, 6);
  assert.equal(g.levels, 6);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.actions, g.authority);
  assert.deepEqual(g.recoveries, { reset: 0, undo: 0 });
  assert.equal(g.levelStats.length, 6);
  assert.equal(g.effects.length, g.actions);
  compare(
    controls(rows[trial]),
    g.effects.map((e) => e.slice(0, 3)),
  );
  for (const [i, l] of g.levelStats.entries()) {
    assert.equal(l.level, i + 1);
    assert.ok(l.won);
    assert.deepEqual(l.budget, base.levelStats[i].budget);
    assert.ok(l.scoredMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  }
  journeys.push({
    version,
    gestes: g.actions,
    crédits: g.levels,
    trace: g.trace,
    niveaux: g.levelStats.map((l) => ({
      niveau: l.level,
      gestes: l.actions,
      ms: l.scoredMs,
      plafonds: l.budget,
      empreinte: l.prefixHash,
    })),
  });
}
const { direct, essai, final } = rows;
compare(direct.steps.slice(0, 4), final.steps.slice(0, 4));
assert.ok(direct.steps.slice(4, 23).every((s) => !s.pixels));
assert.deepEqual(direct.steps[23].data, final.steps[4].data);
compare(essai.steps.slice(0, 39), final.steps.slice(0, 39));
assert.ok(essai.steps.slice(39, 41).every((s) => !s.pixels));
const transfers = testimonies.find((t) => t.essai === 'final').transferts;
assert.equal(transfers.length, 12);
assert.ok(transfers.every((t) => t.pixels > 0 && t.décision.rule === 'C13'));
assert.equal(transfers[0].origine, 2);
assert.equal(transfers[0].geste, 5);
assert.equal(transfers.find((t) => t.geste === 40).origine, 29);
assert.equal(direct.issued - final.issued, 81);
assert.equal(essai.issued - final.issued, 2);
compare(final.steps, rows['final-premier'].steps);
assert.equal(rows['final-imitation'].levels[5].actions, 86);
assert.equal(rows['final-imitation'].issued, 124);
assert.equal(rows['final-imitation'].executedTickets[4].rs05.test.rule, 'direct');
assert.equal(rows['final-premier'].executedTickets[4].rs05.test.rule, 'direct');
for (const name of ['final-sans-bca', 'final-sans-voix']) compare(rows[name].steps, direct.steps);
const flipped = rows['final-panneau'],
  first = rows['final-panneau-simple'];
compare(flipped.steps.slice(0, 4), first.steps.slice(0, 4));
assert.notDeepEqual(flipped.steps[4].data, first.steps[4].data);
assert.equal(flipped.issued - first.issued, 4);
assert.equal(rows['final-palette'].issued, 9);
console.table(trials.map(({ essai, gestes, crédits, transferts }) => ({ essai, gestes, crédits, transferts })));
const other = read('autre');
const original = JSON.parse(readFileSync(new URL('../rs05b/reference.json', import.meta.url))).S5I5;
assert.equal(other.code, 'S5I5');
assert.equal(other.mode, 'sic');
assert.equal(other.parallelWorkers, 1);
assert.equal(other.actions, other.authority);
assert.equal(other.reason, 'target_levels_completed');
assert.equal(other.levels, original.length);
assert.ok(
  other.levelStats.every((l) => l.won && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs),
);
const second = {
  jeu: other.code,
  version: '52ab5c689',
  gestes: other.actions,
  crédits: other.levels,
  exploration: other.effects.filter((e) => e[7] === 'sic_public_input_exploration').length,
  niveaux: other.levelStats.map((l, i) => ({
    niveau: l.level,
    gestes: l.actions,
    référence: original[i][0],
    identique: l.prefixHash === original[i][1],
    empreinte: l.prefixHash,
  })),
};
save('resultats', { strict: journeys, comparaisons: trials, contrôle: second });
save('tickets', testimonies);
