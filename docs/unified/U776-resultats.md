# U776 · Une loi de remplacement peut débloquer une action avant le premier essai

[Plan et contrôles](U776-protocole.md) · [U776b](evidence/U776b-twins.json.gz) · [U776c](evidence/U776c-trios.json.gz) · [U776d](evidence/U776d-native.json.gz) · [Vérificateur](../../tests/unified/common-scope-transfer.test.mjs)

Sur ces archives de développement, l’ancienne hypothèse empêchait d’essayer une commande pourtant compatible avec une autre loi. Rouvrir la loi après impasse apporte **11 gains et aucune perte sur 224**, puis **14 gains et aucune perte sur 240**. Ces gains sont circonscrits. Dans chaque nouvelle réussite, une seule des deux lois permettait d’atteindre le but avec le budget disponible, même si l’on connaissait la règle. Le modèle n’a donc pas eu à résoudre un choix entre deux fins réalisables pour obtenir ces gains. Le score natif reste inchangé.

| Calcul | Ancien | Vérifier le projet seul | Rouvrir la loi seule | Les deux | Interaction |
|---|---:|---:|---:|---:|---:|
| U776b sous les deux rendus | 138 | 138 | 149 | 149 | 0 |
| U776c sous les deux rendus | 64 | 64 | 78 | 78 | 0 |
| A+B, niveaux | 52 | 52 | 52 | 52 | 0 |

### Ce qui a changé en cours de partie

Sur la base 21 du second tirage, la projection inclusive ne fournit aucune solution. Les rôles de source et de voisin rendent chacun deux programmes envisageables. Sur la première loi, l’agent choisit la source. Il essaie le site 11. La prévision nominale du capteur est contredite. La prévision choisie est confirmée et la reprise au site 22 reste valable. Le crédit arrive au deuxième geste. Retirer le droit de préférer la nouvelle hypothèse conserve l’arrêt initial. Retirer la source seule change 11 en 13, puis survient l’arrêt. Le test de la prémisse sélectionnée, retiré seul, oblige à reconstruire la suite et ne change pas le score. Le second monde, identique à l’ouverture, reste sans crédit.

La règle de réouverture a été construite par programmation. Les portées compatibles, les contraintes simultanées, le premier geste et la révision locale ont été calculés en cours de partie. Aucune donnée issue de la solution de FT09, de la loi réelle du tirage ou d’un autre épisode n’est fournie au lecteur. Pas d’acquisition durable démontrée.

### Gains, contre-exemples et dépenses

- U776b, onze bases différentes, toutes sous la loi de contact. U776c, quatorze bases différentes dont dix lois de contact et quatre lois de propagation sans effet sur la source. Les bases entièrement satisfaites restent respectivement à 60/112 et 29/120. Les écarts entre rendus passent de quatre à six et de deux à six.
- Les 56 puis 164 ouvertures de la comparaison comportent six puis dix-huit interruptions. Une restriction donne le geste dans 50 puis 107 situations. Sans son droit de décision, le calcul même payé ramène aux résultats antérieurs. Le calcul direct et la permutation reproduisent les commandes.
- Chercher aussi quand il existe déjà un projet perd un couple sur le premier lot, base 37, seconde loi. Sur le second lot, le retrait du distant seul donne 79 au lieu de 78, trois gains et deux pertes. Le retrait de la source donne 72 avec trois gains et neuf pertes. La règle la plus efficace dépend du contexte. Le modèle ne sait pas encore diagnostiquer toutes ces différences.
- À ouverture identique, vérifier la prémisse choisie économise 24 puis 25 recherches et autant de développements. Le coût total des arêtes diminue de 17 427 puis 18 384 malgré les vérifications. Dans 24 puis 25 retours la première lecture a tort et le projet a raison. Dans 25 puis 62 retours la situation est inversée. Ces économies locales ne compensent pas le coût d’ouvrir de nouveaux parcours. Le nombre total de recherches passe de 450 à 576 et de 288 à 691 face à l’ancien calcul.

## U776d · A+B

320 départs et 6 646 commandes. K atteint huit jeux et 52 niveaux en 852 gestes. Sur les 32 autres ouvertures le lecteur ne s’engage toujours pas. La vérification s’applique aux 75 décisions FT09. Sur 69 retours lisibles le projet et le capteur concordent, les six crédits ne révèlent pas l’état final. Zéro activation de la réouverture sur les 40 départs. La vérification coûte 448 arêtes supplémentaires et ne change aucun geste. Les mesures CPU sont sensibles aux essais simultanés.

