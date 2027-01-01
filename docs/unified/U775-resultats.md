# U775 · Le calcul différé se transfère, la lecture des signes reste fragile

[Protocole](U775-protocole.md) · [Données des vingt bras](evidence/U775b-trios.json.gz) · [Vérification](../../tests/unified/common-trio-verdict.test.mjs) · [Fiche FT09](distillation/FT09.md)

La construction différée apporte **20 gains sur 240 et aucune perte** à prévision du silence identique. Les gains touchent 11 bases sur 120, dont neuf sont désormais réussies sous les deux lois et les deux apparences. Le transfert concerne le calcul sous contrainte sur de nouvelles structures synthétiques. Il ne mesure ni une acquisition durable ni un gain natif.

## U775b · Un seul tirage

SHA `71ef99241d4bc7ee9f67216c556e2a004fe4fe03`. Les 150 modules et les 20 politiques ont les mêmes empreintes que dans U774. Les trois unités donnent des résultats distincts.

| Unité de réussite | Avant | Différé | Sans les signes | Direct équivalent |
|---|---:|---:|---:|---:|
| Épisodes, apparences comptées séparément, sur 480 | 90 | 130 | 144 | 130 |
| Base et loi sous les deux apparences, sur 240 | 44 | 64 | 71 | 64 |
| Base complète sous les deux lois et les deux apparences, sur 120 | 20 | 29 | 33 | 29 |

Les 56 parcours différents par rapport au calcul exhaustif divergent dès la première décision, dont 16 sans modifier l’issue. Faire payer la construction de toutes les hypothèses ramène à 44. Le direct et la permutation reproduisent les décisions du modèle. L’interaction entre l’anticipation du silence et le délai de construction vaut 64 − 44 − 64 + 44 = **0**. Aucune base ne requiert les deux. Quatre parcours changent avec le silence seul à construction différée égale.

La base 12 illustre le transfert. Dans le grand rendu, la version exhaustive s’arrête à la limite des hypothèses. Le modèle évalue les 21 candidatures, en concrétise une et écarte les vingt de rang inférieur. Sous la première loi, l’essai sur le site 14 contredit l’effet projeté. Seul le contact est retenu. Le modèle reprend par les sites 1, 3 et 4 et reçoit le crédit. Les numéros sont les indices du vérificateur, absents de la décision.

Sur 4 216 candidatures à l’ouverture, le calcul différé en réalise 1 780 et en écarte 2 152 sans construction complète. Les 284 restantes relèvent de 20 épisodes où l’arbitrage est interrompu. Le contrôle qui débite toutes les réalisations en ouvre 2 624 et suspend 110 épisodes. Le CPU total ne baisse pas, car les solutions permises ouvrent de nouveaux parcours.

## Contre-exemples et suites

- **Un signe peut être trompeur.** Retirer l’information symbolique gagne 18 cas sur les leurres et un cas sur les buts concurrents, mais perd les 12 réussites à propagation multiple. Sur la base 61, la cible est ambiguë. Sans signe, le calcul retrouve les sites 4 et 23 sous les deux lois. Une suppression définitive du symbole détruit des connaissances utiles.
- **Une loi d’effet peut interdire la solution à tort.** Le modèle échoue sur les 20 lois physiquement réalisables à liaisons réciproques. Le contact seul en réussit neuf. Sur la base 21, première loi, le plan manque sous la propagation retenue, alors que les sites 11 et 22 suffisent sous l’autre hypothèse. Sur l’ensemble, le contact seul gagne 14 cas et en perd 12. Le prochain essai devra conserver la propagation tant qu’elle reste plausible et rouvrir l’hypothèse concurrente lorsqu’un projet ne trouve aucun moyen.
- **Un seul appui est fragile.** L’induction tolérant une seule origine gagne quatre cas de signes rares, tous sous la première convention. Aucune de ces bases n’est résolue sous les deux conventions. Deux pertes sur des leurres, 28 bases complètes contre 29.
- **Une limite d’observation subsiste.** Le plafond avec la loi fournie est 204. Si seule la paire est fournie, le plafond tombe à 184. Sur les 140 lois réalisables que le modèle ne réussit pas sous les deux apparences, la première alerte ou l’arrêt dans la grande vue sont l’absence de relation transférable (58), une cible ambiguë (36), l’absence de combinaison trouvée (21), la limite d’hypothèses (10), une différence sans action (8), une opération non établie (5) ou une capacité épuisée (2). Cette ventilation ne démontre pas que chaque alerte soit la cause de l’échec.

