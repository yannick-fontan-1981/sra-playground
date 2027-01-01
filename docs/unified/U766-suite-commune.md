# U766 · Quand peut-on se passer d'une enquête ?

[Origine et limite sur DIM6](distillation/DIM6.md) · [Diagnostic U765](U765-transfert.md) · [Preuve commune](../../src/gsa/knowledge/common/guarantee.mjs) · [Échanges et rotations](evidence/U766b-service.json.gz) · [Réserves et placements](evidence/U766b-cross.json.gz)

**C exposé, 31 296 épisodes, 206 730 commandes rejouées.** Après modification sur les pertes de U765, les 256 situations réalisables sont réussies sur les deux apparences. Cette reprise teste le mécanisme et les régressions. Elle ne mesure pas son transfert sur de nouvelles situations. La même procédure rend la décision moins coûteuse en gestes dans les réserves. Elle est superflue sur le placement.

## Raisonnement partagé

1. Séparer la possibilité d'une loi et la faisabilité du but sous cette loi. Un individu exigé du début à la fin ne peut pas être à la fois le premier et le dernier titulaire si leurs identités diffèrent. Éviter cette recherche. Conserver la loi pour la prévision avant d'agir.
2. Pour chaque hypothèse avec une suite réalisable, relever la longueur minimale obtenue. Une suite convenant à toutes devra faire au moins autant de travail que le plus long de ces minima. Ce raisonnement porte sur les réalisations générées. La minimalité physique générale exige une recherche individuelle complète. Un scénario sans preuve reste ouvert, sauf incompatibilité établie.
3. Vérifier les actions, dans l'ordre, sous les autres hypothèses. Un nouvel état doit avoir un support, les dépenses doivent rester possibles, le but doit être atteint. Un crédit anticipé autorise un préfixe. Aucune obligation en attente ne devient vraie par réutilisation d'un dessin.
4. Si plusieurs suites communes sont vérifiées, le comparateur habituel garde la décision. Sinon le modèle doit pouvoir séparer les hypothèses par une observation. Le coût en branches de cette seconde voie est calculé sur les préfixes effectivement distinguables. Tant qu'elle reste abordable, protéger ses branches et celle du choix final. Si elle dépasse déjà le budget, une preuve commune peut encore restaurer le choix.

Le témoin est construit à partir de projections du modèle. Le calcul d'une loi, l'état du jeu, les droits et le budget ne sont pas remplacés par ceux d'un voisin. Le prix de la comparaison est mesuré avant la décision. Le coût de la vérification est payé même en cas d'échec.

## Première différence et limites

**Z/23/1, première apparence.** Sur neuf hypothèses, quatre donnent une distance au but, 6, 4, 6 et 4. Les cinq autres restent dans les prévisions. Après les calculs nécessaires il reste 26 branches, contre 44 pour composer tous les embranchements. Le modèle évalue sept réalisations de longueur six et effectue quinze vérifications dans d'autres hypothèses. Il choisit (16, 19) avec 22 branches consommées au premier tour, puis réussit en six gestes. Sans reprojection, arrêt au plafond avant de jouer. La suite individuelle débute en (7, 43), subit un refus puis réussit en sept. Cette situation attribue la première décision restaurée à la reprojection, sans prouver qu'elle est le seul moyen de réussir.

**X/23/1.** L'ancienne comparaison seule aboutissait. S'ajoutant à son coût, cinq tentatives de preuve commune ont supprimé la décision et coûté six épisodes sur cette base dans la première version. Avec le contrôle des deux extrémités, 26 branches restent disponibles, dont 21 nécessaires pour continuer. Les cinq contrôles échouent et la voie conditionnelle est encore exécutable. Le premier geste est à nouveau (17, 23), puis la suite d'essais de U765 gagne en huit gestes. La réservation seule, sans contrôle des extrémités, protège également l'acquis.