| Condition | Jeux | Niveaux | Gestes | Dév. | Recherches | Arêtes | Max. | CPU s | Médiane / p95 / max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 8 | 52 | 852 | 25795 | 101 | 2094423 | 29 | 69,67 | 10,7 / 23,2 / 458,4 | 784 |
| prior | 8 | 52 | 852 | 25795 | 101 | 2093975 | 29 | 68,20 | 10,2 / 21,5 / 461,7 | 784 |
| inspect | 8 | 52 | 852 | 25795 | 101 | 2094423 | 29 | 69,27 | 10,2 / 22,6 / 481,1 | 784 |
| laws | 8 | 52 | 852 | 25795 | 101 | 2093975 | 29 | 69,16 | 9,3 / 20,4 / 396,9 | 784 |
| paid | 8 | 52 | 852 | 25795 | 101 | 2094423 | 29 | 58,80 | 10,2 / 22,4 / 489,7 | 784 |
| direct | 8 | 52 | 852 | 25795 | 101 | 2094423 | 29 | 55,94 | 8,5 / 18,4 / 482,4 | 784 |
| permuted | 8 | 52 | 852 | 25795 | 101 | 2094423 | 29 | 58,31 | 9,3 / 19,9 / 498,5 | 784 |
| first | 6 | 41 | 682 | 24637 | 86 | 1855274 | 29 | 48,66 | 9,4 / 20,3 / 482,0 | 784 |

## Comprendre les tableaux des essais synthétiques

19 bras sur chaque archive. U776b comporte 8 512 épisodes et 20 456 gestes. U776c comporte 9 120 épisodes et 10 781 gestes. Le premier tableau donne les plafonds avec la loi puis la paire fournies à l’examinateur. Les autres colonnes comptent les couples résolus sous les deux rendus, dont le modèle complet. Le deuxième distingue chaque rendu, les couples, les bases entièrement puis partiellement résolues. Gains et pertes sont ceux de chaque bras face au modèle complet. Les écarts de parcours sont par épisode. Le troisième donne les coûts. CPU en secondes, chargement, créations et latences en millisecondes.

## U776b · Deux ou quatre groupes

| Famille | Loi | Paire | Complet | Antérieur | Premier | Sans source | Sans distant | Local | Groupé | Sans signes | Toujours |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| relative | 28 | 28 | 28 | 24 | 25 | 24 | 28 | 16 | 28 | 0 | 28 |
| absolute | 30 | 30 | 28 | 26 | 26 | 26 | 28 | 15 | 28 | 0 | 28 |
| chain | 24 | 24 | 17 | 12 | 14 | 12 | 17 | 12 | 17 | 0 | 16 |
| distant | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 26 | 29 | 0 | 29 |
| boundary | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 0 | 32 |
| meaning | 32 | 24 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 0 | 15 |
| rare | 32 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| all | 207 | 191 | 149 | 138 | 141 | 138 | 149 | 116 | 151 | 0 | 148 |

| Bras | Petit | Grand | Deux | Complet | Partiel | Aucun départ | Arrêts | Gestes | Gains | Pertes | Parcours différents | Neutres |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 155 | 149 | 149 | 60 | 33 | 80 | 138 | 1233 | 0 | 0 | 0 | 0 |
| prior | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 11 | 50 | 26 |
| inspect | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 11 | 50 | 26 |
| laws | 155 | 149 | 149 | 60 | 33 | 80 | 138 | 1233 | 0 | 0 | 13 | 13 |
| paid | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 11 | 50 | 26 |
| direct | 155 | 149 | 149 | 60 | 33 | 80 | 138 | 1233 | 0 | 0 | 0 | 0 |
| permuted | 155 | 149 | 149 | 60 | 33 | 80 | 138 | 1233 | 0 | 0 | 0 | 0 |
| first | 150 | 142 | 141 | 53 | 41 | 80 | 144 | 1263 | 0 | 8 | 128 | 114 |
| drop | 146 | 138 | 137 | 51 | 41 | 80 | 158 | 1238 | 0 | 12 | 128 | 106 |
| ranked | 155 | 149 | 149 | 60 | 33 | 80 | 138 | 1233 | 0 | 0 | 0 | 0 |
| noSource | 142 | 138 | 138 | 60 | 20 | 128 | 162 | 1115 | 0 | 11 | 48 | 24 |
| noOther | 156 | 149 | 149 | 60 | 34 | 80 | 137 | 1235 | 0 | 0 | 2 | 1 |
| always | 154 | 149 | 148 | 59 | 34 | 80 | 139 | 1252 | 0 | 1 | 40 | 39 |
| local | 121 | 116 | 116 | 26 | 68 | 76 | 197 | 1132 | 2 | 35 | 215 | 142 |
| pooled | 157 | 151 | 151 | 60 | 35 | 72 | 134 | 1241 | 2 | 0 | 8 | 4 |
| noSymbol | 0 | 0 | 0 | 0 | 0 | 442 | 448 | 42 | 0 | 149 | 366 | 62 |
| rebuild | 155 | 149 | 149 | 60 | 33 | 80 | 138 | 1233 | 0 | 0 | 0 | 0 |
| monotone | 152 | 143 | 142 | 56 | 37 | 84 | 147 | 1187 | 0 | 7 | 46 | 37 |
| disabled | 0 | 0 | 0 | 0 | 0 | 434 | 448 | 14 | 0 | 149 | 370 | 66 |

