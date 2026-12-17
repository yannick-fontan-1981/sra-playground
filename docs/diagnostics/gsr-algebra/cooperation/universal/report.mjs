// Reproduce the French ledger from one execution. The inventory's example
// is a target question, not evidence that this exact scenario was solved.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const axes = {
  correctness: 'Correction',
  autonomy: 'Autonomie',
  influence: 'Influence',
  transfer: 'Transfert',
  robustness: 'Robustesse',
};
const marks = { positive: '+', negative: '−', inconclusive: '?', untested: '·' };
const scopes = { native: 'joueur', isolated: 'isolé', simulation: 'simulation', control: 'contrôle' };
const axisKeys = Object.keys(axes);
const focus = [
  ['Analogie inter-univers', 'O AA AB'],
  ['Analogie et généralisation', 'O'],
  ['Mémoire des cas', 'AA'],
  ['Mémoire des méthodes', 'AB'],
  ['Construction du monde observé', 'B C D H I'],
  ['Explication et expérience', 'J K L M T'],
  ['Réorganisation du modèle', 'V'],
  ['Métacognition', 'W'],
];
const next = {
  A: 'Tester si le joueur choisit spontanément des types et des rôles qui survivent au renommage.',
  B: 'Retrouver un élément mobile au milieu de plusieurs couches en mouvement, y compris le cas non reconnu de SS05.',
  C: 'Séparer deux histoires visuellement compatibles après une occultation, avec une action qui révèle leur différence.',
  D: 'Retirer les souvenirs proches mais non pertinents et mesurer les changements de décision sous un budget identique.',
  E: 'Faire construire une preuve récursive par le joueur à partir d’observations partielles, avec un contre-exemple.',
  F: 'Vérifier en cours de partie que retirer le dernier témoin invalide seulement les conclusions qui en dépendent.',
  G: 'Comparer plusieurs contraintes de quantité et de parité sur une nouvelle représentation suggérée par le joueur.',
  H: 'Identifier les symétries qui préservent aussi les actions et la mémoire cachée avant de fusionner des états.',
  I: 'Départager une attente, une répétition et une cause à délai variable sur de nouvelles séquences.',
  J: 'Intervenir sur la condition supposée déclencher un effet distant. Vérifier que cet effet disparaît à mouvement égal.',
  K: 'Provoquer deux passés qui donnent la même image et prévoir des réponses distinctes à une troisième commande.',
  L: 'Laisser le joueur proposer les causes concurrentes et tester le coût de leur discrimination.',
  M: 'Éprouver le domaine d’une loi sur des états jamais rencontrés et conserver les contre-exemples.',
  N: 'Découvrir une nouvelle relation explicative quand aucune des relations proposées ne convient.',
  O: 'Mesurer un avantage sur une politique locale forte après exclusion de toute la famille cible.',
  P: 'Identifier le but depuis un retour terminal rare, puis vérifier une manipulation qui réfute un faux objectif.',
  Q: 'Comparer le solveur et une recherche sans contraintes sur une affectation comportant un obstacle différé.',
  R: 'Tester la coordination de plusieurs rôles quand la faisabilité change au cours du trajet.',
  S: 'Vérifier les prédictions complètes à plusieurs pas sur un nouveau mouvement de groupe. Compter aussi les abstentions.',
  T: 'Sélectionner une seule expérience réellement accessible qui départage deux méthodes au moindre coût.',
  U: 'Réutiliser une procédure sur un nouveau vocabulaire après avoir isolé ses entrées utiles et ses exceptions.',
  V: 'Exiger une nouvelle prévision précise après révision, puis revenir en arrière si une observation ancienne est perdue.',
  W: 'Répartir le budget entre perception, explication et recherche selon une panne inconnue du joueur.',
  X: 'Injecter une dépendance périmée ou une observation future et vérifier le retrait des seuls résultats concernés.',
  Y: 'Distinguer une intention supposée d’une action imposée par les règles dans un environnement à plusieurs agents.',
  Z: 'Établir pour chaque extension son domaine fini et une réponse explicite en dehors de ce domaine.',
  AA: 'Transférer une relation entre trois rôles depuis des épisodes indépendants, malgré une ressemblance trompeuse.',
  AB: 'Comparer les mêmes méthodes sur plusieurs familles réservées en comptant les expériences et le coût de consultation.',
};
function table(columns, rows) {
  return [columns, columns.map(() => '---'), ...rows].map((row) => '| ' + row.join(' | ') + ' |').join('\n');
}
const number = (i) => 'T' + String(i + 1).padStart(3, '0');
function where(ids, rows) {
  return rows.filter((r) => ids.split(' ').includes(r.family));
}
export function report(d) {
  const { rows, probes, families } = d;
  const ids = Object.keys(families);
  assert.equal(rows.length, 267);
  assert.equal(ids.length, 28);
  assert.equal(new Set(rows.map((t) => t.id)).size, rows.length);
  assert.ok(probes.every((p) => !p.error));
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.equal(createHash('sha256').update(read('../INVENTAIRE.md')).digest('hex'), d.inventoryHash);
  const lines = [];
  const add = (...p) => lines.push(...p);
  const observed = (r) => r.observations.length > 0;
  const native = (r) =>
    r.observations.some((i) => probes[i].scope === 'native' && probes[i].state === 'positive');
  const count = (rs, a, s) => rs.filter((r) => r.axes[a] === s).length;
  const positives = (rs) => axisKeys.map((a) => count(rs, a, 'positive'));
  const hist = Array.from(
    { length: 6 },
    (_, n) => rows.filter((r) => Object.values(r.axes).filter((t) => t === 'positive').length === n).length,
  );
  const headers = ['Périmètre', 'Total', 'Exercées', ...Object.values(axes), 'Joueur'];
  const overview = (tag, rs) => [
    tag,
    rs.length,
    rs.filter(observed).length,
    ...positives(rs),
    rs.filter(native).length,
  ];
  const bad = probes.filter((p) => p.state === 'negative').length;
  const missing = rows.flatMap((r) => Object.values(r.axes)).filter((v) => v === 'untested').length;
  const scoped = Object.entries(scopes).map(([k, v]) => [
    v,
    probes.filter((t) => t.scope === k).length,
    rows.filter((r) => r.observations.some((i) => probes[i].scope === k)).length,
  ]);
  const main = rows.filter(native);
  add(
    '# GSA · Suivi des 267 capacités',
    '[Bilan et mesures](README.md) · [Définitions](../INVENTAIRE.md) · [Plan des lots](../MOTEUR-UNIVERSEL.md)',
    'Révision des épreuves `' +
      d.reference.slice(0, 9) +
      '`. Le registre conserve les 267 questions de départ et leurs 28 familles. Les 28 cohérences attendues font l’objet d’un autre contrôle.',
    '**' +
      rows.filter(observed).length +
      ' questions exercées sur 267. ' +
      hist[5] +
      ' avec cinq axes positifs. ' +
      main.length +
      ' reliées à au moins une preuve positive du joueur natif dans ce relevé.** Le registre compte ' +
      probes.length +
      ' épreuves partagées. Une vérification partielle peut concerner plusieurs questions. Les conclusions restent limitées à la tâche et au budget observés.',
    '## Les deux priorités',
    table(headers, [
      ...focus.map(([tag, keys]) => overview(tag, where(keys, rows))),
      overview('Ensemble', rows),
    ]),
    'Chaque colonne d’axe compte les lignes positives. Les sous-ensembles se recoupent. Une réussite d’autonomie peut porter sur le choix d’un sous-programme en simulation. La colonne « Joueur » exige un contrôle positif dans le parcours natif. Une absence de preuve indique seulement ce que le registre n’atteste pas.',
    '## Profondeur des vérifications',
    table(['Nombre d’axes positifs', ...hist.map((v, i) => i)], [['Capacités', ...hist]]),
    table(
      ['Axe', 'Positif', 'Négatif', 'Indécis', 'Sans essai'],
      axisKeys.map((k) => [axes[k], ...Object.keys(marks).map((s) => count(rows, k, s))]),
    ),
    'Sur les 1 335 couples capacité et axe, ' +
      missing +
      ' restent sans essai. Une cellule présentant des résultats différents est classée indécise. Le registre signale aussi les ' +
      bad +
      ' épreuves négatives, même si un autre essai portant sur la même capacité réussit.',
    table(['Portée', 'Épreuves', 'Capacités concernées'], scoped),
    'Une épreuve isolée porte sur une opération. Une simulation peut utiliser des images de vrais jeux. Un contrôle compare des variantes ou éprouve un vérificateur. Le joueur natif choisit et exécute ses actions. Une même capacité peut figurer sur plusieurs lignes.',
    '## Preuves du joueur natif',
    main.length
      ? table(
          ['ID', 'Capacité', 'Axes attestés'],
          main.map((r) => [
            r.id,
            r.question,
            [
              ...new Set(
                r.observations
                  .map((i) => probes[i])
                  .filter((p) => p.scope === 'native' && p.state === 'positive')
                  .map((p) => axes[p.axis]),
              ),
            ].join(', '),
          ]),
        )
      : 'Aucun dossier de preuve native chargé.',
    '## Résultats par famille',
    table(
      [...headers, 'Négatifs', 'Indécis', 'Vides'],
      ids.map((k) => {
        const g = where(k, rows);
        return [
          ...overview('[' + k + ' · ' + families[k] + '](#famille-' + k.toLowerCase() + ')', g),
          ...['negative', 'inconclusive', 'untested'].map((state) =>
            axisKeys.reduce((n, a) => n + count(g, a, state), 0),
          ),
        ];
      }),
    ),
    'Les trois dernières colonnes comptent des cases parmi les cinq axes de chaque ligne. Aucun axe n’est exclu du calcul.',
    '## Détail par capacité',
    '**+** indice positif · **−** résultat négatif · **?** mesure indécise ou contradictoire · **·** non testé. Les références T renvoient aux expériences. Un **!** indique un résultat négatif dans au moins une expérience. Le cas de référence décrit l’épreuve visée dans l’inventaire. Il peut dépasser le fragment déjà exercé.',
  );
  for (const k of ids) {
    const entries = where(k, rows);
    assert.ok(next[k]);
    add(
      '<a id="famille-' +
        k.toLowerCase() +
        '"></a>\n\n### ' +
        k +
        ' · ' +
        families[k] +
        ' · ' +
        entries[0].lot,
      next[k],
      table(
        ['ID', 'Capacité', 'Corr.', 'Auto.', 'Infl.', 'Transf.', 'Rob.', 'Épreuves', 'Cas de référence'],
        entries.map((r) => {
          const refs = r.observations
            .map(
              (i) =>
                '[' +
                number(i) +
                '](#' +
                number(i).toLowerCase() +
                ')' +
                (probes[i].state === 'negative' ? '!' : ''),
            )
            .join(' ');
          return [r.id, r.question, ...axisKeys.map((a) => marks[r.axes[a]]), refs || '·', r.trial];
        }),
      ),
    );
  }
  add('## Épreuves partagées', 'Les intitulés techniques sont ceux des tests. Les liens ouvrent leur code.');
  const files = new Map();
  const link = (p, i) => {
    if (!files.has(p.file)) files.set(p.file, read(p.file).split('\n'));
    const line = files.get(p.file).findIndex((s) => s.includes(p.name));
    return (
      '<a id="' +
      number(i).toLowerCase() +
      '"></a>[' +
      number(i) +
      '](' +
      p.file +
      (line < 0 ? '' : '#L' + (line + 1)) +
      ')'
    );
  };
  add(
    table(
      ['ID', 'Axe', 'Portée', 'État', 'Expérience'],
      probes.map((p, i) => [
        link(p, i),
        axes[p.axis],
        scopes[p.scope],
        marks[p.state],
        p.name.replaceAll('|', '\\|'),
      ]),
    ),
  );
  add(
    '## Reproduction',
    'Exécuter `ledger.mjs registre.json` avec Node 24 depuis la racine du dépôt. Puis lancer `report.mjs registre.json sortie.md` depuis cette même racine, en précisant le chemin des scripts de ce dossier. Les épreuves natives et longues ont leurs propres entrées documentées dans le [bilan](README.md). La mesure de disponibilité statique des modules et les preuves de comportement restent séparées.',
    'Empreinte SHA-256 de l’inventaire `' + d.inventoryHash + '`.',
  );
  return lines.join('\n\n') + '\n';
}
if (import.meta.main) {
  const input = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  writeFileSync(process.argv[3], report(input));
}