**Réserve 32.** Les références utilisent les indices de l'archive à partir de zéro. La commande initiale en (32, 10) est préservée. Au deuxième tour, le modèle trouve deux projets communs de sept gestes au lieu de privilégier une commande en (11, 10). Il déclenche la commande 5. La dépense totale passe de neuf à huit. Sans réserver le calcul, la première ouverture n'est même plus jouée. Les exemples 29, 32, 35 et 47 ont la même ouverture. Les deux vérifications supplémentaires sont incompatibles avec les 26 branches restantes, toutes nécessaires à la comparaison.

## Redistribuer les occupants

Les deux apparences d'un même couple comptent pour une seule réussite dans « Deux ». Les bases sans aucun scénario réalisable sont conservées dans les épisodes. Les différences de parcours incluent les abstentions. Les colonnes + et − décomptent les gains et pertes du modèle complet face à la ligne sur les deux images. La réserve de calcul est présente sauf mention contraire.

| Condition | Épisodes /1 008 | Deux /256 | Bases /69 | X /91 | Y /80 | Z /85 | Trajets différents | + | − | Gestes | Refus | Silence |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Calcul complet | 512 | 256 | 69 | 91 | 80 | 85 | 0 | 0 | 0 | 2125 | 520 | 54 |
| U765 | 502 | 250 | 67 | 89 | 80 | 81 | 651 | 6 | 0 | 3179 | 1050 | 81 |
| Extrémités seules | 504 | 252 | 68 | 91 | 80 | 81 | 657 | 4 | 0 | 3167 | 1023 | 72 |
| Suite commune seule avec réserve | 512 | 256 | 69 | 91 | 80 | 85 | 10 | 0 | 0 | 2136 | 530 | 54 |
| Sans reprojection | 504 | 252 | 68 | 91 | 80 | 81 | 48 | 4 | 0 | 2060 | 510 | 72 |
| Vérification passive | 504 | 252 | 68 | 91 | 80 | 81 | 651 | 4 | 0 | 3193 | 1033 | 72 |
| Direct | 512 | 256 | 69 | 91 | 80 | 85 | 0 | 0 | 0 | 2125 | 520 | 54 |
| Permutation des entrées | 512 | 256 | 69 | 91 | 80 | 85 | 0 | 0 | 0 | 2125 | 520 | 54 |
| Suite individuelle | 505 | 249 | 66 | 91 | 76 | 82 | 280 | 7 | 0 | 2144 | 587 | 54 |
| Point seul | 489 | 240 | 59 | 90 | 71 | 79 | 486 | 16 | 0 | 3114 | 1285 | 54 |
| Première suite validée | 504 | 251 | 65 | 90 | 77 | 84 | 219 | 5 | 0 | 2064 | 482 | 54 |
| Information prioritaire | 512 | 256 | 69 | 91 | 80 | 85 | 0 | 0 | 0 | 2125 | 520 | 54 |
| Identité facultative | 511 | 255 | 68 | 91 | 79 | 85 | 9 | 1 | 0 | 2127 | 522 | 54 |
| Sans contraposition | 509 | 254 | 67 | 90 | 80 | 84 | 356 | 2 | 0 | 3176 | 1183 | 54 |
| Sans cache | 508 | 254 | 68 | 89 | 80 | 85 | 12 | 2 | 0 | 2144 | 518 | 54 |
| Individuel et extrémités | 505 | 249 | 66 | 91 | 76 | 82 | 280 | 7 | 0 | 2144 | 587 | 54 |
| Sans réserve | 512 | 256 | 69 | 91 | 80 | 85 | 0 | 0 | 0 | 2125 | 520 | 54 |
| Suite commune sans réserve ni extrémités | 506 | 253 | 68 | 88 | 80 | 85 | 26 | 3 | 0 | 2032 | 500 | 72 |
| Sans révision | 509 | 254 | 67 | 90 | 80 | 84 | 356 | 2 | 0 | 3176 | 1183 | 54 |
| Durée uniforme | 498 | 247 | 62 | 89 | 77 | 81 | 102 | 9 | 0 | 1971 | 456 | 54 |

