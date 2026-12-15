import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8').replaceAll('\r', '');
const data = (p) => JSON.parse(read(p + '.json'));
const write = (name, body) => writeFileSync(new URL(name, import.meta.url), body.trimEnd() + '\n');
const catalog = data('../rs04/catalogue'),
  witnesses = data('../rs07d/temoins').witnesses;
const wide = data('../rs06m/resultats').rules,
  local = data('../rs09g/comparaison').matrix;
const withdrawals = data('../rs09i/retraits');
const actual = data('parcours').impact.counts,
  control = data('retraits');
const examples = read('../rs07d/README.md')
  .split('\n')
  .filter((l) => /^\| C\d\d · /.test(l))
  .map((l) => l.split('|').map((c) => c.trim()));
const matrix = read('../rs05k7/operations.md').split('## Calculs partagés');
assert.equal(matrix.length, 2);
const shared = (m) =>
  m
    .split('\n')
    .filter((l) => /^\| P\d\d · /.test(l))
    .map((l) => l.split('|')[1].trim());
const operations = matrix
  .flatMap((m, i) => shared(m).map((n) => ({ id: n.slice(0, 3), name: n.slice(6), shared: i === 1 })))
  .sort((a, b) => a.id.localeCompare(b.id));
const trials = read('questions.csv')
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [, id, ids, text] = line.match(/^(P\d\d),([^,]+),(.+)$/);
    return { id, rules: ids.split(' '), test: JSON.parse(text) };
  });
const numbers = (p, n) => Array.from({ length: n }, (_, i) => p + String(i + 1).padStart(2, '0'));
const handlers = numbers('P', 32),
  ids = numbers('C', 28);
assert.deepEqual(
  operations.map((t) => t.id),
  handlers,
);
assert.deepEqual(
  trials.map((t) => t.id),
  handlers,
);
assert.deepEqual([...new Set(trials.flatMap((t) => t.rules))].sort(), ids);
for (const table of [catalog, wide, local])
  assert.deepEqual(
    table.map((t) => t.id),
    ids,
  );
