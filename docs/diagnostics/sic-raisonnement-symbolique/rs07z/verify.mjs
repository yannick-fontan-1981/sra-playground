import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import '../rs07d/verify.mjs';
const url = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(url(p), 'utf8');
const data = (p) => JSON.parse(read(p));
const catalogue = data('../rs04/catalogue.json');
const { witnesses } = data('../rs07d/temoins.json');
const situations = read('../rs07d/README.md')
  .split(/\r?\n/)
  .filter((l) => /^\| C\d/.test(l))
  .map((l) => l.split('|').map((s) => s.trim()));
assert.equal(situations.length, 28);
const result = (k) => data('../rs07' + k + '/resultat' + (['e', 'f'].includes(k) ? 's' : '') + '.json');
const outcomes = new Map();
function link(k) {
  assert.ok(read('../rs07' + k + '/README.md'));
  return '[07' + k.toUpperCase() + '](../rs07' + k + '/README.md)';
}
function mark(ids, k, scope, effect) {
  for (const id of ids.split(' ')) {
    assert.ok(!outcomes.has(id));
    outcomes.set(id, [scope, effect + ' ' + k.split('').map(link).join(' ')]);
  }
}
const spor = result('h').find((g) => g.code === 'SPOR');
const revision = result('i');
assert.equal(spor.after[0], revision.before[0]);
mark(
  'C01 C09 C24',
  'h',
  'Choix collectif',
  'SPOR L1, comparaison avancée au geste 11. ' +
    spor.before[0] +
    ' → ' +
    spor.after[0] +
    ' gestes avec les trois appuis et le contrôle indépendant.',
);
mark(
  'C11',
  'i',
  'Choix collectif',
  'SPOR L1, deuxième essai après contradiction avec C13. ' +
    revision.before[0] +
    ' → ' +
    revision.after[0] +
    ' gestes. Égalité avec la règle informée.',
);
for (const test of result('e')) {
  const [id, shared] = test.rules;
  assert.equal(shared, 'C13');
  mark(
    id,
    'e',
    'Choix collectif',
    test.code +
      ' L1, geste ' +
      test.first +
      ' différent avec C13. ' +
      test.full +
      ' gestes contre ' +
      test.without +
      ' en repli.',
  );
}
mark(
  'C13',
  'ei',
  'Choix collectif',
  'Participe aux deux arbitrages C02 et C20 ainsi qu’à la révision C11. Les mêmes gestes ne sont comptés qu’une fois.',
);
const axis = result('j').cases.find((c) => c.file === 'SYME-both');
assert.equal(axis.levels, 0);
mark(
  'C03',
  'jky',
  'Crédit',
  'SYME L1 en ' +
    axis.actions +
    ' gestes. Échec en ' +
    axis.without +
    ' sans réflexion dans les deux chemins. Le retrait du premier seul est compensé.',
);
mark('C04', 'lm', 'Stratégie', 'HANO L1, le second lecteur reprend les six mêmes commandes.');
for (const { id, code, before, after, at } of result('o')) {
  if (!id) continue;
  mark(
    id,
    'o',
    at ? 'Geste' : 'Question',
    code +
      (at
        ? ', autre commande au geste ' +
          at +
          '. ' +
          before +
          ' gestes avec la prémisse, ' +
          after +
          ' sans elle.'
        : ', retrait sans changement des ' + before + ' gestes. La priorité est calculée ailleurs.'),
  );
}
const n = result('n');
mark(
  'C06 C19',
  'ln',
  'Recherche',
  'HANO, le contact à préserver change la recherche. ' +
    n.actual +
    ' états contre ' +
    n.plain +
    ' sans la préférence. Mêmes gestes.',
);
const q = result('q');
for (const [i, id] of ['C14', 'C07', 'C23'].entries()) {
  const c = q.changes[i];
  mark(
    id,
    'q',
    'Stratégie',
    'SMLP, geste ' +
      c.step +
      ', ' +
      c.from +
      ' devient ' +
      c.to +
      ' quand une prémisse manque. Même commande.',
  );
}
mark(
  'C08 C25',
  'ab',
  'Arbitrage associé',
  'SS10 L2, 61 gestes contre 85 avec l’essai imposé. L’écart mesure le choix de tester. Effet propre de la question inconnu.',
);
mark(
  'C10',
  'j',
  'Plan',
  'SYME et DNOI, davantage de reprises à gestes identiques si chaque correction rend la main.',
);
mark(
  'C12',
  'qrt',
  'Crédit',
  'SMLP, geste ' +
    q.withdrawal.at +
    ' différent sans seconde preuve de cadence. Arrêt après ' +
    q.withdrawal.levels +
    ' crédits. La règle directe retrouve la cadence.',
);
const x = result('x');
const full = x.games.find((g) => g.code === 'DNOI');
const cost = (p) => x.tests.find((t) => t.policy === p).actions;
assert.equal(cost('silence'), full.actions);
mark(
  'C15',
  'uxy',
  'Geste',
  'DNOI, ' +
    full.actions +
    ' gestes avec accord ou repli, ' +
    cost('first') +
    ' avec le premier modèle seul. MIND ne change pas. Deux noms pour le même appui ne suffisent pas.',
);
mark(
  'C18',
  'l',
  'Observation',
  '[08A](../rs08a/README.md), SB26 et RECR, 64 prévisions confirmées et 11 inconnues. Aucune préférence entre les options.',
);
const tequ = result('f').find((g) => g.code === 'TEQU');
mark(
  'C21 C28',
  'fg',
  'Choix collectif',
  'TEQU L1, ' +
    tequ.normal +
    ' gestes contre ' +
    tequ.without +
    ' sans préparation. Le relais corrigé de HOLE rejoint le témoin.',
);
mark(
  'C26',
  'd',
  'Observation',
  '[TRCP](../rs06u/README.md), 182 changements de case après commande. Retrait du lien au moment du choix à isoler.',
);
mark('C27', 'j', 'Stratégie', 'DNOI, autre lecteur au huitième geste. Même commande.');
assert.equal(outcomes.size, 28);
const rows = catalogue.map(({ id, minimum }, i) => {
  const [, label, game, situation, ask] = situations[i];
  const { question } = witnesses[i];
  assert.equal(label.split(' ')[0], id);
  assert.equal(question.id, id);
  assert.equal(question.status, 'possible');
  const [scope, effect] = outcomes.get(id);
  return (
    '| **' +
    label +
    '** | ' +
    minimum +
    ' | ' +
    game +
    ' · ' +
    situation +
    ' **' +
    ask +
    '** | ' +
    scope +
    ' · ' +
    effect +
    ' |'
  );
});
const file = 'README.md';
const out =
  read(file)
    .split(/\r?\n\| \*\*C\d/)[0]
    .trimEnd() +
  '\n' +
  rows.join('\n') +
  '\n';
if (process.argv.includes('--write')) writeFileSync(url(file), out);
else assert.equal(read(file).replaceAll('\r', ''), out.replaceAll('\r', ''));
console.log('28 présuppositions reliées aux contrôles, sans réexécution de jeu.');