| Bras | Dév. | Recherches | Arêtes | Enquêtes | Sondes | Tests | Branches | Max. | CPU | Chargement | Instances | Médiane / p95 / max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 596 | 576 | 14922803 | 896 | 266 | 1003320 | 10775 | 32 | 19,48 | 392,5 | 301,3 | 9,00 / 25,61 / 179,73 | 367 |
| prior | 464 | 450 | 14722560 | 896 | 216 | 1002854 | 10129 | 31 | 18,91 | 403,7 | 304,8 | 9,29 / 26,70 / 159,68 | 365 |
| inspect | 464 | 450 | 14727736 | 896 | 216 | 1002854 | 10129 | 31 | 18,73 | 393,1 | 316,1 | 9,41 / 26,21 / 139,17 | 367 |
| laws | 620 | 600 | 14940230 | 896 | 266 | 1003344 | 10823 | 32 | 19,05 | 395,1 | 294,2 | 8,63 / 26,09 / 183,41 | 367 |
| paid | 570 | 550 | 14815992 | 896 | 216 | 1003054 | 10439 | 31 | 19,41 | 411,6 | 298,9 | 8,84 / 24,59 / 121,65 | 365 |
| direct | 596 | 576 | 14922803 | 896 | 266 | 1003320 | 10775 | 32 | 18,44 | 395,1 | 83,0 | 8,57 / 24,31 / 93,21 | 349 |
| permuted | 596 | 576 | 14922803 | 896 | 266 | 1003320 | 10775 | 32 | 19,86 | 390,6 | 311,9 | 9,03 / 24,02 / 205,70 | 368 |
| first | 652 | 626 | 14967622 | 896 | 292 | 1003472 | 10961 | 32 | 19,55 | 389,5 | 290,9 | 8,63 / 24,04 / 196,29 | 367 |
| drop | 667 | 641 | 14957902 | 896 | 264 | 1003433 | 10913 | 32 | 21,31 | 454,9 | 298,2 | 9,74 / 27,11 / 228,19 | 366 |
| ranked | 596 | 576 | 14922579 | 896 | 266 | 1003320 | 10775 | 32 | 20,58 | 427,1 | 319,5 | 9,60 / 27,15 / 171,59 | 369 |
| noSource | 526 | 504 | 14755455 | 896 | 218 | 1002964 | 10251 | 31 | 20,78 | 439,0 | 361,3 | 9,93 / 28,73 / 176,64 | 362 |
| noOther | 541 | 527 | 14901981 | 896 | 266 | 1003227 | 10676 | 31 | 21,09 | 421,7 | 314,4 | 9,66 / 28,13 / 190,93 | 366 |
| always | 1172 | 1007 | 15329659 | 896 | 284 | 1004273 | 12324 | 32 | 15,05 | 370,6 | 202,5 | 6,09 / 20,49 / 158,32 | 365 |
| local | 375 | 375 | 14621477 | 896 | 0 | 1002819 | 10086 | 32 | 14,09 | 376,3 | 219,3 | 5,77 / 19,62 / 176,04 | 364 |
| pooled | 604 | 584 | 14951241 | 896 | 266 | 1003472 | 10935 | 32 | 15,08 | 358,4 | 204,9 | 6,07 / 18,90 / 148,68 | 367 |
| noSymbol | 218 | 218 | 10702420 | 896 | 0 | 788542 | 7084 | 30 | 8,72 | 363,5 | 265,6 | 9,30 / 19,28 / 138,29 | 352 |
| rebuild | 1405 | 1371 | 15389696 | 896 | 266 | 1004115 | 12045 | 32 | 11,17 | 214,5 | 154,5 | 4,24 / 13,09 / 92,91 | 365 |
| monotone | 802 | 766 | 15060101 | 896 | 260 | 1003610 | 11034 | 32 | 10,83 | 218,8 | 156,1 | 4,13 / 13,26 / 85,63 | 367 |
| disabled | 0 | 0 | 274374 | 448 | 0 | 145320 | 2044 | 29 | 3,86 | 218,0 | 176,7 | 4,20 / 8,93 / 64,83 | 160 |