assert.equal(examples.length, 28);
let cuts = 0;
const coherences = catalog.map(({ id, nom, minimum, concurrent, verification }, i) => {
  const { question: q } = witnesses[i],
    old = wide[i],
    recent = local[i];
  assert.equal(id, q.id);
  const terms = q.evidence.map((f) => f.terms);
  assert.deepEqual(expectationFor(id, q.source, ...terms), q);
  for (const k of terms.keys()) {
    assert.equal(expectationFor(id, q.source, ...terms.filter((_, j) => k !== j)), undefined);
    cuts++;
  }
  assert.ok(examples[i][1].startsWith(id));
  const changes = withdrawals.filter(
    (x) =>
      x.rule === id &&
      x.legal &&
      withdrawals.some(
        (b) =>
          b.rule === null &&
          b.legal &&
          b.v === x.v &&
          b.ref === x.ref &&
          JSON.stringify(b.action) !== JSON.stringify(x.action),
      ),
  ).length;
  return {
    id,
    nom,
    minimum,
    concurrent,
    verification,
    example: examples[i][2],
    facts: terms,
    formalCuts: terms.length,
    history111: {
      consulted: old.readGames,
      proposed: old.proposedGames,
      executed: old.executedGames,
      compared: old.comparedGames,
      changed: old.decisiveGames,
    },
    panel7: { opened: recent.opened.games, proposed: recent.proposed.games },
    localChangeI: changes,
    ss13J: {
      interventions: actual[id].executed,
      choices: control.flatMap((t) => {
        const choice = t.choices.find((c) => c.id === id);
        if (!choice) return [];
        return [
          { variant: t.v, changed: JSON.stringify(choice.action) !== JSON.stringify(t.choices[0].action) },
        ];
      }),
    },
    planned: trials.filter((t) => t.rules.includes(id)).map((t) => t.id),
  };
});
assert.equal(cuts, 75);
const principles = operations.map((r, i) => ({ ...r, ...trials[i] }));
const count = (criterion) => coherences.filter(criterion).length;
const n = principles.filter((t) => t.shared).length;
const lines = [
  '# Les 28 cohérences présupposées et les 32 principes',
  '',
  '[Conditions et témoins](../rs07d/README.md) · [111 jeux](../rs06m/README.md) · [Sept parcours](../rs09g/README.md) · [Retraits locaux](../rs09i/README.md) · [Tests proposés](questions.csv) · [Faits détaillés](inventaire.json)',
  '',
  'La BCA ouvre une question dès que les relations minimales sont visibles. Une occurrence ne vaut ni confirmation ni preuve de son influence. Les principes décrivent des opérations que le moteur peut exercer sur ces questions.',
  '',
  '## Cohérences',
  '',
  '- ' +
    coherences.length +
    ' témoins reproduits et ' +
    cuts +
    ' retraits de prémisse. Plusieurs versions, y compris des observations guidées. Le retrait vérifie le minimum du témoin fourni.',
  '- Sur les 111 jeux de 06M, ' +
    count((t) => t.history111.executed) +
    ' cohérences reliées à une exécution et ' +
    count((t) => t.history111.changed) +
    ' reliées à une différence de commande par retrait.',
  '- Sur les sept parcours de 09G, ' +
    count((t) => t.panel7.opened.length) +
    ' cohérences ouvertes et ' +
    count((t) => t.panel7.proposed.length) +
    ' reconnues dans une proposition. Les absentes sont ' +
    coherences
      .filter((t) => !t.panel7.opened.length)
      .map((t) => t.id)
      .join(', ') +
    '.',
  '- Sur la décision de 09I, ' +
    count((t) => t.localChangeI) +
    ' retraits changent le choix de la famille sur les trois présentations du même niveau. Le crédit sans chaque cohérence reste à mesurer.',
  '',
  'Les trois premières colonnes chiffrées donnent des nombres de jeux. Pour 06M, il s’agit de commandes différentes lors du retrait. Pour 09G, il s’agit de questions ouvertes puis de propositions identifiées. La colonne 09I compte les présentations modifiées. Le contrôle de 09J ajoute les interventions réellement suivies sur SS13 L5 et les changements du premier choix du lecteur après retrait local sur trois présentations. Un tiret indique une absence de mesure dans ce périmètre. Zéro indique que le compteur du protocole est nul.',
  '',
  '| Cohérence | Condition minimale | Exemple | 06M · choix /111 | 09G · ouverture /7 | 09G · offre /7 | 09I · choix /3 | 09J · gestes /38 | 09J · choix /3 |',
  '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...coherences.map(
    (t) =>
      '| ' +
      [
        t.id + ' · ' + t.nom,
        t.minimum,
        t.example,
        t.history111.compared ? t.history111.changed : '—',
        t.panel7.opened.length,
        t.panel7.proposed.length,
        t.localChangeI || '—',
        t.ss13J.interventions,
        t.ss13J.choices.length ? t.ss13J.choices.filter((c) => c.changed).length : '—',
      ].join(' | ') +
      ' |',
  ),
  '',
  '## Principes',
  '',
  '**' +
    n +
    ' sur 32** disposent d’un calcul classé partagé dans la [revue des opérations](../rs05k7/operations.md). Les associations ci-dessous sont des expériences proposées. Le partage du calcul ne suffit pas à établir son effet sur une décision.',
  '',
  '| Principe | Calcul partagé | Cohérences à éprouver | Épreuve discriminante |',
  '| --- | --- | --- | --- |',
  ...principles.map(
    (t) =>
      '| ' +
      [t.id + ' · ' + t.name, t.shared ? 'oui' : 'ouvert', t.rules.join(', '), t.test].join(' | ') +
      ' |',
  ),
  '',
  '## Résultats après 09J',
  '',
  '- [09K · C15, C13 et P02](../rs09k/README.md) · Sur GMAP, RLAI et RSRV, 13 décisions à explications multiples et 100 options vérifiées. Dix gestes accompagnés par C15. Sur RSRV L3, un accord local est écarté faute de suite sélectionnable. Les trois jeux restent à 18 crédits en 103 gestes. Les colonnes du tableau des cohérences conservent leurs périmètres historiques.',
  '- [09L · C12, P21 et P22](../rs09l/README.md) · Sur SIGN et SMLP, 47 préparations puis huit interventions datées à parcours inchangés. En retirant la seconde occurrence sur SIGN, le geste 132 change et L4 atteint son plafond. P22 rejoint les calculs partagés.',
  '- [09M · P21, P22 et limite de C12](../rs09m/README.md) · Les décisions sur le temps d’un détour s’étendent aux commandes de durée variable. EVAS conserve ses 86 gestes, les 14 clics chronométrés passent sous six décisions. La projection d’une phase seule ne justifie aucun crédit pour C12.',
  '- [09N · C16, C13 et P23](../rs09n/README.md) · Sur GARE, 21 attentes de réciprocité, quatre testables, trois éprouvées et aucun choix modifié. Le retrait de C16 ou de C13 change le choix dans trois dispositions construites à effort égal.',
  '- [09O · P23 et C13](../rs09o/README.md) · FUIT conserve ses six niveaux en 182 gestes contre 190. La préférence pour un test séparant les prédictions au geste 12 économise huit gestes au premier niveau. Sur 37 réponses comparables, 30 admettent les deux modèles et deux restent ambiguës.',
  '- [09P · C17 et P04](../rs09p/README.md) · REGN donne six retours compatibles et trois répétitions probantes. SKBN ramène trois fois le personnage sans rétablir les charges. Seule la preuve de la commande testée est réutilisable.',
  '- [09Q · P13, C04 et C18](../rs09q/README.md) · SB26 conserve ses 124 gestes en 44 décisions. Sans la conservation de la marque ou sans la compensation, les dix séries se limitent chacune au premier clic. RECR reprend le même calcul de réserve sur 39 décisions et reproduit le classement antérieur.',
  '- [09R · P26 et C13](../rs09r/README.md) · FUIT conserve le modèle conditionnel après un désaccord. Le geste 24 change, 16 décisions au lieu de 19 et cinq écarts au lieu de sept en 40 gestes. Retirer la justification retrouve le parcours de 09O. Sur GARE trois réponses sont départagées, 18 restent sans essai.',
  '- [09S · P09 et P19](../rs09s/README.md) · 107 réceptions observées, 96 départs vérifiés et 11 quotas illisibles sur trois jeux. C11 et C24 soutiennent chacun les 80 continuations de SB26 pour les mêmes dix séries. Six crédits de COLM ont aussi un témoin de réception distinct.',
  '- [09T · P05 et C15](../rs09t/README.md) · Sur 13 gestes communs, dix questions C15 et toujours une lecture de départ. Dans les grilles, 27 retraits sur 192 changent la justification d’un réemploi. Quatorze duplications auraient gonflé le compteur antérieur sur des décisions distinctes.',
  '- [09U · P29, C08 et C25](../rs09u/README.md) · SS10 L2 garde la sortie directe. Sur SS15 L4 les quatre relâchements sont suivis de quatre fermetures. Les deux lectures nécessaires à chaque rôle sont contrôlées avant transfert.',
  '- [09V · P11, C07 et C14](../rs09v/README.md) · Les preuves de chaque paire doivent admettre une même affectation. 65 groupes observés sur SMLP et HDLE, 15 déplacements collectifs reliés aux prises de la même série. Les 328 210 cas construits concordent avec l’énumération.',
  '- [09W · P16, C27, C10 et C18](../rs09w/README.md) · 52 corrections portent sur des acquis identifiés. 22 prévoient un emprunt. En regroupant les réévaluations, six rétablissements sont visibles et quatre restent à vérifier à une frontière.',
  '- [09X · P10, C11 et C28](../rs09x/README.md) · Les dix pertes temporaires de 09W sont observées puis réparées à échéance, dont quatre sur une image finale. Vingt décisions réutilisent les deux sources de création. Trente variantes physiques isolent le rôle local et la réussite globale.',
  '- [09Y · P12, C21, C28 et C09](../rs09y/README.md) · Six libérations et cinq arrivées mesurées, dont une après deux libérations. À 71 gestes VOIS L6 passe de cinq pertes à une, de 14 sélections à dix, mais de 16 décisions à 24.',
  '- [09Z · P31, C10 et C24](../rs09z/README.md) · VOIS garde ses 196 gestes avec 61 décisions contre 74. SS08 et SS09 séparent les premières mesures des répétitions. SS09 change trois commandes en L1 et reconnaît une arrivée utile au dernier geste de L8.',
  '- [10A · P20 et C13](../rs10a/README.md) · DICO conserve 6 niveaux en 52 gestes. Retirer le contraste bloque au cinquième après 212 gestes. Sur RLAI et RSRV, cinq départs perdent une garantie de suite commune ou adaptative sans changer le premier geste.',
  '- [10B · P03, C01 et C03](../rs10b/README.md) · CLRS et R11L conservent douze niveaux. Le retrait de C01 bloque le premier niveau des deux jeux et celui de C03 bloque le départ de R11L. HDLE distingue le motif fixe au geste 140.',
  '- [10C · P07, C13, C24 et C25](../rs10c/README.md) · Vingt reprises s’appuient sur 41 observations. Dans les contrôles, l’oubli de la réponse entraîne 17 échecs sur 19 salles et fait répéter le retrait sur SS10 L2.',
  '- [10D · P27, C17 et C24](../rs10d/README.md) · Les 622 arbitrages retrouvent les coûts et décisions de la règle directe informée. Les 20 annulations sont confirmées dans le service, ainsi que les deux retraits. Dans SS10 le trajet de réparation remplace le retour si la preuve manque.',
  '- [10E · P24 et C12](../rs10e/README.md) · À rythme identique le retrait de la phase arrête SIGN en L4 et SMLP en L5. Avec la phase, les douze niveaux gardent leurs 330 gestes.',
  '- [10F · P25, C11 et C24](../rs10f/README.md) · Les 75 lectures qualifiées relient 25 placements et 69 contributions antérieures à leurs origines. Le retrait d’une preuve coûte cinq gestes à MOTO et bloque WEAV L2 dans son budget.',
  '- [10G · Table des 28 cohérences et des 32 principes](../rs10g/BILAN.md) · 111 jeux et 720 crédits en 19 558 gestes. 25 ouvertures avant décision, 10 cohérences liées, 5 sensibles aux retraits. 30 calculs observés. Les colonnes historiques de 06M sont conservées.',
  '- [10H · C08, C25, C13 et P32](../rs10h/README.md) · SS10 L2 coûte 61 gestes avec les appuis vérifiés et 85 en retirant le lien de C25 pendant la comparaison. P07 conserve la fermeture après une annulation. Deux changements de vue conservent le coût de 61.',
  '- [10I · C08, C25, C13 et P15](../rs10i/README.md) · Une ouverture reste-t-elle nécessaire après la libération de son appui ? SS05 conserve huit crédits. Le retrait du lien en miroir coûte le premier crédit.',
  '- [10J · C04, C26, C17, P13, P27 et P07](../rs10j/README.md) · Préserver les possibilités après une transformation. Coût mesuré de la direction réemployée à undo égal sur trois variantes de SS05.',
  '- [10K · C01, C10, C13, C24, C27 et P05, P16, P20](../rs10k/README.md) · PRSM, six crédits en 28 gestes. L’absence de comparaison informative en coûte deux. Le retrait d’une preuve dans les réponses du L1 en coûte six.',
  '- [10L · C01, C11, C24 et P08, P26](../rs10l/README.md) · PRSM garde un accès sans lecture et une lecture sans accès. Les deux preuves modifient les commandes. 26 gestes contre 28.',
  '- [10M · C07, C14, C23 et C26](../rs10m/README.md) · SMLP L2 de 28 à 3 gestes. Deux décisions changent si une contribution, la synchronisation ou le lien du passage perd sa preuve.',
  '- [10N · C06, C19 et C05](../rs10n/README.md) · P11 remplace la recherche spécialisée de deux lecteurs. P06 et P14 distinguent vacance, réemploi et rétablissement. HANO 4 en 60, trois vues, 180 retours. À budget complet la préférence raccourcit le calcul sans changer le geste.',
  '- [10O · C21, C26, C28, C24, C01 et C03](../rs10o/README.md) · P17 suit chaque usage jusqu’à confirmation ou expiration. C01 et C03 retrouvent un cadre plus grand que la zone transférée. KEYD, 6 crédits en 153 gestes sur trois vues. Après échange des axes, 2 puis 6 crédits.',
  '- [10P · C09, C20, C21, C24 et C28](../rs10p/README.md) · HOLE, 6 crédits en 78 clics. Sur les 28 transferts de la vue ordinaire, retirer C20, C24 ou la preuve raccourcit chaque série. C09 vérifie la possibilité créée. Les cinq régions satisfaites en même temps ne reçoivent aucun clic.',
  '- [10Q · C01, C03, C20 et C24](../rs10q/README.md) · Un même contour active le transfert dans deux familles. Sur GARE les huit retraits du masque changent le point essayé, les deux reflets butent encore au L1.',
  '- [10R · C13, C15, P20 et P32](../rs10r/README.md) · Dans 17 essais sur GARE, 8 commandes différentes à état égal. Les deux reflets passent de zéro à six niveaux. Une transposition réservée se bloque au troisième.',
  '- [10S · C05, C01, C24 et C16](../rs10s/README.md) · 160 lectures suspendues sans C05, dont 16 transferts suspendus également sans C01 ou C24. Les dix épreuves de réponse ont une seule commande admissible.',
  '- [10T · Les 28 présuppositions](../rs10t/README.md) · 27 ouvertes avant une commande sur 75 jeux, 21 rattachées à des gestes et 20 avec une conséquence sur une proposition lors des retraits locaux.',
  '',
  'La séparation des phases de P09 est mesurée sur [09J](README.md). Les dossiers de chaque étape précisent les contrôles et les limites du transfert.',
];
write('INVENTAIRE.md', lines.join('\n'));
write('inventaire.json', JSON.stringify({ coherences, principles }, null, 2));
console.log({ cuts, coherences: coherences.length, principles: principles.length, shared: n });