## Par famille

Loi et paire sont les plafonds calculés hors du modèle. Les autres colonnes exigent les deux apparences. Le contrôle silence seul est explicit. Les gains du différé viennent de fork (+2), geometry (+10), distractor (+6) et delayed (+2).

| Famille | Loi | Paire | Combiné | Relatif | Absolu | Court | Court tronqué | Silence seul | Local | Groupé | Monotone |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| fork | 24 | 24 | 12 | 8 | 8 | 11 | 11 | 10 | 10 | 12 | 3 |
| loop | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 9 | 0 | 0 |
| geometry | 40 | 40 | 32 | 18 | 16 | 31 | 31 | 22 | 29 | 32 | 26 |
| distractor | 40 | 40 | 16 | 8 | 8 | 15 | 15 | 10 | 14 | 14 | 12 |
| sparse | 40 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 0 |
| delayed | 40 | 30 | 4 | 3 | 3 | 4 | 4 | 2 | 4 | 4 | 4 |
| all | 204 | 184 | 64 | 37 | 35 | 61 | 61 | 44 | 66 | 66 | 45 |

## Comparaisons et coûts

Bases partielles de un à trois crédits. Gains et pertes mesurent l’écart à model par couple base et loi. Parcours distincts et écarts neutres portent sur les épisodes.

| Bras | Petit | Grand | Deux | Complet | Partiel | Aucun départ | Arrêts | Gestes | Gains | Pertes | Parcours différents | Neutres |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 0 | 0 | 0 |
| prior | 46 | 44 | 44 | 20 | 5 | 364 | 390 | 322 | 0 | 20 | 60 | 20 |
| explicit | 46 | 44 | 44 | 20 | 5 | 364 | 390 | 322 | 0 | 20 | 56 | 16 |
| lazy | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 0 | 4 | 4 |
| paid | 46 | 44 | 44 | 20 | 5 | 378 | 390 | 308 | 0 | 20 | 58 | 18 |
| direct | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 0 | 0 | 0 |
| permuted | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 0 | 0 | 0 |
| first | 63 | 62 | 61 | 26 | 10 | 320 | 353 | 465 | 0 | 3 | 26 | 21 |
| drop | 63 | 62 | 61 | 26 | 10 | 320 | 353 | 465 | 0 | 3 | 26 | 21 |
| local | 70 | 66 | 66 | 19 | 31 | 218 | 329 | 628 | 14 | 12 | 141 | 87 |
| relative | 40 | 37 | 37 | 16 | 6 | 364 | 397 | 342 | 5 | 32 | 88 | 13 |
| absolute | 35 | 35 | 35 | 15 | 5 | 374 | 408 | 306 | 2 | 31 | 94 | 26 |
| ranked | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 0 | 0 | 0 |
| monotone | 47 | 45 | 45 | 20 | 6 | 360 | 388 | 318 | 0 | 19 | 40 | 2 |
| pooled | 69 | 66 | 66 | 28 | 12 | 306 | 345 | 472 | 4 | 2 | 24 | 11 |
| noSymbol | 73 | 71 | 71 | 33 | 6 | 318 | 334 | 461 | 19 | 12 | 84 | 22 |
| unlinked | 63 | 62 | 61 | 26 | 10 | 320 | 353 | 465 | 0 | 3 | 26 | 21 |
| plainFirst | 63 | 62 | 61 | 26 | 10 | 320 | 353 | 465 | 0 | 3 | 28 | 23 |
| rebuild | 66 | 64 | 64 | 29 | 7 | 320 | 350 | 450 | 0 | 0 | 0 | 0 |
| disabled | 3 | 3 | 3 | 0 | 3 | 446 | 474 | 52 | 2 | 63 | 158 | 26 |

9 600 épisodes. Les 8 091 gestes ont été rejoués. CPU par processus en secondes, chargement et cumul des créations d’instances en millisecondes, puis temps par décision. Les bras ont travaillé par groupes concurrents. Les temps ne sont pas une preuve de vitesse.