## U776c · Trois groupes

| Famille | Loi | Paire | Complet | Antérieur | Premier | Sans source | Sans distant | Local | Groupé | Sans signes | Toujours |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| fork | 24 | 24 | 17 | 12 | 16 | 13 | 17 | 10 | 17 | 0 | 17 |
| loop | 20 | 20 | 9 | 0 | 5 | 7 | 10 | 9 | 9 | 0 | 9 |
| geometry | 40 | 40 | 32 | 32 | 31 | 32 | 32 | 29 | 32 | 32 | 32 |
| distractor | 40 | 40 | 16 | 16 | 15 | 16 | 16 | 14 | 14 | 34 | 16 |
| sparse | 40 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 0 | 0 |
| delayed | 40 | 30 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 4 |
| all | 204 | 184 | 78 | 64 | 71 | 72 | 79 | 66 | 80 | 71 | 78 |

| Bras | Petit | Grand | Deux | Complet | Partiel | Aucun départ | Arrêts | Gestes | Gains | Pertes | Parcours différents | Neutres |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 84 | 78 | 78 | 29 | 25 | 230 | 318 | 635 | 0 | 0 | 0 | 0 |
| prior | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 14 | 90 | 58 |
| inspect | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 14 | 90 | 58 |
| laws | 84 | 78 | 78 | 29 | 25 | 230 | 318 | 635 | 0 | 0 | 6 | 6 |
| paid | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 14 | 90 | 58 |
| direct | 84 | 78 | 78 | 29 | 25 | 230 | 318 | 635 | 0 | 0 | 0 | 0 |
| permuted | 84 | 78 | 78 | 29 | 25 | 230 | 318 | 635 | 0 | 0 | 0 | 0 |
| first | 76 | 75 | 71 | 26 | 26 | 230 | 318 | 666 | 0 | 7 | 74 | 63 |
| drop | 76 | 75 | 71 | 26 | 26 | 230 | 318 | 666 | 0 | 7 | 74 | 63 |
| ranked | 84 | 78 | 78 | 29 | 25 | 230 | 318 | 635 | 0 | 0 | 0 | 0 |
| noSource | 79 | 72 | 72 | 29 | 20 | 254 | 329 | 596 | 3 | 9 | 70 | 45 |
| noOther | 85 | 79 | 79 | 29 | 26 | 222 | 316 | 645 | 3 | 2 | 36 | 24 |
| always | 84 | 78 | 78 | 29 | 25 | 230 | 318 | 635 | 0 | 0 | 4 | 4 |
| local | 70 | 66 | 66 | 19 | 31 | 218 | 329 | 628 | 4 | 16 | 125 | 83 |
| pooled | 87 | 80 | 80 | 28 | 30 | 216 | 313 | 657 | 5 | 3 | 32 | 15 |
| noSymbol | 73 | 71 | 71 | 33 | 6 | 318 | 334 | 461 | 19 | 26 | 172 | 78 |
| rebuild | 84 | 78 | 78 | 29 | 25 | 230 | 318 | 635 | 0 | 0 | 0 | 0 |
| monotone | 82 | 73 | 73 | 26 | 28 | 234 | 325 | 615 | 0 | 5 | 14 | 7 |
| disabled | 3 | 3 | 3 | 0 | 3 | 446 | 474 | 52 | 2 | 77 | 248 | 84 |

