# AN649–660 · Quand changer d'action et où intervenir

**16 premiers niveaux sur 137 avec les points détectés par Logos, 12 avec le menu historique.** Les quatre gains sont AMZE, DICO, RSRV et TICT. Aucun niveau perdu. **AMZE est le premier gain propre à l'analogie dans ce protocole.** À candidats et budget égaux, les témoins échouent. Retirer les exemples de PIPE ou masquer la réponse au clic précédent entraîne la perte de ce niveau.

[Critères initiaux](AN649-PLAN.md) · [Politiques figées](AN655-PLAN.md) · [Comparaisons](AN658.json) · [Attribution](AN660.json)

## AN649 · Cadre de la comparaison

Banc natif GSA sans appel au joueur SIC. Le niveau 1 de chacun des 137 jeux est abordé avec trois essais de huit gestes au maximum, arrêt au premier passage. Les deux premiers essais sont communs. [Le contrôle](an658.mjs) vérifie les actions et les états de référence contre [AN648](AN648-RAPPORT.md). Une seule variante est utilisée par partie. Il n'y a pas de sélection après coup de la meilleure trajectoire par jeu.

Les deux semences donnent les mêmes scores. Elles modifient six ouvertures et 108 menus historiques. Le troisième essai gagnant d'AMZE est identique dans les deux séries. Ce sont deux reproductions sur ce jeu, sans indépendance statistique. Les 35 jeux hors apprentissage étaient déjà connus du projet. AMZE appartient à la validation, TICT à la confirmation, RSRV à la validation et DICO au développement. La famille de chaque cible est exclue avant la sélection des exemples.

## AN650–652 · Déclencher sur un événement

[AN650](an650.mjs) utilise quatre couples de commandes issus de trois jeux de développement. Après un éventuel préfixe, répéter A puis essayer B, avec un plafond de huit gestes. Sur 208 essais et 1 130 gestes diagnostiques, le [module](../../../../../src/gsa/functional-trigger.mjs) cherche une conjonction d'un ou deux faits qui sépare les passages des échecs. Il réutilise MotionTree, le capteur causal et le constructeur de conditions locales. Les prédicats ne reçoivent ni compteur, ni couleur absolue, ni coordonnées.

- Sur **SP80**, basculer quand le rapprochement détecté vient de cesser. Le signal arrive après trois ou quatre préparations selon le départ. La relation concerne le mouvement visible. L'identité des deux objets responsables reste à établir.
- Sur **TRIA**, un rapprochement accompagné de l'apparition d'une couleur distingue les états favorables pour une commande.
- Abstention sur ELAS et pour la seconde commande de TRIA.

[Validation par préfixe retiré](AN652.json). Pour chaque couple, toutes les durées d'un même préfixe sont retirées ensemble. Une règle se dégage dans 17 cas sur 34. Sur les 104 essais correspondants, aucune erreur de classement et 17 premières bascules gagnantes. Ces résultats portent sur le même univers que l'apprentissage. En transfert hors famille, 16 jeux reçoivent une règle et trois bascules sont exécutées, sur CGWL, SNAR et ESCT. **Aucun gain avec le menu historique.**

Pour les dix retours A B A d'AN648, neuf reproduisent une réponse compatible avec celle du premier A. Sur DIM3, le premier A modifiait 71 cellules et le retour aucune. Ce contrôle indique quand la réponse diverge. Il ne suffit pas à prédire la victoire.

## AN653–655 · Transfert d'un choix de point

[Extraction](an653.py) des parties GSA autonomes de développement archivées avant ces lots. [Rejeu](an653.mjs) des démonstrations exclusivement pointées, après retrait des gestes sans changement enregistré. Les 45 trajectoires de dix jeux, neuf familles, passent à nouveau dans le simulateur. Sur 505 commandes, 460 ont pu être associées à un centre d'objet avec une tolérance d'une cellule par axe. Les jeux de validation et de confirmation sont absents de cette bibliothèque.

Le [classement](../../../../../src/gsa/interaction-conditions.mjs) reconstruit jusqu'à 96 centres de composantes Logos par image. Il décrit les proportions, les voisins, les alignements, les positions relatives et les effets proches du clic précédent. Chaque famille fournit son exemple le plus proche du candidat. Le score à minimiser additionne la distance du premier et la moitié de celle du deuxième. Les distances sont des écarts absolus moyens sur la forme et, dès le deuxième geste, le contexte. Aucune suite de coordonnées de la source n'est rejouée dans la cible.

[Le joueur expérimental](an656.mjs) garde les priorités précédentes. Il ouvre le pointage au troisième essai dans 78 jeux sans correction, cycle, retour ou préparation géométrique prioritaire. Après chaque geste il recalcule les centres et écarte les points restés sans effet. Tous les témoins de pointage disposent de la même perception. Une modification de la trajectoire peut ensuite changer les centres visibles.

## AN656–658 · Résultats appariés

