import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const file = (f) => new URL(f, import.meta.url);
const { revision, games } = JSON.parse(readFileSync(file('resultat.json'), 'utf8'));
assert.equal(games.length, 7);
const quote = (x) => '"' + String(x ?? '').replaceAll('"', '""') + '"';
const csv = (rows) => rows.map((r) => r.map(quote).join(',')).join('\n') + '\n';
const levels = [],
  sessions = [],
  tracker = [];
for (const g of games) {
  let oldCost = 0,
    newCost = 0,
    elapsed = 0;
  const session = g.code + '-RS08D-actif';
  for (const [i, [a, u, r, won]] of g.reference.levels.entries()) {
    const l = g.levels[i],
      c = g.comparisonByLevel[i];
    oldCost += a + u + r;
    const first = g.first?.now.level === i + 1 ? g.first.step : '';
    const cost = l ? l.actions + l.undo + l.reset : null;
    if (l) newCost += cost;
    const stopped = g.error && l && !l.won;
    const fact = stopped
      ? 'Erreur de persistance après la commande ' + g.common.actions
      : !l
        ? 'Niveau non atteint depuis L1'
        : c.samePhysicalTrace
          ? 'Même trajectoire'
          : first
            ? 'Premier choix différent au rang ' + first
            : 'Trajectoire différente';
    const next = stopped
      ? 'Vérifier la persistance de la proposition'
      : g.code === 'PRSM'
        ? 'Relier le lecteur historique'
        : g.code === 'SS12'
          ? 'Chercher un essai utile'
          : g.first
            ? 'Comparer la formation des propositions'
            : 'Contrôler les présuppositions';
    const status = !l ? 'non atteint' : l.won ? 'crédité' : stopped ? 'erreur technique' : 'plafond atteint';
    levels.push([
      g.code,
      i + 1,
      g.cap,
      won ? 'crédité' : 'plafond atteint',
      a,
      u,
      r,
      oldCost,
      status,
      l?.actions,
      l?.undo,
      l?.reset,
      l ? newCost : '',
      first,
      c?.opened.join(' '),
      fact,
      l?.trace,
    ]);
    tracker.push([
      g.code,
      i + 1,
      'Le moteur commun retrouve-t-il la trajectoire du pilote ?',
      g.pilot.slice(0, 9),
      won ? 'crédité' : 'plafond atteint',
      a + u + r,
      oldCost,
      session,
      status,
      cost,
      won && l?.won ? cost - (a + u + r) : '',
      fact,
      next,
    ]);
    if (!l) continue;
    const entry = Array(29).fill('');
    Object.assign(entry, {
      0: session,
      1: 'RS-08D',
      2: revision,
      3: 'SIC actif',
      4: 'sans pilote',
      5: 'L1',
      6: 'oui',
      7: g.code,
      8: l.level,
      9: g.cap,
      10: +l.won,
      11: cost,
      12: newCost,
      13: l.reset,
      24: (l.elapsedMs - elapsed) / 1000,
      25: first,
      26: fact,
      27: next,
      28: 'rs08d/resultat.json',
    });
    elapsed = l.elapsedMs;
    sessions.push(entry);
  }
}
const local = csv([
  [
    'jeu',
    'niveau',
    'plafond_actions',
    'pilote',
    'actions_pilote',
    'undo_pilote',
    'reset_pilote',
    'cumul_pilote',
    'commun',
    'actions',
    'undo',
    'reset',
    'cumul',
    'premier_écart_commande',
    'questions_à_la_même_observation',
    'constat',
    'trace',
  ],
  ...levels,
]);
const write = process.argv.includes('--write');
if (write) writeFileSync(file('niveaux.csv'), local);
assert.equal(readFileSync(file('niveaux.csv'), 'utf8').replaceAll('\r', ''), local);
for (const [name, rows] of [
  ['niveaux', tracker],
  ['essais', sessions],
]) {
  const target = file('../' + name + '.csv');
  const prior = readFileSync(target, 'utf8').replaceAll('\r', '');
  if (write && !prior.includes('-RS08D-actif')) writeFileSync(target, prior.trimEnd() + '\n' + csv(rows));
  assert.ok(readFileSync(target, 'utf8').replaceAll('\r', '').includes(csv(rows)));
}
console.log({ attempted: sessions.length, compared: levels.length });
