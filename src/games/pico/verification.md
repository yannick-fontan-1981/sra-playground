# Vérifier le solveur de PicoKosmos

## Résultats observés dans le lecteur

Ouvrir le [niveau 1](/?game=PICO&level=1) et passer à **SRA Agent**. Avec **Run to next level**, le lecteur a crédité le niveau 1 et sélectionné le 2 en 364 actions et 23 plans. Repartir du niveau 1 dans une nouvelle session pour chaque essai de **Solve All**. Un seul lancement doit suffire. Le compteur de niveaux et le message du jeu font foi.

Les deux parcours ci-dessous ont été exécutés dans Chrome en local à partir de la révision de travail `5f5762f82b`. La colonne Native TS utilise le portefeuille par défaut. [Experimental TS](/?game=PICO&level=1&transport=experimental) n’engage que FA2, avec ses générateurs de plans. Les coûts sont les différences du compteur d’actions entre deux crédits successifs, marches comprises.

| Niveau | Native TS | Experimental TS |
| ---: | ---: | ---: |
| 1 | 364 | 347 |
| 2 | 182 | 224 |
| 3 | 337 | 465 |
| 4 | 421 | 446 |
| 5 | 218 | 258 |
| 6 | 301 | 371 |
| 7 | 333 | 333 |
| 8 | 214 | 328 |
| 9 | 345 | 575 |
| 10 | 376 | 468 |
| 11 | 398 | 258 |
| 12 | 592 | 508 |
| 13 | 409 | 437 |
| 14 | 383 | 467 |
| 15 | 300 | 447 |
| 16 | 495 | 235 |
| 17 | 494 | 494 |
| 18 | 307 | 297 |
| 19 | 416 | 404 |
| 20 | 384 | 384 |
| **Total** | **7 269** | **7 746** |
| Plans terminés | 461 | 493 |
| Crédits | 20 | 20 |
| Message du jeu | WIN | WIN |

Le portefeuille peut rendre un autre trajet selon le premier worker qui aboutit. Aucun appel au service de résolution Go n’a été relevé. Les tests automatisés du moteur sont distincts de ces deux parcours.

## Niveau 17

`npm run gsa:check-pico -- 17 experimental` lit le plateau public, lance la voie FA2 et rejoue son plan dans le jeu avec un plafond de 600 commandes. Le [test de recherche](../../../tests/pico-event-search.mjs) distingue deux mesures. En recherche isolée, la sortie brute de FA2 comporte 838 commandes et 181 poussées. Le [raffinement générique](../../gsa/transport/refinement.ts) cherche ensuite des raccourcis dont les extrémités peuvent se raccorder au reste du plan. Dans le lecteur, le compteur expérimental est passé de 6 167 à 6 661. Le jeu a donc crédité le niveau en 494 commandes. Cette mesure n’établit aucune optimalité.

## Comparer les stratégies

