# AN625–636 · Analogie fonctionnelle et chaînes causales

**11 premiers niveaux sur 137 contre 10 avec le témoin AN624.** ELAS passe dans les deux séries. Le détecteur de cycle sans mémoire gagne les mêmes niveaux. L'apport mesuré du filtre analogique est la sélectivité, avec 2 parcours modifiés au lieu de 23. Aucune victoire propre au transfert ni victoire historiquement inédite n'est établie.

[Résultats par politique](AN636.json) · [Rejeux et interventions](AN636-replay.json) · [Seconde série](AN636-replay-alt.json) · [Référence AN624](AN624-RAPPORT.md)

## Protocole

Banc natif GSA autonome, sans SIC. On reprend les commandes et le départ à froid d'AN624. Aucun étalonnage, résultat ou parcours antérieur de la famille cible n'est transmis au joueur. Trois essais de huit gestes au maximum, arrêt au premier passage. Le compteur de niveaux et les états publics sont vérifiés au rejeu. Les deux premiers essais sont identiques entre les variantes de chaque expérience. Les sondages fonctionnels et l'exploration locale utilisent des ouvertures différentes. On mesure leur coût en comparant aussi les scores absolus.

Le panel compte 102 jeux de développement, 19 de validation et 16 de confirmation. Les 35 derniers sont hors apprentissage, déjà examinés lors d'étapes précédentes. ELAS et TRIA font partie du développement et ont inspiré l'expérience après inspection des données. L'exclusion de famille limite ce que voit le joueur. Elle n'efface pas ce choix expérimental. Les diagnostics hors budget ne sont jamais utilisés pour ajuster une action dans la partie cible.

## AN625–628 · Ce qu'un geste change pour le suivant

Sur les huit sources d'AN608, [le banc](an628.mjs) conserve le préfixe et la suite d'une trajectoire gagnante. Il remplace une préparation A par X, puis la supprime. Les deux variantes doivent être exécutables jusqu'au bout et échouer. Pour B puis les gestes suivants, on garde les signes communs aux différences entre les effets avec A et ceux avec X ou sans A. La seule amplitude ne suffit pas. L'image après franchissement est exclue.

[Le capteur](../../../../../src/gsa/functional-effects.mjs) réutilise MotionTree et le contraste visuel. Il prédit avant B la boîte d'un objet qui vient de bouger, d'apparaître ou de rester en place, si son rôle est unique. La comparaison porte sur le mouvement observé. Une identité ambiguë ou perdue limite cette mesure.

1 900 gestes sources donnent 120 contrastes, dont 42 persistent sur plusieurs gestes et un seul montre une activation initiale. Les parcours se recoupent. L'effet de A peut persister directement sur C. Ce test ne démontre donc pas que B transmet cet effet à C.

## AN629–632 · Les sondages ont un coût

[Le sélecteur](../../../../../src/gsa/functional-chain.mjs) fige sa prévision avant le premier geste à partir du contexte et de la correspondance des commandes. [Le joueur](an631.mjs) compare les deux préparations. Pour engager la suite, il exige un second effet conforme ou, pour un seul effet, la bonne localisation de l'objet.

| Ouverture sur 137 jeux | Propositions | Premier contraste soutenu | Confirmées | Mêmes sondages puis local | Suite inconditionnelle | Suite vérifiée |
|---|---:|---:|---:|---:|---:|---:|
| Plusieurs effets | 98 | 6 | 0 | 7 | 5 | 7 |
| Objet prédit | 97 | 5 | 2 | 8 | 8 | 8 |

Le transfert inconditionnel de chaînes perd COMB et AS66. Les vérifications évitent ces pertes, mais le coût des sondages reste de trois ou deux réussites face aux 10 du témoin AN624. Sur 22 localisations évaluables, 13 coïncident. Le contraste et l'objet concordent ensemble sur DIMS et SKBN.

[Contrôle supplémentaire par omission](an632.mjs), hors budget. Sur 195 propositions, 191 premiers effets sont évaluables, 7 conservent un contraste compatible et 3 aussi le même type fonctionnel. Aucun contraste compatible ne dure deux gestes. Sur DIMS le bon objet répond même sans la préparation. Sur SKBN on observe une activation là où le modèle prévoyait une modification. Ces sondages restent expérimentaux.

## AN633–635 · Transférer le moment d'agir

[Essais de répétition](an633.mjs) sur les sources, 925 gestes. B est silencieuse au départ, puis active après A. Pour chaque dose de 1 à 7 répétitions de A, on observe l'état public puis l'issue avec B. [La règle](../../../../../src/gsa/phase-transfer.mjs) requiert deux cycles complets sans contradiction et une phase gagnante unique, avec deux succès et deux échecs au minimum. Deux sources satisfont le critère.