Par rapport à U765, 651 changements de trajectoire, dont 555 dès l'ouverture et 624 entre deux vraies commandes. Six couples supplémentaires dont quatre gains sous chaque apparence. Deux bases progressent sur 72. En fixant la réservation, l'interaction des extrémités et de la preuve commune vaut 512 − 504 − 512 + 502 = **−2 épisodes**. Les dix crédits récupérés ne requièrent pas collectivement les deux ajouts. Sans réservation, l'interaction est **+4 épisodes** et la suppression du calcul impossible répare aussi la perte initiale de six. Aucune supériorité en score sur la preuve commune protégée seule. La vérification des extrémités y économise onze commandes et 111 246 développements.

Le modèle produit des besoins sur les 1 008 ouvertures. 848 tours ont plusieurs propositions. 1 938 suites communes attestées, dont 86 bénéficient d'au moins une reprojection réussie. La disponibilité d'une suite n'établit pas qu'elle change la commande. 1 613 retours mesurables compatibles avec au moins une hypothèse, 512 crédits sans mesure. 1 004 resserrements excluent 3 538 interprétations locales. Les 493 abandons sans suite et les trois fins de budget sont hors de la borne réalisable du banc. Les trajectoires du direct et celles sous inversion des présentations internes sont identiques. L'absence de la loi personnelle coûte une présentation de Y/8/2. La révision est décisive dans trois épisodes. Les formes mobilisées dans les requêtes sont la contraposition et le classement lexicographique.

| Condition | États | Recherches | Arêtes | Branches | Max. | Coupures | CPU pilote | CPU processus | Méd. | p95 | Max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Calcul complet | 808652 | 1175 | 7107101 | 19051 | 32 | 0 | 35,52 | 37,53 | 9,46 | 41,92 | 99,14 | 323 |
| U765 | 1103495 | 2051 | 9731427 | 32151 | 32 | 27 | 48,05 | 50,53 | 8,98 | 38,79 | 99,66 | 250 |
| Extrémités seules | 939085 | 1687 | 8477277 | 28996 | 32 | 18 | 47,65 | 50,05 | 9,08 | 36,86 | 106,15 | 360 |
| Suite commune seule avec réserve | 919898 | 1535 | 7888230 | 21846 | 32 | 0 | 39,86 | 41,97 | 9,75 | 45,43 | 104,89 | 358 |
| Sans reprojection | 808652 | 1175 | 7003040 | 18938 | 32 | 18 | 30,07 | 32,14 | 7,86 | 32,89 | 106,04 | 357 |
| Vérification passive | 944485 | 1698 | 8828739 | 34364 | 32 | 18 | 39,41 | 41,89 | 7,20 | 31,12 | 116,95 | 237 |
| Direct | 808652 | 1175 | 7107101 | 19051 | 32 | 0 | 31,17 | 33,08 | 7,97 | 33,10 | 59,99 | 347 |
| Permutation des entrées | 808652 | 1175 | 7107101 | 19051 | 32 | 0 | 30,69 | 32,59 | 7,90 | 32,90 | 118,30 | 363 |
| Suite individuelle | 945654 | 1593 | 7585925 | 14657 | 12 | 0 | 29,58 | 31,36 | 6,92 | 32,61 | 126,88 | 353 |
| Point seul | 608128 | 2288 | 5434557 | 11430 | 10 | 0 | 27,27 | 29,20 | 6,19 | 15,79 | 121,99 | 251 |
| Première suite validée | 797227 | 1127 | 6985262 | 18807 | 32 | 0 | 29,07 | 30,64 | 7,72 | 31,65 | 133,68 | 234 |
| Information prioritaire | 808652 | 1175 | 7107101 | 19051 | 32 | 0 | 30,55 | 32,34 | 7,98 | 31,55 | 149,42 | 334 |
| Identité facultative | 782370 | 1154 | 6690168 | 16896 | 32 | 0 | 33,22 | 35,23 | 9,11 | 40,72 | 110,59 | 235 |
| Sans contraposition | 1620870 | 2445 | 13606812 | 30646 | 32 | 0 | 57,67 | 60,61 | 11,60 | 40,06 | 103,26 | 276 |
| Sans cache | 1842704 | 2287 | 14470072 | 24186 | 32 | 0 | 47,77 | 50,14 | 13,95 | 44,77 | 106,47 | 250 |
| Individuel et extrémités | 829295 | 1239 | 6759115 | 12019 | 13 | 0 | 35,64 | 37,89 | 9,24 | 41,20 | 109,29 | 353 |
| Sans réserve | 808652 | 1175 | 6991568 | 19051 | 32 | 0 | 36,56 | 39,31 | 9,72 | 40,24 | 139,11 | 322 |
| Suite commune sans réserve ni extrémités | 914946 | 1505 | 7681312 | 20476 | 32 | 18 | 37,09 | 39,52 | 9,85 | 43,35 | 137,22 | 311 |
| Sans révision | 1620870 | 2445 | 13606812 | 30646 | 32 | 0 | 49,92 | 52,63 | 8,66 | 37,94 | 142,96 | 358 |
| Durée uniforme | 416571 | 1099 | 3905829 | 13325 | 20 | 0 | 28,29 | 30,36 | 8,42 | 28,60 | 148,29 | 358 |

