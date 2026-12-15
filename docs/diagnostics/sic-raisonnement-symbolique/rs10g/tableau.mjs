import { readFileSync, writeFileSync } from 'node:fs';
const data = (p) => new URL(p, import.meta.url);
const json = (f) => JSON.parse(readFileSync(data(f + '.json')));
const { results: r, totals, shared } = json('resultats');
const inv = json('../rs09j/inventaire');
const comparisons = json('comparaisons');
const list = (xs) => xs.join(', ') || 'aucun';
const label = (t) => t.id + ' · ' + t.name;
const lines = [
  '# 28 cohérences présupposées et 32 principes dans le même parcours de chaque jeu',
  '',
  '[Conditions de la mesure et limites](README.md) · [Comparaisons](comparaisons.json) · [Détail par jeu des questions](questions.csv) · [Détail par jeu des calculs](appels.csv)',
  '',
  '## Les 28 présuppositions',
  '',
  'Une condition minimale autorise une question. Le résultat du test peut contredire la présupposition. Les conditions et les témoins renvoient à l’[inventaire](../rs09j/INVENTAIRE.md).',
  '',
  'Les trois premières colonnes numériques comptent les jeux où la question apparaît à la source avant le geste, sur le nouveau retour et dans le registre des commandes exécutées. Les quatre dernières comptent les gestes de ce registre, ceux dont le plan montre aussi une ouverture à sa source, les retraits comparés et les choix différents. Une commande peut relever de plusieurs lignes. Le registre suit aussi des circuits qui ne passent pas par le lecteur des relations.',
  '',
  '| Cohérence | Condition minimale | Avant | Retour | Jeux liés | Gestes liés | Aussi à la source | Retraits | Choix différents |',
  '|---|---|---:|---:|---:|---:|---:|---:|---:|',
  ...totals.map(
    (t, i) =>
      '| ' +
      [
        label(t),
        inv.coherences[i].minimum,
        t.seen.before.length,
        t.seen.onReturn.length,
        t.seen.executed.length,
        t.quantity.executed,
        t.quantity.linkedBefore,
        t.quantity.compared,
        t.quantity.decisive,
      ].join(' | ') +
      ' |',
  ),
  '',
  '**Question absente avant décision** · ' + list(totals.filter((x) => !x.quantity.before).map(label)) + '.',
  '',
  '**Question ouverte avant le geste sans commande liée dans le registre** · ' +
    list(totals.filter((x) => x.quantity.before && !x.quantity.executed).map(label)) +
    '.',
  '',
  '**Commandes liées sans comparaison** · ' +
    list(totals.filter((x) => x.quantity.executed && !x.quantity.compared).map(label)) +
    '.',
  '',
  '## Quand le choix change',
  '',
  'À connaissances conservées dans la décision enregistrée, le moteur compare la commande émise à son alternative locale. La partie suit uniquement la première. Il faut une expérience distincte pour savoir comment finirait l’autre trajet.',
  '',
  '| Cohérence retirée | Jeux où le choix change | Premier écart enregistré |',
  '|---|---|---|',
  ...totals
    .filter((t) => t.quantity.decisive > 0)
    .map((t) => {
      const d = comparisons.find((x) => x.changed.includes(t.id));
      return (
        '| ' +
        [
          label(t),
          list(t.seen.decisive),
          d.code +
            ' L' +
            d.level +
            ', geste ' +
            d.order +
            ' du parcours, ' +
            d.chosen +
            ' devient ' +
            d.cut[t.id],
        ].join(' | ') +
        ' |'
      );
    }),
  '',
  '## Les 32 principes',
  '',
  'Chaque ligne compte les jeux dont un [calcul suivi](calculs.json) a été appelé, puis le nombre de gestes concernés, avec une colonne réservée aux préparations où au moins une question s’ouvre à la même source. Un appel peut conclure à une absence de preuve. La dernière colonne est le test à exiger pour chaque principe, indépendamment du nombre d’appels.',
  '',
  '| Principe | Jeux | Avant le geste | Au retour | Gestes | Avec question avant | Test à exiger |',
  '|---|---:|---:|---:|---:|---:|---|',
  ...shared.map(
    (t, i) =>
      '| ' +
      [
        label(t),
        t.seen.active.length,
        t.seen.before.length,
        t.seen.after.length,
        t.quantity.active,
        t.quantity.joint,
        inv.principles[i].test,
      ].join(' | ') +
      ' |',
  ),
  '',
  '**Calculs non rencontrés** · ' + list(shared.filter((x) => !x.quantity.active).map(label)) + '.',
  '',
  'P28 est consulté aussi quand un plan s’achève normalement. Sur ' +
    r.scheduled +
    ' retours où un geste restait prévu, ' +
    r.broke +
    ' présentent une demande de clôture, un écart ou une limite hors changement de niveau. ' +
    r.creditStops +
    ' rencontrent une frontière de niveau.',
  '',
  'Les [compléments locaux](complements.json) sur SS10, SS11 et PRSM sont hors des ' +
    r.measured +
    ' jeux et des totaux ci-dessus.',
  '',
];
const report = lines.join('\n');
if (process.argv.includes('--save')) writeFileSync(data('BILAN.md'), report);
else if (readFileSync(data('BILAN.md'), 'utf8').replaceAll('\r', '') !== report)
  throw new Error('Bilan non actualisé');