[En partie](an634.mjs), les deux premiers essais locaux servent à identifier A et B d'après les effets observés, le type de commande et la réapparition du même état visible. La correction locale AN624 reste prioritaire. Au troisième essai, le retour à l'état suivant le premier A donne la période cible. On ajuste la phase gagnante au rapport des périodes et on vérifie la suite des états avant chaque geste. Ici les deux sources gagnent en fin de cycle. Les autres phases n'ont pas reçu de validation inter-jeux. Une récurrence visible peut masquer des états internes différents.

| Variante | Série initiale | Seconde série | Réserve sur 35 | Parcours changés par série |
|---|---:|---:|---:|---:|
| Témoin AN624 avec correction | 10 | 10 | 5 | 0 |
| B immédiate puis exploration | 10 | 10 | 5 | 2 |
| Nombre de répétitions de la source | 9 | 9 | 5 | 2 |
| Phase décalée d'un geste | 9 | 9 | 5 | 2 |
| Cycle local sans source | 11 | 11 | 5 | 23 |
| Cycle local filtré par types, rétrospectif | 11 | 11 | 5 | 4 |
| Phase par analogie | 11 | 11 | 5 | 2 |

Chaque action et chaque état du témoin correspondent aux traces avec correction d'AN622 et AN623. La variante analogique gagne ELAS et conserve AS66, COMB, FITE, GRAV, LS19, ONDE, POLA, REGN, SPOR et TRIA. Les deux variantes à 9 perdent TRIA. Le changement de semence modifie 108 menus et 6 états initiaux. Les ouvertures d'ELAS et TRIA restent les mêmes. Ces répétitions ne constituent pas 274 jeux indépendants.

## AN636 · Ce que l'analogie apporte

Le témoin sans source choisit les mêmes rôles locaux possibles, sans lire AN633, puis vise la fin de cycle. Sur 3 172 gestes par série pour chacune des deux politiques, 68 décisions diffèrent du choix spontané au même instant avec cette règle locale, 10 avec l'analogie. Le témoin AN624 exécute 3 170 gestes. Il n'y a donc pas d'économie de gestes démontrée. Un filtre construit après observation qui exige une commande non directionnelle hors pointage suivie d’une direction ramène déjà les changements à 4 jeux et 18 décisions. Ce dernier comptage réutilise les trajectoires natives existantes.

[Rejeu indépendant](an636-replay.mjs) de 23 parcours gagnants distincts dans la première série, 13 dans la seconde, toutes variantes évaluées dans chaque série confondues. Les contrôles suivants reprennent chaque dose de 0 à 7, avec arrêt après A ou essai de chaque commande finale du menu. Ce sont des indices locaux, absents des règles.

- **ELAS** reçoit une règle de période 2 de TRIA et mesure 3. Six préparations puis la commande 0 franchissent le niveau. Sur les neuf commandes, seule la 0 réussit, après trois ou six préparations. Le joueur consomme un cycle supplémentaire pour identifier la période.
- **TRIA** reçoit une règle de période 3 d'ELAS et mesure 2. Quatre préparations puis la commande 2 gagnent. Parmi huit commandes, la 2 gagne aux doses 2, 4, 6 et la 3 aux doses 1, 3, 5, 7. La commande retenue est donc suffisante à certaines phases, sans être indispensable à la victoire.

Dans les deux jeux, la préparation seule et les commandes seules échouent. Les conclusions concernent ces menus, ces doses et ces départs. Aucun mécanisme ne consulte un nom de jeu. Le banc exerce réellement ces choix dans le simulateur natif. Le joueur général et la campagne de 923 niveaux restent inchangés.

## Reproduction

Node 24 depuis ce dossier. Les 455 tests d'intégration passent, sans omission. Un processus par semence. Sans `--write` les scripts contrôlent les reçus. [Agrégateur](an636.mjs) et [tests](an636.test.mjs).

```powershell
foreach ($i in 0..2) { node an628.mjs --part=$i }
foreach ($i in 0..2) {
  node an631.mjs --part=$i
  node an631.mjs --part=$i --role
  node an632.mjs --part=$i
}
node an633.mjs
foreach ($i in 0..2) {
  node an634.mjs --part=$i
  node an634.mjs --part=$i --replicate
  node an634.mjs --part=$i --cycle-only
  node an634.mjs --part=$i --cycle-only --replicate
}
node an636-replay.mjs
node an636-replay.mjs --replicate
node an636.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN637–648 proposés. Figer le protocole avant de consulter les résultats. Comparer au cycle local et au filtre de types. Conserver plusieurs couples commande–phase, prédire quand une autre commande prend le relais et tester une substitution de B à préfixe A fixé pour isoler son effet sur C. Chercher des sources où la réussite se situe ailleurs qu'en fin de cycle. Évaluer séparément les jeux hors développement et réserver de nouveaux univers non consultés pour une confirmation indépendante. Exiger un gain face aux deux témoins avant toute attribution au transfert.