CPU en secondes. Latences par tour en millisecondes, perception et recherche comprises. Pour le modèle complet, chargement du graphe 183 ms, premier épisode 90 ms, p95 de perception 5,05 ms et de projection 26,96 ms. Quatre essais concurrents et des contrôles parallèles. Les temps ne constituent pas une mesure isolée de vitesse. Le nombre d'arêtes désigne le compteur de travail qui inclut des comparaisons logiques, sans prétendre à autant de gestes ou de simulations physiques.

## Deux autres usages du même calcul

### U740 · Réserves, 48 situations ouvertes

| Condition | Crédits | Gestes | Trajets modifiés | Suites communes | Coupures | États | Recherches | Arêtes | Branches | Max. | CPU s | Méd. ms | p95 | Pic ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Avant | 31 | 240 | 0 | 0 | 0 | 12412 | 57 | 466905 | 1730 | 32 | 6,28 | 12,03 | 47,58 | 79,80 | 381 |
| Complet | 31 | 234 | 6 | 78 | 0 | 12397 | 56 | 480359 | 1921 | 32 | 5,03 | 11,26 | 42,41 | 63,34 | 415 |
| Direct | 31 | 234 | 6 | 78 | 0 | 12397 | 56 | 480359 | 1921 | 32 | 4,44 | 9,83 | 35,40 | 56,12 | 461 |
| Sans réserve de calcul | 27 | 199 | 8 | 64 | 4 | 12318 | 55 | 461660 | 1766 | 32 | 3,98 | 9,96 | 37,71 | 44,89 | 461 |
| Sans reprojection | 31 | 236 | 4 | 64 | 0 | 12412 | 57 | 473409 | 1924 | 32 | 4,64 | 10,87 | 38,25 | 58,73 | 461 |
| Vérification passive | 31 | 240 | 0 | 0 | 0 | 12412 | 57 | 479853 | 1970 | 32 | 4,38 | 9,56 | 33,51 | 58,25 | 461 |
| Suite courte | 32 | 253 | 32 | 110 | 0 | 12233 | 51 | 581947 | 3258 | 32 | 4,88 | 11,45 | 33,70 | 54,56 | 461 |
| Inversion | 31 | 234 | 6 | 78 | 0 | 12397 | 56 | 480359 | 1921 | 32 | 3,78 | 7,90 | 33,06 | 44,13 | 461 |