La [référence Go](https://github.com/healeycodes/soksolv/tree/8664be2fd3c16f2334b25fd86a42aaf3fe57b850) est figée. Le [guide du moteur](../../gsa/transport/README.md) décrit les stratégies, leurs spécialisations et les commandes sous Node 24. Les niveaux, les plafonds, les paramètres et les empreintes attendues figurent dans le [jeu de comparaisons](../../../tests/transport-reference.json). Il n’y a aucun trajet préenregistré à fournir au moteur.

- `npm run gsa:parity` rejoue 262 recherches sur 47 profils. Les contrôles comparent les motifs d’arrêt, le travail annoncé, le stockage, la progression, les actions, les poussées et l’empreinte du trajet intégral. Ils vérifient les solutions par simulation. Les recherches courtes à 500 expansions servent à comparer les décisions. Sur l’ensemble des 262 essais, dix sont des solutions. Les trois refus du profil `macro-3` testent une configuration incompatible. Les profils `macro-5` et `macro-6` exercent ses deux variantes valides.
- Avec `--reports`, les rapports archivés de la référence servent aussi à comparer les compteurs internes et les améliorations successives. Les champs d’horloge, de mémoire physique et d’échantillonnage temporel dépendent de l’environnement. Pour une égalité de progression, les deux noms annoncés doivent atteindre le même maximum. La comparaison sur les 262 rapports de référence a rencontré 361 champs distincts et trois égalités à progression nulle, aux niveaux 11 et 13 en HF et au niveau 17 en mode de diagnostic `hub`. Une recherche interrompue n’apporte aucune preuve d’impasse.
- `npm run gsa:check-pico -- 1-20 both` vérifie le décodage public et le crédit de chaque grille en exécutant les propositions du portefeuille puis de FA2 isolé. `npm run test:transport` lance les contrôles de stratégies, de coordination, de transfert et de récupération.

Des comparaisons de développement sur 146 autres grilles ont porté sur `reverse`, `full`, `macro`, `novelty`, `pull`, `dive` et `fa2` à 500 expansions. Les 1 022 essais ont donné les mêmes résultats, trajets éventuels et compteurs de recherche déterministes. Les expériences dépendantes du temps, en particulier les appels de cibles intermédiaires et la relève des recherches, exigent de contrôler les instants des échanges pour comparer l’ordre des décisions. La course réelle entre workers n’a pas d’ordre unique. Ces grilles tierces et ces archives de développement ne font pas partie du jeu.

## Preuves, reprises et transfert

Le [contrôle des impasses](../../../tests/pico-deadlock-audit.mjs) couvre aussi les réseaux dont plusieurs ports aboutissent au même sommet. Une impasse apparente reliée à un seul voisin par deux ports opposés peut servir à inverser une charge. Une [réduction](../../gsa/close-leaves.ts) qui compterait seulement les voisins distincts pourrait supprimer cette possibilité. Un essai de développement sur 9 137 réseaux solvables avec deux à six ports a testé les huit recherches principales séparément et le portefeuille. Les chemins ont été rejoués avec un second simulateur. Cinq recherches `pull` ont demandé une extension du premier budget de 2 048 expansions. Toutes les autres ont abouti dans ce budget par voie.

Un worker receveur contrôle le périmètre, les transitions et la clôture d’une preuve. L’[historique](../../gsa/transport/proof-history.ts) permet de remettre les preuves aux recherches démarrées plus tard. Les pénalités de préférence restent distinctes des impasses établies.

Dans le [test de reprise SRA](../../../tests/pico-agent.mjs), une poussée vers la gauche au début du niveau 1 bloque une charge. L’agent demande une seule réinitialisation du niveau, puis soumet ses commandes par lots de seize au plus. En mode manuel, [Solve](control.ts) exploite aussi l’historique d’annulation. Une expiration seule ne commande aucune reprise.

Les rôles sont ceux d’un opérateur, de charges transférables et de destinations. Le [test visuel](../../../tests/pico-native-transfer.mjs) modifie l’échelle, les positions et les couleurs. Les [essais dans le moteur SRA natif](../../../tests/pico-network-agent.mjs) fournissent deux interfaces publiques synthétiques. Sur un réseau de 23 stations, les commandes renumérotées donnent 21 actions en deux décisions. Sur un réseau à six ports, cinq clics adressés atteignent le but. Les deux essais sont aussi rejoués en imposant respectivement `reverse` et `fa2` à la création du runtime. Chaque rapport mentionne uniquement la stratégie sélectionnée. Les tickets contrôlent la première commande utile, les retours physiques et les clôtures. Deux commandes indiscernables, un second opérateur ou une donnée manquante empêchent la proposition. Un contrôle modifié ou un retour contradictoire invalide la suite prévue. Le décodeur d’un autre jeu doit exposer des transitions compatibles avec le [modèle de transport](../../gsa/transport/world.ts).
