# U773 · Le contexte détermine la valeur d’une expérience

[Protocole gelé](U773-protocole.md) · [Données vérifiées](evidence/U773b-twins.json.gz) · [Fiche de départ](distillation/FT09.md) · [Calcul](../../scripts/unified/referential-results.mjs)

**Sur des structures synthétiques nouvelles, le modèle complet atteint 101/224 couples sous les deux apparences.** Ajouter la possibilité d’un effet distant sans aucun changement local porte ce nombre à 103, deux gains et aucune perte sur ce lot. La conservation de plusieurs lois indiscernables aide le témoin court dans cinq cas et lui coûte deux cas. Le modèle complet n’obtient aucun gain grâce à cette seule correction. Aucune partie du jury n’a été jouée ni utilisée.

Le tirage a suivi le gel `f2ac6c84e92fd4cccaab86f165161ae7caf33413`. Les 112 bases diffèrent chacune par leur scène, avec deux règles initialement indiscernables et deux rendus par base. Chaque traitement affronte 448 épisodes. Les huit mille neuf cent soixante épisodes des vingt traitements et leurs 15 344 commandes sont vérifiés. Le contrôle des préfixes confirme que deux retours identiques n’ont pas conduit à des choix différents au sein d’une paire.

## Ce qui restait possible

Sur 224 couples, 207 permettent une victoire en connaissant la règle. Seize autres réussites sont incompatibles entre elles lorsqu’il faut agir depuis l’image initiale. Même avertie des deux scénarios exacts, la meilleure politique limitée aux observations ne pourrait en obtenir que 191, dont 79 bases complètes. La politique réelle ne reçoit ni la paire de lois ni les deux buts.

Chaque cellule de résultat exige une réussite sous les deux apparences, sur 32 couples par famille. Les deux premières colonnes chiffrées sont les plafonds sous connaissance de la règle puis de la paire. Le témoin local suppose que chaque clic ne touche que sa case. Le témoin groupé renonce au contrôle par origine. Le témoin monotone refuse toute dégradation ou stagnation intermédiaire.

| Famille | Loi connue | Paire connue | Modèle | Relatif seul | Absolu seul | Court | Court tronqué | Silence | Local | Groupé | Monotone |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| relative | 28 | 28 | 16 | 16 | 0 | 14 | 13 | 16 | 11 | 4 | 2 |
| absolute | 30 | 30 | 22 | 0 | 26 | 21 | 19 | 22 | 13 | 12 | 8 |
| chain | 24 | 24 | 6 | 6 | 4 | 6 | 6 | 6 | 7 | 2 | 0 |
| distant | 29 | 29 | 17 | 10 | 10 | 17 | 17 | 19 | 17 | 4 | 17 |
| boundary | 32 | 32 | 30 | 16 | 16 | 30 | 30 | 30 | 30 | 12 | 30 |
| meaning | 32 | 24 | 10 | 11 | 14 | 10 | 10 | 10 | 10 | 3 | 10 |
| rare | 32 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| all | 207 | 191 | 101 | 59 | 70 | 98 | 95 | 103 | 88 | 39 | 67 |

Le modèle complet atteint 44 bases sur les 112, les deux buts ou effets réussis dans les deux rendus. Le modèle avec silence en réussit 46. Le meilleur choix d’une unique classe de convention prise isolément est l’absolue, à 70/224. Ce résultat est supérieur au modèle complet sur la famille absolue, 26 contre 22. La sélection entre deux conventions peut donc coûter des solutions. La forme relative seule ne résout aucune des 32 situations à valeur absolue. L’inverse est également vrai. Une architecture qui imposerait le sens appris sur la première source perdrait cette distinction.

## Deux pertes qui précisent la règle

La conservation des causes compatibles intervient après le choix initial. Par rapport à drop, first change 26 parcours, dont 13 gains, 5 pertes et 8 sans changement de score. Le bilan sous les deux apparences est de +5 et −2. Les deux pertes concernent les bases 6 et 14, où le bénéfice sous la loi conjointe s’accompagne d’une perte sous la loi locale. Le premier geste est toujours identique entre ces deux traitements.

