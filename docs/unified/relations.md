# U666 · Remplacer une comparaison manquante pendant une partie

Lecteur seul. Les dix départs et leurs variations sont des cas de développement. Les huit chemins n’ont pas été testés sur des jeux indépendants. [Critères et reproduction](U649-protocole.md) · [Code de la campagne](https://github.com/yannick-fontan-1981/sra-playground/commit/1eed21841da0c831bd218cefc24c4f1a09a30acd) · [Contrôle des séries](../../scripts/unified/relation-report.mjs).

La table de propriétés a été induite hors jeu. La question portant sur deux lignes reste formulée par le lecteur, avec les attributs et les égalités à respecter. Les propriétés de ports servent à trouver une fonction ou trois opérations compatibles. Le choix des attributs et le déclencheur de la question restent programmés. La vérification indépendante réénumère toutes les paires et tous les premiers démentis des colonnes réellement mesurées.

Le retrait double enlève la réfutation et la discrimination des cas. Le retrait quadruple supprime aussi les deux autres réponses en un appel. Le contrôle plat interdit de composer. Les cas noEqual, noDifference et noJoin enlèvent respectivement les deux producteurs de chaque étape après le retrait quadruple. Les routes 0 à 7 laissent exactement un producteur par étape. La chaîne obtenue est lue dans les appels, pas dans le nom du contrôle.

## Natif ouvert

[46950 commandes rejouées](evidence/U666b-relations.json.gz). La colonne Δ parcours indique les empreintes différentes de jointRanking. Les demandes non instrumentées sont indiquées par un tiret. Les groupes n’ont pas été alternés pour la performance. Une durée inférieure en exécution concurrente ne démontre pas une accélération.

| Bras | Jeux | Niveaux | Gestes | Δ parcours | Réponses | Hors budget | Indisponibles | Branches max. | CPU (s) | Pic (Mio) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| jointRanking | 4 | 51 | 2475 | 0 | — | — | — | 29 | 54,12 | 386,80 |
| directRanking | 4 | 51 | 2475 | 0 | — | — | — | 29 | 52,23 | 404,74 |
| fullRelations | 4 | 51 | 2475 | 0 | 0 | 0 | 0 | 29 | 53,77 | 421,77 |
| minusTwo | 1 | 31 | 1408 | 9 | 0 | 0 | 0 | 28 | 33,12 | 395,65 |
| minusFour | 1 | 31 | 1408 | 9 | 0 | 0 | 0 | 28 | 32,12 | 399,50 |
| linkedTwo | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 29 | 55,42 | 472,62 |
| linkedFour | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 57,05 | 403,64 |
| onlyFrame | 1 | 31 | 1408 | 9 | 0 | 0 | 0 | 28 | 32,37 | 399,53 |
| onlyRead | 4 | 50 | 2444 | 1 | 1024 | 7 | 0 | 31 | 54,86 | 470,82 |
| flatFour | 1 | 31 | 1408 | 9 | 0 | 2 | 659 | 28 | 33,11 | 402,03 |
| linkedAll | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 29 | 55,61 | 433,82 |
| noEqual | 1 | 31 | 1408 | 9 | 0 | 2 | 659 | 28 | 31,31 | 398,93 |
| noDifference | 1 | 31 | 1408 | 9 | 0 | 2 | 659 | 28 | 31,00 | 398,59 |
| noJoin | 1 | 31 | 1408 | 9 | 0 | 2 | 659 | 28 | 33,09 | 415,84 |
| route0 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 49,32 | 404,57 |
| route1 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 50,44 | 415,66 |
| route2 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 50,20 | 410,71 |
| route3 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 48,55 | 424,77 |
| route4 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 45,97 | 476,92 |
| route5 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 41,45 | 438,21 |
| route6 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 41,64 | 481,29 |
| route7 | 4 | 51 | 2475 | 0 | 1038 | 7 | 0 | 31 | 40,14 | 478,75 |

### Mesures et solutions retenues

| Bras | Tours sollicités | Appels de branches | Vérifications | Dont accès aux ports | Opérations ayant fourni les réponses |
| --- | ---: | ---: | ---: | ---: | ---: |
| linkedTwo | 1025 | 1038 | 36320 | 1038 | 1038 × world.histories.equality |
| linkedFour | 1025 | 3114 | 41512 | 6230 | 1038 × world.concurrency.serial+inquiry.pairs+world.concurrency.handshake |
| onlyRead | 1012 | 3072 | 40790 | 6144 | 1024 × world.concurrency.serial+inquiry.pairs+world.concurrency.handshake |
| flatFour | 661 | 0 | 25429 | 1977 | aucune |
| linkedAll | 1025 | 1038 | 36320 | 1038 | 1038 × world.histories.equality |
| noEqual | 661 | 0 | 26747 | 3295 | aucune |
| noDifference | 661 | 0 | 27406 | 3954 | aucune |
| noJoin | 661 | 0 | 28065 | 4613 | aucune |
| route0 | 1025 | 3114 | 41512 | 6230 | 1038 × world.concurrency.serial+inquiry.pairs+world.concurrency.handshake |
| route1 | 1025 | 3114 | 42550 | 7268 | 1038 × mobilization.protection.overlap+inquiry.pairs+world.concurrency.handshake |
| route2 | 1025 | 3114 | 42550 | 7268 | 1038 × world.concurrency.serial+reasoning.projection.actionTree+world.concurrency.handshake |
| route3 | 1025 | 3114 | 43588 | 8306 | 1038 × mobilization.protection.overlap+reasoning.projection.actionTree+world.concurrency.handshake |
| route4 | 1025 | 3114 | 42550 | 7268 | 1038 × world.concurrency.serial+inquiry.pairs+reasoning.deduction.equality |
| route5 | 1025 | 3114 | 43588 | 8306 | 1038 × mobilization.protection.overlap+inquiry.pairs+reasoning.deduction.equality |
| route6 | 1025 | 3114 | 43588 | 8306 | 1038 × world.concurrency.serial+reasoning.projection.actionTree+reasoning.deduction.equality |
| route7 | 1025 | 3114 | 44626 | 9344 | 1038 × mobilization.protection.overlap+reasoning.projection.actionTree+reasoning.deduction.equality |

### Coûts des calculs en millisecondes par observation

Cellules en médiane / p95 / maximum. La consultation et la description peuvent être incluses dans d’autres mesures. Ne pas additionner les colonnes.

| Bras | Développements | Transitions | sensors | projection | consultation | search | arbitration | description | total | other |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| jointRanking | 500040 | 3218430 | 3,90 / 10,09 / 66,43 | 0,14 / 0,34 / 5,95 | 0,16 / 0,44 / 9,57 | 0,00 / 0,00 / 1045,02 | 0,00 / 0,00 / 2,22 | 0,05 / 0,15 / 0,94 | 5,51 / 14,81 / 1069,10 | 1,42 / 3,14 / 29,56 |
| directRanking | 500040 | 3218430 | 3,67 / 9,65 / 63,98 | 0,13 / 0,35 / 4,55 | 0,03 / 0,23 / 8,80 | 0,00 / 0,00 / 837,48 | 0,00 / 0,00 / 2,15 | 0,04 / 0,14 / 8,83 | 4,95 / 13,84 / 856,21 | 1,12 / 2,68 / 23,41 |
| fullRelations | 500040 | 3218430 | 3,89 / 10,10 / 64,68 | 0,14 / 0,36 / 6,73 | 0,16 / 0,45 / 9,12 | 0,00 / 0,00 / 908,84 | 0,00 / 0,00 / 6,71 | 0,05 / 0,15 / 0,81 | 5,47 / 15,69 / 941,42 | 1,41 / 3,23 / 30,36 |
| minusTwo | 358049 | 2352366 | 3,87 / 10,54 / 60,23 | 0,14 / 0,38 / 4,30 | 0,18 / 0,66 / 11,57 | 0,00 / 3,11 / 410,20 | 0,00 / 0,00 / 2,62 | 0,05 / 0,15 / 8,01 | 5,45 / 20,25 / 412,37 | 1,42 / 3,67 / 30,14 |
| minusFour | 358049 | 2352366 | 3,64 / 10,90 / 74,18 | 0,13 / 0,37 / 2,99 | 0,18 / 0,64 / 14,82 | 0,00 / 2,61 / 421,86 | 0,00 / 0,00 / 2,08 | 0,04 / 0,15 / 5,95 | 5,14 / 18,63 / 423,41 | 1,33 / 3,72 / 34,48 |
| linkedTwo | 500040 | 3218430 | 3,92 / 9,76 / 63,69 | 0,14 / 0,33 / 4,55 | 0,16 / 0,44 / 16,22 | 0,00 / 0,00 / 958,86 | 0,00 / 0,00 / 2,68 | 0,05 / 0,14 / 3,23 | 5,47 / 14,56 / 978,47 | 1,41 / 3,09 / 38,51 |
| linkedFour | 500040 | 3218430 | 4,14 / 10,06 / 68,49 | 0,14 / 0,34 / 3,23 | 0,21 / 0,91 / 13,60 | 0,00 / 0,00 / 886,93 | 0,00 / 0,00 / 6,28 | 0,05 / 0,15 / 1,49 | 5,81 / 15,12 / 920,99 | 1,60 / 3,63 / 33,64 |
| onlyFrame | 358049 | 2352366 | 3,90 / 10,21 / 66,22 | 0,14 / 0,39 / 5,45 | 0,18 / 0,67 / 9,70 | 0,00 / 3,32 / 356,74 | 0,00 / 0,00 / 2,51 | 0,05 / 0,15 / 1,06 | 5,51 / 20,35 / 358,83 | 1,44 / 3,50 / 30,36 |
| onlyRead | 471237 | 3002280 | 4,04 / 10,80 / 82,37 | 0,14 / 0,36 / 5,18 | 0,21 / 0,88 / 11,94 | 0,00 / 0,00 / 953,29 | 0,00 / 0,00 / 9,90 | 0,05 / 0,15 / 4,71 | 5,77 / 16,29 / 977,82 | 1,58 / 3,82 / 45,35 |
| flatFour | 358049 | 2352366 | 3,97 / 10,57 / 67,84 | 0,14 / 0,38 / 10,16 | 0,12 / 0,43 / 10,86 | 0,00 / 4,02 / 396,15 | 0,00 / 0,00 / 1,82 | 0,04 / 0,14 / 5,33 | 5,56 / 19,88 / 398,66 | 1,40 / 3,42 / 31,44 |
| linkedAll | 500040 | 3218430 | 3,95 / 9,85 / 68,58 | 0,13 / 0,34 / 3,50 | 0,15 / 0,43 / 13,30 | 0,00 / 0,00 / 1035,73 | 0,00 / 0,00 / 6,23 | 0,05 / 0,14 / 4,24 | 5,58 / 15,10 / 1060,64 | 1,42 / 3,41 / 35,39 |
| noEqual | 358049 | 2352366 | 3,37 / 9,96 / 62,72 | 0,12 / 0,35 / 3,08 | 0,11 / 0,42 / 10,06 | 0,00 / 3,44 / 399,76 | 0,00 / 0,00 / 6,22 | 0,04 / 0,15 / 0,90 | 4,68 / 17,66 / 401,61 | 1,21 / 3,35 / 31,89 |
| noDifference | 358049 | 2352366 | 3,25 / 9,51 / 63,85 | 0,12 / 0,34 / 4,11 | 0,11 / 0,40 / 9,49 | 0,00 / 2,58 / 377,79 | 0,00 / 0,00 / 1,82 | 0,04 / 0,13 / 2,35 | 4,57 / 17,78 / 390,21 | 1,21 / 3,21 / 33,03 |
| noJoin | 358049 | 2352366 | 3,56 / 10,29 / 73,25 | 0,13 / 0,38 / 5,61 | 0,12 / 0,43 / 9,51 | 0,00 / 3,37 / 408,67 | 0,00 / 0,00 / 6,81 | 0,04 / 0,15 / 1,25 | 5,03 / 19,03 / 411,01 | 1,32 / 3,45 / 35,00 |
| route0 | 500040 | 3218430 | 3,35 / 8,99 / 76,56 | 0,12 / 0,31 / 4,08 | 0,18 / 0,79 / 11,13 | 0,00 / 0,00 / 912,11 | 0,00 / 0,00 / 7,14 | 0,04 / 0,14 / 2,64 | 4,79 / 13,52 / 934,90 | 1,31 / 3,21 / 35,38 |
| route1 | 500040 | 3218430 | 3,29 / 9,28 / 61,87 | 0,11 / 0,30 / 4,76 | 0,18 / 0,92 / 14,81 | 0,00 / 0,00 / 1085,97 | 0,00 / 0,00 / 7,20 | 0,04 / 0,12 / 4,43 | 4,65 / 14,17 / 1114,46 | 1,33 / 3,25 / 40,89 |
| route2 | 500040 | 3218430 | 3,48 / 9,38 / 59,14 | 0,12 / 0,30 / 6,17 | 0,18 / 0,88 / 13,17 | 0,00 / 0,00 / 763,15 | 0,00 / 0,00 / 2,71 | 0,04 / 0,13 / 6,68 | 4,93 / 14,23 / 787,14 | 1,33 / 3,33 / 27,76 |
| route3 | 500040 | 3218430 | 3,33 / 8,97 / 58,48 | 0,11 / 0,30 / 2,69 | 0,18 / 0,90 / 10,82 | 0,00 / 0,00 / 744,89 | 0,00 / 0,00 / 1,76 | 0,04 / 0,13 / 3,35 | 4,71 / 13,69 / 789,41 | 1,30 / 3,32 / 30,55 |
| route4 | 500040 | 3218430 | 2,91 / 8,61 / 63,50 | 0,10 / 0,28 / 1,93 | 0,16 / 0,75 / 12,24 | 0,00 / 0,00 / 770,72 | 0,00 / 0,00 / 1,86 | 0,03 / 0,11 / 15,41 | 4,12 / 12,97 / 805,20 | 1,16 / 2,85 / 31,37 |
| route5 | 500040 | 3218430 | 2,58 / 7,77 / 69,76 | 0,09 / 0,24 / 5,48 | 0,14 / 0,73 / 12,56 | 0,00 / 0,00 / 786,67 | 0,00 / 0,00 / 2,28 | 0,03 / 0,11 / 7,24 | 3,59 / 11,35 / 809,98 | 1,02 / 2,71 / 34,75 |
| route6 | 500040 | 3218430 | 2,63 / 8,17 / 61,47 | 0,09 / 0,26 / 9,57 | 0,14 / 0,68 / 13,91 | 0,00 / 0,00 / 772,92 | 0,00 / 0,00 / 1,86 | 0,03 / 0,10 / 0,64 | 3,56 / 11,89 / 797,84 | 0,96 / 2,63 / 39,13 |
| route7 | 500040 | 3218430 | 2,43 / 7,40 / 63,84 | 0,08 / 0,24 / 4,85 | 0,14 / 0,69 / 13,27 | 0,00 / 0,00 / 708,01 | 0,00 / 0,00 / 2,10 | 0,03 / 0,10 / 1,40 | 3,38 / 11,32 / 727,73 | 0,92 / 2,63 / 38,64 |

## Transformations

[79444 commandes rejouées](evidence/U666d-relations.json.gz). La colonne Δ parcours indique les empreintes différentes de jointRanking. Les demandes non instrumentées sont indiquées par un tiret. Les groupes n’ont pas été alternés pour la performance. Une durée inférieure en exécution concurrente ne démontre pas une accélération.

| Bras | Jeux | Niveaux | Gestes | Δ parcours | Réponses | Hors budget | Indisponibles | Branches max. | CPU (s) | Pic (Mio) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| jointRanking | 38 | 461 | 22026 | 0 | — | — | — | 29 | 544,18 | 435,90 |
| minusFour | 10 | 298 | 13366 | 86 | 0 | 0 | 0 | 28 | 418,61 | 437,29 |
| linkedFour | 38 | 461 | 22026 | 0 | 9378 | 70 | 0 | 31 | 617,89 | 454,92 |
| route7 | 38 | 461 | 22026 | 0 | 9378 | 70 | 0 | 31 | 715,96 | 455,24 |

### Mesures et solutions retenues

| Bras | Tours sollicités | Appels de branches | Vérifications | Dont accès aux ports | Opérations ayant fourni les réponses |
| --- | ---: | ---: | ---: | ---: | ---: |
| linkedFour | 9227 | 28134 | 378762 | 56288 | 9378 × world.concurrency.serial+inquiry.pairs+world.concurrency.handshake |
| route7 | 9227 | 28134 | 406896 | 84422 | 9378 × mobilization.protection.overlap+reasoning.projection.actionTree+reasoning.deduction.equality |

### Coûts des calculs en millisecondes par observation

Cellules en médiane / p95 / maximum. La consultation et la description peuvent être incluses dans d’autres mesures. Ne pas additionner les colonnes.

| Bras | Développements | Transitions | sensors | projection | consultation | search | arbitration | description | total | other |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| jointRanking | 4452936 | 28319853 | 4,05 / 11,01 / 89,93 | 0,14 / 0,36 / 19,05 | 0,15 / 0,45 / 16,27 | 0,00 / 0,00 / 1107,73 | 0,00 / 0,00 / 3,93 | 0,05 / 0,16 / 10,05 | 5,60 / 16,11 / 1131,48 | 1,40 / 3,40 / 58,72 |
| minusFour | 3790726 | 24807898 | 4,67 / 13,89 / 114,66 | 0,17 / 0,45 / 44,29 | 0,23 / 0,81 / 20,02 | 0,00 / 3,24 / 1546,35 | 0,00 / 0,00 / 5,88 | 0,05 / 0,17 / 12,64 | 6,63 / 24,22 / 1584,25 | 1,74 / 4,65 / 51,35 |
| linkedFour | 4452936 | 28319853 | 4,42 / 12,97 / 99,89 | 0,16 / 0,41 / 12,11 | 0,23 / 1,09 / 37,61 | 0,00 / 0,00 / 1558,90 | 0,00 / 0,00 / 4,60 | 0,05 / 0,17 / 11,20 | 6,36 / 19,83 / 1607,16 | 1,82 / 4,51 / 56,91 |
| route7 | 4452936 | 28319853 | 5,26 / 18,25 / 144,44 | 0,19 / 0,50 / 48,49 | 0,26 / 1,26 / 29,71 | 0,00 / 0,00 / 2213,27 | 0,00 / 0,00 / 7,60 | 0,06 / 0,21 / 38,95 | 7,57 / 27,42 / 2295,10 | 2,14 / 6,44 / 77,45 |

## Premier écart après privation et récupération

Rang depuis la première image. Le premier geste différent peut être un arrêt. Une absence de changement des pixels au geste suivant ne suffit pas à attribuer sa contribution à la résolution.

| Départ | Moment | Sans lien | Avec lien | Δ niveaux | Réponses en trois appels | Budgets épuisés | Prédictions incompatibles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| DIM6 | 249 | arrêt | (59,53) | 1 | 280 | 0 | 28 |
| SS03 | 334 | 4 | 2 | 1 | 209 | 0 | 720 |
| SS04 | 97 | arrêt | 2 | 6 | 72 | 0 | 253 |
| SS05 | · | · | · | 0 | 157 | 0 | 682 |
| SS06 | 76 | (12,27) | 4 | 2 | 39 | 0 | 109 |
| SS07 | 5 | 3 | (12,24) | 2 | 22 | 0 | 84 |
| SS08 | 70 | 3 | (42,48) | 2 | 53 | 0 | 141 |
| SS09 | 18 | 1 | 2 | 2 | 76 | 0 | 273 |
| SS10 | 2 | (12,36) | (12,33) | 4 | 90 | 0 | 274 |
| SS18 | 103 | 2 | (18,33) | 0 | 40 | 7 | 148 |

## Vérification des données

Le nombre de prédictions incompatibles compte les lectures de lignes, avec répétition. Sept demandes natives manquent de budget avant la première consultation sur le même départ. Une paire non calculée n’est jamais interprétée comme une preuve négative. Recalculer par `node scripts/unified/relation-report.mjs`. Ajouter `--write` pour régénérer cette page.