| Politique | Série 1 sur 137 | Série 2 sur 137 | Hors apprentissage sur 35 |
|---|---:|---:|---:|
| AN648 | 12 | 12 | 5 |
| Déclenchements fonctionnels, menu historique | 12 | 12 | 5 |
| Centres Logos et parcours géométrique local | 14 | 14 | 6 |
| Répétition locale tant que l'image change | 13 | 13 | 6 |
| Forme seule | 12 | 12 | 5 |
| Chacune des durées fixes de 1 à 7 | 12 | 12 | 5 |
| Conditions inversées | 15 | 15 | 7 |
| Déclenchements et pointage par analogie | **16** | **16** | **8** |

La politique complète change 88 trajectoires et exécute 3 144 gestes contre 3 168 pour AN648. Elle conserve AS66, COMB, ELAS, FITE, GRAV, LS19, ONDE, POLA, REGN, SP80, SPOR et TRIA. Les deux gains DICO et TICT sont également obtenus par le parcours géométrique. Les conditions inversées gagnent aussi RSRV et DICO, ainsi que RLAI que la politique principale manque. Ce dernier résultat empêche d'interpréter le score agrégé comme une domination systématique.

## AN659–660 · Pourquoi attribuer AMZE à l'analogie

[Rejeux et substitutions](AN659.json) · [Masquages](AN659B.json) · [Retraits ciblés](AN659C.json) · [Seconde série](AN659-alt.json) · [Masquages répliqués](AN659B-alt.json) · [Retraits répliqués](AN659C-alt.json)

Sur AMZE, les deux premiers essais consomment 16 gestes. Le troisième gagne en six clics, soit 22 gestes au total. Les clics 2 à 5 étaient absents du menu initial de quatre commandes. L'élargissement des choix est donc important. Seul le classement fonctionnel gagne parmi les témoins testés avec ces nouveaux choix.

| Clic | Point observé | Cellules modifiées | Effet du retrait isolé du clic |
|---|---|---:|---|
| 1 | (43, 19) | 4 | Passage conservé |
| 2 | (19, 31) | 343 | Échec |
| 3 | (43, 31) | 351 | Échec |
| 4 | (19, 43) | 4 | Passage conservé |
| 5 | (31, 43) | 4 | Passage conservé |
| 6 | (43, 43) | Passage natif | Échec |

- **Source.** Retirer PIPE fait échouer la partie. Les démonstrations de PIPE seules suffisent. Retirer PIPE uniquement au choix 1, 2 ou 3 fait échouer le reste de la politique. Retirer PIPE lors d'un seul des trois derniers choix laisse la réussite intacte. Retirer un seul de ses six niveaux conserve le gain, mais réintroduire un seul niveau parmi les autres sources ne le rétablit pas.
- **Condition.** Sans les trois indicateurs de réponse visuelle, le premier point est répété huit fois et la partie échoue. Sans les relations au dernier point, échec également. Masquer seulement la répétition et la visite antérieure conserve la solution.
- **Gestes.** Aucune des 23 substitutions au clic 2 ni des 25 au clic 6 ne gagne en gardant la suite fixe. Au clic 3, une substitution sur 25 réussit. Les 63 sous-séquences non vides ont été essayées. Huit gagnent, dont la plus courte conserve uniquement les clics 2, 3 et 6. Cette réduction est diagnostique et n'entre pas dans le score. Supprimer un clic dans une suite déjà fixée diffère de retirer la connaissance qui détermine les choix ultérieurs.
- **Portée.** Les 32 tirages de points supplémentaires échouent sur AMZE. Ils sont réutilisés dans l'autre série. Ce contrôle exploratoire n'exclut pas une autre stratégie locale. Le résultat établit une dépendance du joueur testé à des exemples inter-jeux et à des relations observables. Il n'établit ni une identité des lois de PIPE et AMZE, ni l'impossibilité de résoudre AMZE autrement.

Le [verdict automatique](an660.mjs) recoupe les témoins, les retraits de famille, les masquages, les substitutions et les deux séries. Les [rejeux](an659.mjs) vérifient les états et le compteur natif de 22 parcours gagnants distincts par série, toutes variantes confondues. Les 669 substitutions par série sur les quatre gains ont lieu après notation.

## Reproduction

Node 24 depuis ce dossier. Les reçus sont vérifiés sans `--write`. Le script Python de projection des archives nécessite le commit 0d7673e8 dans l'historique local. Les données projetées sont versionnées. [464 tests d'intégration réussis, dont quatre contrôles de ces lots](an660.test.mjs). Le joueur général et la campagne des 923 niveaux restent inchangés.

```powershell
node an650.mjs
node an652.mjs
python an653.py
node an653.mjs
foreach ($i in 0..2) {
  node an656.mjs --part=$i
  node an656.mjs --part=$i --replicate
}
node an658.mjs
foreach ($name in 'an659','an659b','an659c') {
  node "$name.mjs"
  node "$name.mjs" --replicate
}
node an660.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN661–672 proposés. Distinguer les gestes qui changent la décision des gestes physiquement indispensables. Apprendre à supprimer les gestes superflus en ligne et tester la prédiction du prochain effet avant le clic. Construire un arbitre entre parcours géométrique, transfert et conditions concurrentes, en signalant RLAI comme contre-exemple déjà examiné en validation. Conserver les témoins à menu égal, chercher une deuxième attribution indépendante et tester des ouvertures inédites avant intégration au joueur général.