Sur la base 6, six gestes sont disponibles. Il en faut au moins cinq pour la loi locale et six pour l’effet conjoint. Les deux sont réalisables avec une politique commune. Sous le premier rendu, le projet court maintient les deux lois mais joue les sites 3, 16, 9, 21, 0 puis 1. Le dernier geste dément la propagation si le contact est local. Il est trop tard pour rétablir le site 0. Le retrait avait parié sur le contact seul et gagne ce cas par chance. Il perd le cas conjoint. La comparaison complète explore le site 1 en premier et termine les deux, en cinq et six gestes. Sur la base 14 le constat contradictoire laisse un geste pour une correction qui en demanderait davantage.

**Conséquence pour le parent.** Garder l’alternative compatible est nécessaire à certains transferts. Il faut aussi conserver la possibilité d’agir une fois l’information obtenue. Comparer le coût des corrections encore réalisables après chaque prévision à la marge de gestes, avant de privilégier un détour. C’est une hypothèse de travail à comparer au classement informatif existant.

Le carré drop, ranked, first et model donne 95, 101, 98 et 101. L’interaction totale vaut −3, avec cinq compensations et deux contributions de signe opposé. Le classement complet résout les deux pertes et un autre cas. Aucune paire n’exige ici les deux ajouts simultanément.

## Un silence mesurable

Dans les bases 56 et 64, la règle distante peut ne rien modifier lorsque le destinataire est absent. U772 complet propose seulement un changement et arrête l’activité devant la réponse vide. Le témoin silent avait prévu les deux réponses. La lecture inchangée réfute les hypothèses qui auraient modifié la case. Le moteur essaie ensuite un site possédant un destinataire et gagne dans les deux rendus.

Sur la base 56, petit rendu, même premier geste 24, puis les sites 27 et 17 au lieu d’une abstention. Sur la base 64, grand rendu, même premier geste 13, puis 11 et 0. Dans les rendus opposés, le premier geste change également. Les deux gains ne sont donc pas attribuables exclusivement à une révision après coup. La disponibilité d’un contraste change aussi la priorité. L’effet silencieux fait passer le nombre de retours sans explication de neuf à zéro, avec six gestes supplémentaires. Une mesure manquante n’a jamais cette valeur.

## Ce que le rendu change

Le modèle réussit 126 fois sur le petit rendu et 101 fois sur le grand. Les 25 écarts de score vont dans le même sens. Sur le grand rendu, dès l’ouverture, le budget des hypothèses est insuffisant dans 21 cas, celui du regroupement dans deux autres, et la formation du projet échoue par manque de capacité dans les deux derniers. Le motif reconnu sur une petite scène reste disponible dans le code. La charge des autres inférences dépend du rendu. Les deux apparences changent à la fois les couleurs, l’échelle et la position. L’effet isolé du grossissement reste à établir.

En particulier, le lecteur calcule une association pour chaque orientation, matérialise toutes les affectations cohérentes puis privilégie le meilleur pouvoir explicatif. Le prochain contrôle retardera la matérialisation des conséquences moins bien étayées tout en conservant les égalités et les invalidations. Le plafond de 32 branches et les coûts des calculs de regroupement seront maintenus.

La famille rare reste entièrement ouverte pour le modèle. En présence d’une origine unique pour un signe, la comparaison avec retrait d’une origine ne sait pas induire une règle stable. Le regroupement sans cette garantie gagne deux cas de cette famille et en perd 64 dans l’ensemble. Pour les buts contradictoires, une abstention et une impossibilité ne sont pas interchangeables. Huit bases par famille autorisent un parcours passant par les deux buts possibles.

## Tous les traitements

« Complet » exige quatre crédits sur une base. « Partiel » désigne de un à trois. Les arrêts incluent les absences de geste à l’ouverture. Les gains et pertes se rapportent au modèle complet, sur les deux rendus. Les commandes différentes se comptent par épisode dès la première différence, abstention comprise. « Neutres » en isole les changements sans incidence sur le score.

