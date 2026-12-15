import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8').trim();
const catalogue = JSON.parse(read('../rs04/catalogue.json'));
const pairs = JSON.parse(read('pairs.json')).decisions;
const history = read('../rs06m/matrice.csv')
  .split(/\r?\n/)
  .slice(1)
  .map((line) => {
    const [code, id, , , executed, compared, decisive] = line.split(',');
    return { code, id, n: +executed, compared: +compared, decisive: +decisive };
  });
assert.equal(history.length, 111 * 28);
const samples = new Map();
const reading = (id, lot, code, n, detail = '') => {
  if (!n) return;
  assert.ok(Number.isSafeInteger(n) && n > 0);
  const record = samples.get(id) ?? { lot, examples: [] };
  assert.equal(record.lot, lot);
  record.examples.push(code + ' × ' + n + detail);
  samples.set(id, record);
};
for (const lot of 'TUVWX') {
  const path = '../rs06' + lot.toLowerCase() + '/resultats.jsonl';
  for (const row of read(path).split(/\r?\n/).map(JSON.parse)) {
    const { code } = row;
    if (lot === 'T') {
      for (const id of ['C03', 'C10', 'C27'])
        reading(
          id,
          lot,
          code,
          (row[id].open ?? row[id].continued).length,
          row.scope === 'complete' ? '' : ' (initial)',
        );
    } else if (lot === 'U') {
      for (const [id, r] of Object.entries(row.rules))
        reading(id, lot, code, r.steps.length, row.reason === 'target_levels_completed' ? '' : ' (partiel)');
      reading('C09', lot, code, row.afterCrossing.length, ' (arrivées)');
    } else {
      for (const [id, steps] of Object.entries(row.steps ?? row.rules))
        reading(
          id,
          lot,
          code,
          steps.length,
          code === 'SK48' ? ' (L1–2)' : code === 'MIND' ? ' (archive)' : id === 'C12' ? ' (animations)' : '',
        );
    }
  }
}
assert.equal(samples.size, 20);
const status = {
  C01: 'Z retrouve une couleur ou une largeur commune. Influence sur le choix à mesurer.',
  C02: 'Y vérifie une place vide sur une série. Z retire COMB et TEQU de cette attribution.',
  C03: 'Comparer les gestes après retrait global de la réflexion.',
  C04: 'Identifier les transformations qui changent la grandeur.',
  C05: 'Les options du lecteur de rails concordent. Tester un autre support.',
  C06: 'Tester une occupation concurrente et les cas où deux objets tiennent.',
  C07: 'Distinguer les apports nécessaires des apports facultatifs.',
  C08: 'Z retire les 85 attributions. [07A](../rs07a/README.md) ouvre deux liens avant appui sur SS10 L2. [07B](../rs07b/README.md) anticipe le lien sur SS05.',
  C09: 'Distinguer continuation et utilité pour le but.',
  C10: 'Mesurer les pertes évitées par la conservation des acquis.',
  C11: 'Éprouver la répétition et les changements spontanés.',
  C12: 'Distinguer le rythme de base des délais locaux.',
  C13:
    'Y retrouve ' +
    pairs.filter((p) => p.status === 'pair').length +
    ' paires. ' +
    pairs.filter((p) => p.status === 'no_pair').length +
    ' paires supplémentaires retrouvées en Z.',
  C14: 'Écarter un but concurrent à critères différents.',
  C15: 'Un accord peut rester sans effet sur la commande.',
  C16: 'Tester le sens opposé avec la même charge identifiée.',
  C17: 'Distinguer restauration spatiale et capacité rétablie.',
  C18: 'Traiter les compteurs devenus invisibles.',
  C19: 'Tester la même fonction après changement d’occupant.',
  C20: 'Y vérifie une interface orientée. Le transfert de fonction reste à éprouver.',
  C21: 'Éprouver le choix de secours si la préparation est suspendue.',
  C22: 'Étendre la mesure à plusieurs contacts consécutifs.',
  C23: 'Faire varier séparément chaque instant d’arrivée.',
  C24: 'Retirer une origine à la fois en conservant les autres.',
  C25: 'Z retire les 85 attributions. [07A](../rs07a/README.md) observe la fermeture après libération dans la variante avec détour. [07B](../rs07b/README.md) distingue une découverte non prévue sur SS05.',
  C26: 'Distinguer ouverture locale et connexion complète.',
  C27: 'Mesurer la préservation de la solution au-delà du geste.',
  C28: 'Tester si le consommateur était déjà admissible avant la préparation.',
};
const lines = [
  '# Les 28 cohérences · preuves disponibles',
  '',
  '**[Les 28 cas concrets](../rs07d/README.md)** · [Vérifier les questions sans relancer de jeu](../rs07d/verify.mjs). Les décisions historiques du tableau ci-dessous ont une portée distincte.',
  '',
  'Une ligne décrit ce qui déclenche la présupposition et la portée de son observation. Les 111 jeux de [M](../rs06m/README.md) et les contrôles ciblés de T à X ont été mesurés à des dates et sur des versions différentes. Le tableau ne donne pas une couverture sur une version unique.',
  '',
  '**[Correction Z](../rs06z/README.md)** · Les colonnes M sont historiques. Sur COMB et TEQU, 84 ouvertures de C01 et 84 expériences appuyées par C11, C13 et C24. Sur ONDE, la seule décision locale comparée mobilise C11, C24 et C13. Les anciens retraits de C08 et C25 ne démontrent pas ces deux cohérences.',
  '',
  'M compte des gestes auxquels le lecteur a associé cette règle. Les autres lots comptent des observations sources, parfois des propositions seules ou des animations. Un même geste peut figurer sur plusieurs lignes. La colonne des retraits indique uniquement les commandes locales modifiées sur les commandes comparées dans M. Un tiret indique une absence de comparaison dans M.',
  '',
  '| Présupposition | Condition minimale | Source et cas | Retraits M | Limite ou contrôle suivant |',
  '|---|---|---|---:|---|',
];
for (const { id, nom, minimum } of catalogue) {
  const records = history.filter((r) => r.id === id && r.n > 0);
  const sample = samples.get(id);
  assert.notEqual(!!records.length, !!sample, id);
  const { lot, examples } = sample ?? { lot: 'M', examples: records.map((r) => r.code + ' × ' + r.n) };
  const compared = records.reduce((s, r) => s + r.compared, 0),
    changed = records.reduce((s, r) => s + r.decisive, 0);
  assert.ok(status[id]);
  lines.push(
    '| ' +
      id +
      ' · ' +
      nom +
      ' | ' +
      minimum +
      ' | [' +
      lot +
      '](../rs06' +
      lot.toLowerCase() +
      '/README.md) · ' +
      examples.join(', ') +
      ' | ' +
      (compared ? changed + '/' + compared : '—') +
      ' | ' +
      status[id] +
      ' |',
  );
}
console.log(lines.join('\n'));