| Bras | Dév. | Recherches | Arêtes | Enquêtes | Sondes | Tests | Branches | Max. | CPU | Chargement | Instances | Médiane / p95 / max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 670 | 288 | 10669142 | 960 | 52 | 844516 | 9516 | 32 | 6,39 | 172,4 | 150,1 | 3,80 / 10,66 / 61,97 | 360 |
| prior | 510 | 224 | 10354684 | 960 | 40 | 844200 | 8930 | 32 | 6,08 | 168,6 | 151,1 | 3,89 / 11,01 / 62,16 | 364 |
| explicit | 510 | 224 | 10355072 | 960 | 44 | 844200 | 8930 | 32 | 5,95 | 168,9 | 145,8 | 4,01 / 10,80 / 67,56 | 358 |
| lazy | 670 | 288 | 10668754 | 960 | 48 | 844516 | 9516 | 32 | 6,61 | 170,8 | 147,7 | 3,85 / 11,05 / 66,72 | 363 |
| paid | 510 | 224 | 10619124 | 960 | 44 | 844988 | 9698 | 32 | 6,00 | 196,4 | 157,0 | 3,94 / 10,35 / 61,21 | 360 |
| direct | 670 | 288 | 10669142 | 960 | 52 | 844516 | 9516 | 32 | 6,33 | 197,6 | 41,6 | 4,05 / 10,54 / 30,43 | 351 |
| permuted | 670 | 288 | 10669142 | 960 | 52 | 844516 | 9516 | 32 | 6,53 | 198,5 | 149,3 | 3,92 / 10,71 / 63,14 | 358 |
| first | 668 | 286 | 10674866 | 960 | 52 | 844544 | 9561 | 32 | 6,53 | 190,1 | 145,1 | 3,86 / 10,49 / 60,22 | 363 |
| drop | 668 | 286 | 10674866 | 960 | 52 | 844544 | 9561 | 32 | 6,58 | 227,4 | 148,2 | 3,81 / 10,18 / 62,65 | 362 |
| local | 264 | 264 | 10699204 | 960 | 0 | 844848 | 9750 | 32 | 6,78 | 225,0 | 145,0 | 3,30 / 10,20 / 79,40 | 360 |
| relative | 432 | 213 | 6032011 | 960 | 32 | 474821 | 8153 | 32 | 5,74 | 234,0 | 144,8 | 3,66 / 9,35 / 69,14 | 362 |
| absolute | 428 | 208 | 6018800 | 960 | 46 | 474788 | 8074 | 32 | 6,06 | 233,2 | 154,2 | 3,79 / 9,66 / 61,83 | 359 |
| ranked | 670 | 288 | 10669142 | 960 | 52 | 844516 | 9516 | 32 | 6,44 | 196,9 | 148,8 | 3,93 / 9,90 / 61,82 | 362 |
| monotone | 648 | 268 | 10584566 | 960 | 12 | 844232 | 9046 | 32 | 5,86 | 197,1 | 146,8 | 4,06 / 10,38 / 64,00 | 361 |
| pooled | 688 | 306 | 10752315 | 960 | 52 | 845090 | 10132 | 32 | 6,78 | 197,6 | 147,0 | 3,76 / 10,57 / 59,75 | 359 |
| noSymbol | 276 | 218 | 8380922 | 960 | 39 | 660210 | 9237 | 32 | 6,25 | 191,3 | 152,2 | 3,72 / 10,29 / 58,47 | 363 |
| unlinked | 668 | 286 | 10679914 | 960 | 52 | 844544 | 9561 | 32 | 6,30 | 169,1 | 141,3 | 3,64 / 10,82 / 87,24 | 364 |
| plainFirst | 668 | 286 | 10674526 | 960 | 48 | 844544 | 9561 | 32 | 6,30 | 170,9 | 137,1 | 3,57 / 9,87 / 126,12 | 362 |
| rebuild | 946 | 558 | 10786144 | 960 | 52 | 844786 | 9928 | 32 | 6,23 | 176,9 | 138,5 | 3,73 / 9,49 / 133,47 | 360 |
| disabled | 0 | 0 | 129390 | 480 | 0 | 100630 | 2006 | 27 | 3,17 | 173,1 | 147,4 | 2,77 / 6,57 / 118,42 | 160 |

## Reproduction

Le premier contrôle strict a détecté la conversion de 60 coordonnées −0 en 0 par JSON dans les directions opposées. La vérification a été reprise en normalisant le zéro de la direction dès l’inversion. Le JSON d’origine et celui de la régénération sont identiques. Ni nouveau tirage ni remplacement des mesures. La commande de vérification recalcule les structures depuis le SHA archivé, les empreintes, les comptes et les transitions.

```sh
node scripts/unified/trio-study.mjs
node --test tests/unified/common-trio-verdict.test.mjs
```

Ce lot entre désormais en développement. Les comparaisons ultérieures sur les mêmes données ne seront pas comptées comme indépendantes. Le témoin U447z et le pilote restent intacts. Aucun accès au jury.