| Bras | Petit | Grand | Deux | Complet | Partiel | Aucun départ | Arrêts | Gestes | Gains | Pertes | Parcours différents | Neutres |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 126 | 101 | 101 | 44 | 27 | 186 | 215 | 929 | 0 | 0 | 0 | 0 |
| prior | 126 | 101 | 101 | 44 | 27 | 186 | 215 | 929 | 0 | 0 | 0 | 0 |
| ranked | 126 | 101 | 101 | 44 | 27 | 186 | 215 | 929 | 0 | 0 | 0 | 0 |
| first | 121 | 98 | 98 | 41 | 30 | 186 | 218 | 951 | 0 | 3 | 54 | 46 |
| drop | 116 | 95 | 95 | 39 | 30 | 186 | 231 | 924 | 0 | 6 | 54 | 38 |
| unlinked | 121 | 98 | 98 | 41 | 30 | 186 | 218 | 951 | 0 | 3 | 54 | 46 |
| neutral | 116 | 95 | 95 | 39 | 30 | 186 | 231 | 924 | 0 | 6 | 54 | 38 |
| silent | 129 | 103 | 103 | 46 | 25 | 186 | 210 | 935 | 2 | 0 | 53 | 48 |
| silentfirst | 123 | 99 | 99 | 42 | 29 | 186 | 215 | 959 | 2 | 4 | 101 | 86 |
| silentdrop | 119 | 96 | 96 | 40 | 29 | 186 | 227 | 936 | 2 | 7 | 101 | 79 |
| direct | 126 | 101 | 101 | 44 | 27 | 186 | 215 | 929 | 0 | 0 | 0 | 0 |
| permuted | 126 | 101 | 101 | 44 | 27 | 186 | 215 | 929 | 0 | 0 | 0 | 0 |
| relative | 69 | 59 | 59 | 23 | 19 | 290 | 312 | 619 | 12 | 54 | 150 | 9 |
| absolute | 76 | 70 | 70 | 27 | 19 | 264 | 294 | 629 | 16 | 47 | 148 | 15 |
| local | 108 | 88 | 88 | 22 | 61 | 144 | 239 | 952 | 9 | 22 | 142 | 69 |
| pooled | 52 | 39 | 39 | 17 | 12 | 340 | 357 | 380 | 2 | 64 | 172 | 28 |
| noSymbol | 0 | 0 | 0 | 0 | 0 | 440 | 448 | 44 | 0 | 101 | 258 | 31 |
| monotone | 76 | 67 | 67 | 27 | 19 | 270 | 299 | 552 | 0 | 34 | 84 | 0 |
| disabled | 0 | 0 | 0 | 0 | 0 | 434 | 448 | 14 | 0 | 101 | 264 | 37 |
| rebuild | 126 | 101 | 101 | 44 | 27 | 186 | 215 | 929 | 0 | 0 | 0 | 0 |

Le calcul direct, la permutation et la reconstruction intégrale retrouvent les mêmes décisions que le modèle. Refaire la recherche à chaque pas coûte 975 recherches contre 361. L’atlas mobilise ici quatre formes dans les preuves du modèle, dont l’induction du mode, la comparaison lexicographique, la réfutation et la détection de cavités. Leur apparition ne prouve pas leur nécessité. Les commandes restantes après retrait de la lecture des signes ou du calcul entier viennent d’autres propositions du moteur. Elles ne donnent aucun crédit.

## Calcul et reproductibilité

Mesures sur les 448 épisodes de chaque bras. La colonne branches est le cumul par décision, la suivante son maximum. CPU du processus en secondes, chargement du graphe puis somme des instanciations en millisecondes. Le temps par décision inclut le choix, le geste engagé dans le modèle et la réception. Les processus étaient concurrents. Ces chiffres ne constituent pas une comparaison stable de vitesse.