Les six modifications réduisent le coût des parcours gagnants de 215 à 209 gestes. La vérification passive restitue les 215. Le modèle et le direct réussissent exactement les mêmes 31 situations que le contrôle. Le spécialiste U690e, l'appel protégé [U742](U742-consultations.md) et la suite courte demeurent à 32. Le gain de six gestes requiert 13 454 unités d'arêtes de plus. La réduction du nombre de gestes n'est pas un gain global de calcul.

### U737 puis U738 · Placement, 1 536 conditions sur 32 bases

| Condition | Crédits | Gestes | Trajets modifiés | Suites communes | Coupures | États | Recherches | Arêtes | Branches | Max. | CPU s | Méd. ms | p95 | Pic ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Avant | 1140 | 22344 | 0 | 0 | 0 | 496224 | 3072 | 31207502 | 108144 | 17 | 215,50 | 6,52 | 13,34 | 77,22 | 461 |
| Complet | 1140 | 22344 | 0 | 2400 | 0 | 496224 | 3072 | 31517366 | 113208 | 18 | 216,30 | 6,50 | 13,38 | 78,75 | 480 |
| Direct | 1140 | 22344 | 0 | 2400 | 0 | 496224 | 3072 | 31517366 | 113208 | 18 | 206,86 | 6,36 | 13,05 | 61,52 | 464 |
| Sans réserve de calcul | 1140 | 22344 | 0 | 2400 | 0 | 496224 | 3072 | 31387814 | 113208 | 18 | 216,33 | 6,50 | 13,29 | 80,33 | 480 |
| Suivi · Avant | 1149 | 22344 | 0 | 0 | 0 | 496224 | 3072 | 31216538 | 108144 | 17 | 167,49 | 4,43 | 10,09 | 71,71 | 460 |
| Suivi · Complet | 1149 | 22344 | 0 | 2400 | 0 | 496224 | 3072 | 31526402 | 113208 | 18 | 164,52 | 4,42 | 10,10 | 65,28 | 477 |
| Suivi · Direct | 1149 | 22344 | 0 | 2400 | 0 | 496224 | 3072 | 31526402 | 113208 | 18 | 165,41 | 4,38 | 9,96 | 65,41 | 464 |

Le suivi maintient les neuf réussites historiques [U738](U738-reprise.md). Les 2 400 certificats supplémentaires par bras actif ne changent aucun geste. Les 309 864 unités d'arêtes supplémentaires ne sont pas justifiées ici. Conserver le témoin avec suivi sans imposer la vérification. Pour les deux familles, CPU processus et pics mémoire se rapportent aux passages mesurés, certains séquentiels dans le même processus, latences à la somme des phases instrumentées par tour.

## Reproduction et décision

Gels `55f0ebfe975dea1804e664fde113c93d23f801bf` et `3a314f1ac4009d5adbd442561b5ab0307bd5b3be`. Le second ajoute uniquement le témoin avec obligations et le registre. Node 24.22.1, copies propres des gels pour les producteurs. Les parcours antérieurs, ponctuels et individuels reproduisent les signatures U765.

```sh
node scripts/unified/guarantee-trials.mjs ../u-lab/U766-service.json.gz
node scripts/unified/guarantee-others.mjs ../u-lab/U766-other stock
node scripts/unified/guarantee-others.mjs ../u-lab/U766-other placements
node scripts/unified/guarantee-others.mjs ../u-lab/U766-other retained
node scripts/unified/guarantee-results.mjs
node --test --test-concurrency=2 tests/unified/common-guarantee.test.mjs tests/unified/common-guarantee-verdict.test.mjs
```

Les familles de placement ont été exécutées par processus indépendants avec le dernier paramètre facultatif `prior`, `model`, `direct`, et, sans suivi, `unbudgeted`. Les rapports vérifient les commandes enregistrées contre les émulateurs. 220 tests communs au gel, dix vérifications ciblées. Pas de promotion. Avant d'élargir l'emploi du calcul, tester une série C encore inédite où les exigences locales sont en opposition et le budget de mesure parfois insuffisant.
