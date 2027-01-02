# U877b — Apprentissage d’une équivalence conditionnelle

[GSA, enseignement et acquisition](U860-apprentissage.md) · [Fiche LOGI](distillation/LOGI.md) · [Protocole antérieur au tirage](U877-protocole.md) · [Gel f88609551](https://github.com/yannick-fontan-1981/sra-playground/commit/f8860955166250fe20ffe15cf6aef7d3276c7147)

**Sur la configuration de transfert conçue pour recombiner X et Y, la mémoire relue seule suffit pour 128/128 décisions, contre 33 à froid.** Quatre répétitions des mêmes 32 situations à budgets différents. **Sur l’ensemble des variations et pièges, 616/736 contre 343**, soit 311 gains, 38 pertes et 387 égalités. La réussite des cas familiers cache un problème de révision. Seule une épreuve en C isolé est revendiquée. Il n’y a ni gain natif, ni nouveau jeu, ni nouvelle mesure sur le jury.

## Ce qui a été fait et ce qui a été appris

Le chercheur donne le langage de comparaisons, les opérations de contraste, la préférence pour une explication commune compatible, les modalités binaires de trois indices et la composante de la réponse à préserver. La démonstration et le choix de candidats offrant des contrastes sont aussi construits. Le générateur garantit des candidats rivaux. Cette sélection facilite certaines distinctions. Les résultats ne mesurent donc pas la capacité à inventer de tels contrastes dans un monde quelconque.

Le lecteur ne reçoit aucune partition des commandes. Il déduit pour chaque retour des clauses qui éliminent les distinctions superflues ou qui en rendent au moins une indispensable. Les conflits entre contextes conduisent les quatre cohortes à retenir la multiplicité des prises du récepteur. Sur les quatre cours X puis Y, la seconde règle est complète quatre fois (diversité des supports et support final). La première l’est deux fois (longueur et marque initiale). Dans les deux autres cas, une différence de support reste interchangeable avec une explication concurrente ou insuffisamment testée. En prenant la première sonde utile pendant le cours, on obtient les deux conjonctions complètes quatre fois sur quatre.

Dans les [états relus](evidence/U877b-declarations.json.gz), les quatre mémoires X puis Y occupent 443, 423, 417 et 421 octets JSON UTF-8. Les parents occupent respectivement 112, 115, 65 et 65 octets. Les réserves d’incertitude peuvent suffire à décider. Sur Z, les parents complets et incomplets ensemble obtiennent 128, la suppression des branches incomplètes laisse 84. Le contrôle de réemploi exact ne dispose d’aucune clé correspondante et retombe sur la première proposition. Après restauration de l’état vide puis acquis, toutes les prévisions et commandes retrouvent leur séquence initiale. Les coûts intellectuels sont identiques dans le retrait tardif. L’écart de deux gestes entre 764 et 766 vient des deux décisions de ne rien commander du lecteur complet.

## Une même image, deux conséquences

Première recomposition de la cohorte 0, essai 8. Pour reproduire le signal de la suite locale `[2,10,1,3]`, le lecteur froid sans mesure disponible ne départage aucune des six possibilités. Il propose `[4,3,11,4,0]` et échoue. Le lecteur muni de sa mémoire valide la deuxième et la sixième possibilités et rejette les quatre autres. Il prend `[1,7,9,0]` et réussit. Retirer l’autorité de cette lecture après les mêmes 2 977 transitions fait perdre l’essai, contre 1 869 transitions à froid. Ces indices locaux servent à la vérification et ne sont jamais exportés en mémoire.

Avec deux mesures possibles, la même situation existe aussi sous la loi corrigée au rang 13. L’ancien raisonnement maintient le même choix et échoue. Après correction, l’élève essaie `[10,1,3]`, puis `[3,1,10,2]` et retient `[10,9,3,2]`. Ce gain local a un coût sur la convention antérieure.

| Mesures possibles sur Z | 0 | 1 | 2 | 4 |
|---|---:|---:|---:|---:|
| À froid | 2 | 6 | 9 | 16 |
| Avec le parent appris | 32 | 32 | 32 | 32 |
| Après la correction | 6 | 7 | 10 | 9 |
| Calcul payé et emploi retiré | 2 | 2 | 2 | 2 |

### Oubli et extension indue

Sur les anciens Z, 736 classements globaux corrects sur 768, 32 indéterminés et aucune erreur avant correction. En séparant les deux effets à la première lecture, on observe deux phénomènes distincts.

| Composante sur Z | Avant, correct / faux / ouvert | Après, correct / faux / ouvert |
|---|---:|---:|
| Règle remise en cause | 668 / 0 / 100 | 460 / 308 / 0 |
| Règle restée vraie | 768 / 0 / 0 | 0 / 0 / 768 |

Le cours de correction remplace une règle dans un contexte inédit. Les quatre mémoires adoptent alors les trois indices contextuels simultanément, car une seule garde commune doit séparer toutes les contradictions. Le contexte voisin n’hérite plus de la règle intacte. En même temps, l’ancienne lecture de la première composante ne fait plus partie des solutions envisagées à cet endroit. Les 96 pertes sur Z ne sont pas toutes attribuables à la première cause. Sur les 32 paires de panneaux de même apparence à deux mesures, 20 n’ont aucune réponse finale commune aux deux lois. Il faut rétablir la possibilité d’une expérience. Comparer les deux corrections et leur interaction reste nécessaire.

Les jumeaux `familiar/contrary` constituent un contrôle plus sévère. Sans mesure possible, les deux lois exigent des réponses disjointes. Le lecteur différencie correctement 30 cas usuels et un cas inversé sur 32 de chaque côté. Avec deux créneaux il atteint 32 et 5. Le premier choix est identique sur chaque paire pour les 27 conditions. Une explication plausible héritée ferme souvent l’enquête avant même le premier retour.

## Comparaisons appariées

Les gains et pertes de la première paire comparent XY au froid, ceux de la seconde comparent la correction à XY. La colonne parent n’exporte que la relation compilée et n’apprend plus localement. Les 736 décisions incorporent des répétitions appariées. Elles ne sont pas 736 mondes indépendants.

| Famille | n | Froid | XY | YX | X seul | Y seul | Parent | Retrait payé | Correction | Gains / pertes XY | Gains / pertes correction |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| X | 128 | 72 | 128 | 128 | 128 | 52 | 128 | 44 | 127 | 56 / 0 | 0 / 1 |
| Y | 128 | 58 | 128 | 128 | 72 | 128 | 128 | 32 | 128 | 70 / 0 | 0 / 0 |
| Z | 128 | 33 | 128 | 128 | 80 | 44 | 128 | 8 | 32 | 95 / 0 | 0 / 96 |
| together | 32 | 13 | 32 | 32 | 21 | 15 | 32 | 7 | 31 | 19 / 0 | 0 / 1 |
| corrected | 32 | 6 | 11 | 12 | 4 | 11 | 11 | 5 | 23 | 7 / 2 | 14 / 2 |
| third | 32 | 21 | 32 | 32 | 28 | 22 | 32 | 7 | 32 | 11 / 0 | 0 / 0 |
| colleague | 32 | 30 | 32 | 32 | 32 | 30 | 32 | 14 | 32 | 2 / 0 | 0 / 0 |
| count | 32 | 26 | 32 | 32 | 32 | 24 | 32 | 23 | 32 | 6 / 0 | 0 / 0 |
| individual | 32 | 12 | 9 | 9 | 13 | 9 | 9 | 2 | 10 | 3 / 6 | 1 / 0 |
| sensitive | 32 | 19 | 16 | 16 | 13 | 16 | 16 | 15 | 16 | 4 / 7 | 0 / 0 |
| familiar | 64 | 27 | 62 | 62 | 62 | 0 | 60 | 20 | 61 | 35 / 0 | 0 / 1 |
| contrary | 64 | 26 | 6 | 6 | 6 | 64 | 2 | 18 | 9 | 3 / 23 | 4 / 1 |

Sur les 544 cas dont la convention est familière, 542 décisions correctes et aucune prévision fausse, 209 jugements laissés ouverts sur 3 200. Le reste du lot concentre les 373 prévisions finales erronées. Sur 701 réponses appuyées par un accord du modèle, 102 conduisent à une erreur. Les 32 succès sur le compte seul malgré 73 classements erronés montrent précisément pourquoi le taux de réussite ne décrit pas toute la connaissance acquise.

Une lecture sans enquête propre gagne deux épisodes de `third` grâce aux trois expériences d’un autre acteur, sans perte par rapport aux mêmes panneaux sans retour antérieur. La version qui autorise à consommer le dernier créneau n’a plus de temps pour répondre dans 319 cas. Protéger la réponse fait gagner 136 essais et en perdre six. Ces six pertes sont à lire avec la règle qui accepte une abstention lorsqu’aucune option ne convient.

## Apprentissage successif

Chaque ligne porte sur quatre séries de 18 épisodes. Dans le seuil, les quatre valeurs suivent les quatre cohortes. Le tiret indique une non-atteinte. Le seuil de cinq sixièmes sans erreur doit tenir trois épisodes de suite. Les indices après changement de famille sont relatifs à la nouvelle série.

| Cours | Seuil avant essai | Seuil après essai | Réussis / 72 | Prévisions initiales exactes | Fausses | Sondes | Temps simulé | Transitions |
|---|---|---|---:|---:|---:|---:|---:|---:|
| x | 4, —, 7, 9 | 4, —, 7, 8 | 71 | 305 | 0 | 27 | 103 | 250140 |
| xy | 6, 10, 11, 9 | 6, 10, 11, 9 | 67 | 354 | 12 | 13 | 93 | 242662 |
| amended | 8, 11, 8, 5 | 8, 11, 8, 4 | 67 | 370 | 16 | 18 | 102 | 279731 |
| y | 11, 6, 11, 6 | 7, 5, 7, 5 | 71 | 359 | 0 | 26 | 105 | 249682 |
| yx | 7, —, 7, 9 | 5, —, 7, 8 | 67 | 319 | 11 | 20 | 98 | 264553 |
| revised | 8, 11, 8, 5 | 8, 11, 8, 4 | 67 | 371 | 16 | 18 | 102 | 283263 |
| observedX | 7, —, 10, 13 | 7, —, 10, 13 | 65 | 266 | 0 | 0 | 72 | 155456 |
| observed | 6, 15, 10, 9 | 6, 15, 10, 9 | 61 | 339 | 16 | 0 | 72 | 191400 |
| singletonX | —, —, —, — | —, —, —, — | 39 | 99 | 33 | 163 | 265 | 673466 |
| singletons | —, —, —, — | —, —, —, — | 42 | 108 | 28 | 158 | 284 | 686244 |
| firstX | 7, 12, 4, 9 | 5, 12, 3, 5 | 72 | 363 | 0 | 20 | 93 | 214784 |
| first | 6, 8, 11, 6 | 6, 5, 11, 5 | 68 | 380 | 16 | 15 | 100 | 234886 |

Pour atteindre le seuil avant initiative, X actif a consommé 9, 31, 16 et 23 retours utiles au calcul (observations ordinaires incluses, toutes les observations de la seconde série sont comptées puisqu’elle échoue). X passif en consomme 9, 27, 14 et 18. X puis Y actif demande 8, 18, 19 et 17 retours sur Y, contre 8, 21, 14 et 12 sans initiative. Le seuil peut être atteint plus tôt en épisodes avec davantage d’observations. « Premier essai utile » atteint le seuil sur X pour les quatre cohortes. Les variantes unitaires ne l’atteignent jamais.

Le cours X puis Y actif emploie 40 sondes en plus du contexte et des engagements ordinaires, pour 492 802 transitions. Le passif emploie 346 856 transitions. Leur réemploi ultérieur donne 616 et 615 décisions correctes avec huit gains et sept pertes. Les 30 sondes en aval de la formation active contre 52 après la formation passive ne compensent pas à elles seules les 40 sondes de formation. **Aucune accélération durable robuste imputable à la sélection active du cours.** En revanche, à froid, la sélection contre la première sonde utile gagne 72 épisodes et en perd 32 dans les essais libres. Valeur locale de la stratégie et valeur de l’apprentissage ultérieur doivent rester distinctes.

## Détail des conditions

4 288 propositions finales, 736 décisions par condition. Les deux premières colonnes chiffrées sont les prévisions avant initiative. Les trois suivantes sont celles de la dernière lecture. Le calcul coûte des transitions comptables. Le CPU en millisecondes somme les temps de traitement des messages des quatre lecteurs selon le compteur système. Le p95 en millisecondes porte sur les messages en cours d’épisode hors démarrage, transfert et surveillance externe. Résolution de l’horloge, ordre fixe et nombre de messages différents limitent leur comparaison.

| Condition | Exact avant | Faux avant | Exact | Faux | Ouvert | Réussite | Dont geste | Sondes | Actions | Transitions | Pic branches | XY gagne / perd | CPU ms | p95 ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| cold | 125 | 0 | 1158 | 20 | 3110 | 343 | 341 | 1148 | 1878 | 4452079 | 31 | 311 / 38 | 63 | 0.271 |
| x | 2884 | 763 | 2956 | 768 | 564 | 491 | 491 | 61 | 793 | 1638538 | 31 | 135 / 10 | 77 | 0.266 |
| y | 3009 | 922 | 3075 | 925 | 288 | 415 | 415 | 83 | 816 | 1817861 | 32 | 263 / 62 | 31 | 0.270 |
| inherited | 3588 | 368 | 3632 | 373 | 283 | 616 | 616 | 30 | 764 | 1916092 | 31 | 0 / 0 | 47 | 0.261 |
| otherOrder | 3576 | 368 | 3629 | 375 | 284 | 617 | 617 | 31 | 765 | 1975506 | 32 | 1 / 2 | 61 | 0.264 |
| after | 2682 | 327 | 2800 | 330 | 1158 | 533 | 523 | 258 | 944 | 2788718 | 32 | 102 / 19 | 61 | 0.273 |
| afterOther | 2861 | 355 | 2972 | 350 | 966 | 534 | 524 | 261 | 949 | 2854682 | 32 | 105 / 23 | 32 | 0.278 |
| returned | 125 | 0 | 1158 | 20 | 3110 | 343 | 341 | 1148 | 1878 | 4452079 | 31 | 311 / 38 | 126 | 0.278 |
| restored | 3588 | 368 | 3632 | 373 | 283 | 616 | 616 | 30 | 764 | 1916092 | 31 | 0 / 0 | 31 | 0.253 |
| deprived | 3588 | 368 | 3632 | 373 | 283 | 195 | 195 | 30 | 766 | 1916092 | 31 | 445 / 24 | 15 | 0.242 |
| mixed | 2793 | 996 | 2778 | 996 | 514 | 438 | 438 | 108 | 844 | 2110350 | 31 | 246 / 68 | 77 | 0.297 |
| parent | 3564 | 368 | 3564 | 368 | 356 | 610 | 610 | 0 | 736 | 1264188 | 6 | 6 / 0 | 16 | 0.133 |
| strict | 2839 | 296 | 2839 | 296 | 1153 | 475 | 475 | 0 | 736 | 1256492 | 7 | 148 / 7 | 16 | 0.131 |
| told | 3858 | 430 | 3858 | 430 | 0 | 612 | 612 | 0 | 736 | 1259404 | 6 | 6 / 2 | 16 | 0.130 |
| length | 2033 | 2255 | 2033 | 2255 | 0 | 243 | 243 | 0 | 736 | 1247948 | 6 | 391 / 18 | 15 | 0.131 |
| cache | 0 | 0 | 0 | 0 | 4288 | 195 | 195 | 0 | 736 | 1213164 | 6 | 445 / 24 | 31 | 0.128 |
| menu | 626 | 5 | 2017 | 44 | 2227 | 498 | 488 | 837 | 1560 | 4859733 | 31 | 181 / 63 | 77 | 0.329 |
| selected | 595 | 202 | 848 | 224 | 3216 | 246 | 245 | 987 | 1683 | 4409035 | 32 | 395 / 25 | 62 | 0.302 |
| blind | 125 | 0 | 125 | 0 | 4163 | 205 | 205 | 0 | 736 | 1281377 | 10 | 435 / 24 | 47 | 0.199 |
| studied | 3580 | 365 | 3607 | 369 | 312 | 615 | 615 | 52 | 787 | 1980335 | 32 | 8 / 7 | 16 | 0.264 |
| first | 3858 | 430 | 3858 | 430 | 0 | 612 | 612 | 0 | 736 | 1826686 | 16 | 6 / 2 | 47 | 0.240 |
| firstCold | 125 | 0 | 914 | 11 | 3363 | 303 | 303 | 1180 | 1916 | 3808779 | 31 | 347 / 34 | 111 | 0.212 |
| local | 2030 | 239 | 2456 | 255 | 1577 | 520 | 520 | 356 | 1087 | 2386615 | 32 | 103 / 7 | 16 | 0.275 |
| pooled | 0 | 0 | 0 | 0 | 4288 | 195 | 195 | 1248 | 1984 | 5131294 | 32 | 445 / 24 | 111 | 0.287 |
| fixed | 3564 | 368 | 3564 | 368 | 356 | 610 | 610 | 0 | 736 | 1780572 | 16 | 6 / 0 | 78 | 0.213 |
| whole | 54 | 10 | 1731 | 683 | 1874 | 205 | 194 | 1022 | 1524 | 4205534 | 31 | 440 / 29 | 47 | 0.278 |
| last | 125 | 0 | 1386 | 22 | 2880 | 213 | 205 | 1467 | 1878 | 5377329 | 31 | 424 / 21 | 94 | 0.254 |

Les deux ordres produisent 616 et 617, avec une différence de trois issues. XY gagne respectivement 152, 158, 152 et 154 des 184 décisions de chaque cohorte. La mémoire inversée par permutation de l’indice de contexte atteint 438. Le cours de conjonctions exactes réussit les situations connues mais reste sensible aux inversions. Le parent seul (`parent`) reproduit le nombre de réussites de la mémoire complète sans adaptation (`fixed`). Sans droit de choisir (`deprived`), les classements sont conservés. Le repli donne les mêmes gestes que la première proposition sur ces panneaux sans répétition exacte. `whole` exige aussi le retour du mouvement accessoire. Les [définitions complètes](../../scripts/unified/relational/pulse-transfer.mjs) et les lectures initiales permettent de dissocier les mécanismes.

## Preuves, limites et suite

11 tests réussis. Contrôle hors décision de 4 096 historiques de trois observations, 17 440 verdicts intermédiaires et 5 248 prévisions conditionnelles, dont 1 704 réponses impossibles. Les 864 épisodes d’acquisition et 19 872 lectures d’évaluation ont été intégralement reproduits après redémarrage. Les 10 337 mesures et les 19 131 gestes de réponse de l’évaluation se vérifient sur 504 panneaux distincts, cours compris. Aucune intervention ne copie une réponse candidate. Vérification du compteur de réception U859b sur ses propres archives. Le SHA des résultats rejoués est `6de278eec06499f84430321b2a9c2d190a78f566e970b9d9574b9b218f00b8af`.

Écart Git de 7fcc74407 à f88609551, hors analyse ultérieure. 521 lignes de mécanismes communs, 77 de description des propriétés et d’interventions, 687 de laboratoire et d’instrumentation, 234 de tests et 45 de protocole et registre. Aucun chronométrage de l’effort humain disponible. Aucun chargement de ces modules dans le pilote natif. Le jury et les droits restent inchangés.

```powershell
node --test tests/unified/discernment.test.mjs
node scripts/unified/relational/pulse-study.mjs --replay
node scripts/unified/relational/pulse-results.mjs
node --max-old-space-size=6212 scripts/unified/transmission/receipt-results.mjs
```

Les fichiers `U877b-course-0..3`, `U877b-declarations` et `U877b-trials-0..3` figurent dans [les preuves](evidence/). La [relecture des effets](../../scripts/unified/relational/pulse-results.mjs) contrôle spécifiquement le décompte des deux composantes, les appariements et les jumeaux. L’épreuve suivante doit distinguer le rappel d’une règle encore valide, la mise en concurrence de deux interprétations et la décision de les départager. Son implication pour la continuité des preuves LS19 et la réouverture LS20 reste à établir, tout comme une acquisition réflexive indépendante.