| Bras | Dév. | Recherches | Arêtes | Enquêtes | Sondes | Tests | Branches | Max. | CPU | Chargement | Instances | Médiane / p95 / max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 361 | 361 | 14420859 | 896 | 106 | 1003763 | 10759 | 31 | 8,75 | 175,3 | 138,9 | 3,68 / 10,77 / 64,76 | 362 |
| prior | 361 | 361 | 14418154 | 896 | 106 | 1003763 | 10759 | 31 | 8,70 | 168,2 | 140,4 | 3,65 / 10,88 / 65,03 | 361 |
| ranked | 361 | 361 | 14420695 | 896 | 106 | 1003763 | 10759 | 31 | 8,83 | 169,0 | 137,6 | 3,65 / 11,24 / 59,13 | 364 |
| first | 356 | 356 | 14422424 | 896 | 106 | 1003802 | 10801 | 31 | 8,88 | 178,5 | 132,8 | 3,83 / 10,80 / 72,27 | 364 |
| drop | 374 | 374 | 14413459 | 896 | 80 | 1003766 | 10755 | 31 | 9,16 | 231,8 | 142,5 | 3,87 / 11,88 / 70,90 | 362 |
| unlinked | 356 | 356 | 14432336 | 896 | 106 | 1003802 | 10801 | 31 | 9,55 | 230,6 | 140,4 | 3,90 / 11,41 / 80,87 | 363 |
| neutral | 374 | 374 | 14423291 | 896 | 80 | 1003766 | 10755 | 31 | 9,45 | 225,6 | 147,6 | 3,81 / 11,56 / 68,19 | 362 |
| silent | 381 | 370 | 14442588 | 896 | 186 | 1003784 | 10802 | 31 | 8,84 | 219,3 | 151,1 | 3,86 / 10,86 / 82,49 | 362 |
| silentfirst | 376 | 365 | 14448979 | 896 | 210 | 1003827 | 10846 | 31 | 9,90 | 276,4 | 151,9 | 4,55 / 12,98 / 84,63 | 361 |
| silentdrop | 393 | 382 | 14442437 | 896 | 186 | 1003798 | 10810 | 31 | 10,16 | 268,8 | 147,9 | 4,51 / 12,87 / 89,82 | 365 |
| direct | 361 | 361 | 14420859 | 896 | 106 | 1003763 | 10759 | 31 | 10,16 | 289,3 | 43,1 | 4,36 / 13,01 / 52,05 | 343 |
| permuted | 361 | 361 | 14420859 | 896 | 106 | 1003763 | 10759 | 31 | 10,17 | 277,4 | 153,0 | 4,53 / 12,82 / 92,93 | 362 |
| relative | 308 | 308 | 8272496 | 896 | 52 | 576974 | 9005 | 31 | 7,44 | 168,8 | 132,9 | 3,82 / 10,23 / 62,51 | 362 |
| absolute | 297 | 297 | 8260468 | 896 | 66 | 576831 | 8905 | 31 | 7,56 | 170,0 | 140,6 | 3,78 / 10,35 / 62,13 | 359 |
| local | 308 | 308 | 14359406 | 896 | 0 | 1003756 | 10766 | 31 | 8,23 | 169,8 | 131,1 | 3,28 / 10,09 / 93,21 | 360 |
| pooled | 154 | 154 | 13764078 | 896 | 44 | 1002006 | 8254 | 31 | 6,45 | 165,4 | 136,2 | 3,99 / 10,86 / 64,41 | 358 |
| noSymbol | 82 | 82 | 10501894 | 896 | 0 | 788234 | 6778 | 30 | 4,81 | 196,8 | 128,4 | 4,11 / 9,25 / 56,65 | 349 |
| monotone | 319 | 319 | 14087247 | 896 | 22 | 1002967 | 9462 | 31 | 7,00 | 192,1 | 131,5 | 3,71 / 9,70 / 67,88 | 366 |
| disabled | 0 | 0 | 274374 | 448 | 0 | 145320 | 2044 | 29 | 3,08 | 190,7 | 140,1 | 3,18 / 7,35 / 50,97 | 158 |
| rebuild | 975 | 975 | 14781946 | 896 | 106 | 1004377 | 11736 | 31 | 7,80 | 191,5 | 117,5 | 3,36 / 9,28 / 68,88 | 362 |

Aucune écriture durable d’apprentissage. Les données de cette expérience deviennent des données de développement. Une qualification nouvelle demandera un autre gel et de nouvelles structures. Les archives permettent d’examiner les prévisions et l’arrêt effectif sans relancer le modèle. Les 19 contrôles ciblés sont passés sur Node 24.22.1.

```sh
node scripts/unified/referential-study.mjs
node scripts/unified/referential-results.mjs
node --test --test-concurrency=2 tests/unified/common-referential-results.test.mjs tests/unified/common-referential.test.mjs tests/unified/common-projection-verdict.test.mjs tests/unified/common-projection-support.test.mjs
```