| Bras | Dév. | Recherches | Arêtes | Enquêtes | Sondes | Tests | Branches | Max. | CPU | Chargement | Instances | Médiane / p95 / max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 1231 | 691 | 11043920 | 960 | 172 | 845597 | 11221 | 32 | 13,72 | 299,7 | 316,9 | 8,70 / 24,16 / 167,41 | 360 |
| prior | 670 | 288 | 10669142 | 960 | 52 | 844516 | 9516 | 32 | 12,81 | 300,3 | 314,7 | 9,44 / 24,58 / 140,91 | 362 |
| inspect | 670 | 288 | 10671100 | 960 | 52 | 844516 | 9516 | 32 | 13,16 | 302,5 | 344,1 | 9,58 / 24,05 / 140,16 | 361 |
| laws | 1256 | 716 | 11062304 | 960 | 172 | 845622 | 11261 | 32 | 14,80 | 292,9 | 341,8 | 8,86 / 23,46 / 178,07 | 363 |
| paid | 886 | 492 | 10820364 | 960 | 52 | 844924 | 10252 | 32 | 12,53 | 397,8 | 353,3 | 9,63 / 23,74 / 138,92 | 359 |
| direct | 1231 | 691 | 11043920 | 960 | 172 | 845597 | 11221 | 32 | 13,86 | 412,4 | 84,2 | 8,62 / 25,49 / 84,28 | 351 |
| permuted | 1231 | 691 | 11043932 | 960 | 172 | 845597 | 11221 | 32 | 14,45 | 416,9 | 325,8 | 8,52 / 24,75 / 239,73 | 366 |
| first | 1477 | 791 | 11129706 | 960 | 141 | 845859 | 11742 | 32 | 15,11 | 402,2 | 311,6 | 8,39 / 24,33 / 264,31 | 365 |
| drop | 1477 | 791 | 11129706 | 960 | 141 | 845859 | 11742 | 32 | 15,38 | 367,8 | 330,0 | 8,74 / 23,78 / 188,55 | 364 |
| ranked | 1231 | 691 | 11043920 | 960 | 172 | 845597 | 11221 | 32 | 15,17 | 359,4 | 336,9 | 8,91 / 23,90 / 159,56 | 360 |
| noSource | 1091 | 517 | 10917889 | 960 | 152 | 845180 | 10627 | 32 | 14,22 | 368,5 | 328,1 | 8,97 / 23,82 / 145,38 | 360 |
| noOther | 1113 | 551 | 10968520 | 960 | 179 | 845334 | 10843 | 32 | 15,17 | 346,4 | 316,4 | 8,67 / 23,24 / 209,34 | 361 |
| always | 1596 | 931 | 11222577 | 960 | 172 | 846109 | 12140 | 32 | 16,64 | 388,5 | 388,8 | 9,86 / 28,95 / 174,01 | 361 |
| local | 264 | 264 | 10699204 | 960 | 0 | 844848 | 9750 | 32 | 15,70 | 392,5 | 353,6 | 9,77 / 25,42 / 178,29 | 361 |
| pooled | 1251 | 709 | 11127653 | 960 | 172 | 846171 | 11839 | 32 | 15,75 | 379,8 | 380,4 | 9,84 / 26,44 / 180,18 | 364 |
| noSymbol | 304 | 246 | 8391842 | 960 | 39 | 660266 | 9293 | 32 | 13,45 | 391,8 | 361,6 | 10,38 / 24,77 / 134,22 | 366 |
| rebuild | 1565 | 1019 | 11186772 | 960 | 172 | 845925 | 11717 | 32 | 14,91 | 414,0 | 310,0 | 8,64 / 24,93 / 179,36 | 363 |
| monotone | 1311 | 771 | 11080918 | 960 | 168 | 845717 | 11306 | 32 | 14,70 | 430,1 | 298,6 | 8,58 / 24,84 / 190,03 | 363 |
| disabled | 0 | 0 | 129390 | 480 | 0 | 100630 | 2006 | 27 | 6,61 | 401,2 | 346,3 | 7,18 / 15,37 / 126,63 | 161 |

## Vérification et reprise

Révision des calculs `37cb9b3e57ff13501e0f701a48a1dd76fb4db86d`. Les comportements de référence avant le changement, sans propagation et sans cet organe ont été comparés à leurs empreintes précédentes. Le même préfixe observable doit toujours induire la même commande entre deux mondes jumeaux jusqu’à la première différence d’observation. 297 tests précédents, six contrôles de la révision puis 19 vérifications ciblées avec les archives.

```sh
node scripts/unified/scope-transfer.mjs twins
node scripts/unified/scope-transfer.mjs trios
node scripts/unified/scope-transfer-verdict.mjs
node --test tests/unified/common-scope-transfer.test.mjs tests/unified/common-scope-evidence.test.mjs
```

Conserver l’extension expérimentale. Chercher si une impasse naît d’une loi de transformation, d’une destination ou d’une indisponibilité provisoire. Sur les ressources, vérifier séparément la présence d’un moyen, son accessibilité et l’effet de sa mobilisation sur les obligations ultérieures. Aucun changement de U447z, de l’autorité du pilote ou des droits de lecture.
