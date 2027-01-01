# U805b · Un premier choix qui laisse deux conventions accessibles

[Protocole déposé avant le tirage](U805-protocole.md) · [Gel 395e7e4d9](https://github.com/yannick-fontan-1981/sra-playground/tree/395e7e4d9abc97bde2d69917f5fae1bf3552a9d3) · [Manifestes et parcours](evidence/U805) · [Comparaisons et cas](evidence/U805b.json.gz) · [Vérificateur](../../scripts/unified/continuity-transfer-verdict.mjs)

**Sur 384 bases nouvelles, 159 sont réalisables sous les deux conventions. Le modèle en réussit 144, contre 139 pour l’accord immédiat et 89 sans apprentissage.** La confirmation exige quatre crédits réels pour chaque base. Face à l’accord immédiat, cinq gains et aucune perte sur ce critère. Le choix le plus proche qui anticipe aussi un refus arrive déjà à 143. L'avantage du droit de différer la priorité du parent se réduit donc à une base. Sous la troisième loi, extérieure au vocabulaire, le résultat tombe à 227 contre 231 sans apprentissage, avec 23 gains et 27 pertes.

## Ce qui change au quatrième geste

Dans la base `2/Q.2.0`, la présence simultanée de deux porteurs est attendue par le parent appris. La présentation 0 commence par les opérations locales 9, 0, 11. Les deux politiques ont le même arbre de possibilités. Leurs différences précèdent le moindre renseignement sur la loi.

- L'accord immédiat emploie l'opération 4. A et B se chevauchent avant le départ de A. Le premier usage, au geste 13, satisfait la loi de coexistence. Sous la loi qui l'interdit, la tentative échoue et le temps restant ne permet plus de rétablir la situation.
- Le choix conditionnel emploie l'opération 14. B succède à A sans chevauchement ni interruption. Le premier usage, au geste 12, suffit quand il faut garder un seul porteur. Si cet usage est refusé, **le projet prévoyait déjà** les six opérations 2, 1, 6, 15, 10, 13. Le modèle les exécute, rend B et C simultanément présents et obtient le crédit au geste 18. Aucun reset. Le choix accepte de contredire temporairement la restriction favorite pour en garder une réalisation possible.
- Les restrictions atteignables couvertes passent de deux à trois. Imposer que le premier geste appartienne à un plan compatible avec la restriction favorite fait perdre la double réussite. Le calcul direct doté des mêmes règles la retrouve. Les indices de commandes sont propres à l'exemple et restent hors mémoire.

Le critère principal est aussi amélioré face à `agree` sur `2/P.0.5`, `3/P.1.9`, `3/Q.1.10` et `3/Q.3.0`. Sur les cinq bases, les neuf crédits décisifs supplémentaires proviennent d’un écart de commande aux rangs 1 à 5. Sur les 2 304 exécutions, 69 trajets changent face à `agree`, dont 42 dès le premier geste. Les 69 écarts précèdent le premier retour de la loi. Quatre des cinq gains échappent aussi aux deux conditions fixes et à la recherche froide réactive.

## Résultats appariés dans l'ordre X Y Z

Les colonnes « usuelle », « autre » et « externe » demandent deux crédits par loi. « Quatre » exige les deux premières paires et « six » toutes les paires. Les colonnes de gains et pertes sont celles de `defer` face au bras de la ligne sur le critère quatre. Gestes, resets et épisodes atteignant une limite portent sur les 2 304 exécutions du bras.

| Bras | Quatre | Usuelle | Autre | Externe | Six | Gains | Pertes | Gestes | Resets | Limites |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Réalisables | 159 | 214 | 227 | 276 | 142 | — | — | — | — | — |
| M0 | 89 | 146 | 171 | 231 | 69 | 55 | 0 | 18 283 | 457 | 12 |
| M1 | 93 | 160 | 175 | 225 | 68 | 51 | 0 | 18 377 | 398 | 10 |
| M2 | 115 | 184 | 203 | 230 | 82 | 29 | 0 | 18 429 | 330 | 10 |
| reactive | 138 | 211 | 196 | 225 | 98 | 7 | 1 | 18 148 | 303 | 2 |
| original | 137 | 211 | 195 | 226 | 98 | 7 | 0 | 18 132 | 303 | 6 |
| agree | 139 | 212 | 207 | 222 | 97 | 5 | 0 | 18 366 | 280 | 6 |
| insured | 143 | 214 | 210 | 223 | 98 | 1 | 0 | 18 428 | 285 | 6 |
| shared | 143 | 214 | 210 | 223 | 98 | 1 | 0 | 18 442 | 280 | 6 |
| defer | 144 | 214 | 211 | 227 | 102 | 0 | 0 | 18 438 | 280 | 6 |
| neutral | 137 | 201 | 213 | 228 | 96 | 8 | 1 | 18 505 | 305 | 6 |
| cheapest | 106 | 163 | 176 | 229 | 81 | 38 | 0 | 18 249 | 438 | 8 |
| accelerate | 145 | 214 | 212 | 226 | 102 | 0 | 1 | 18 454 | 280 | 2 |
| direct | 144 | 214 | 211 | 227 | 102 | 0 | 0 | 18 438 | 280 | 6 |
| economyDirect | 145 | 214 | 212 | 226 | 102 | 0 | 1 | 18 454 | 280 | 2 |
| local | 93 | 154 | 175 | 227 | 69 | 51 | 0 | 18 529 | 411 | 12 |
| inverted | 136 | 196 | 212 | 227 | 96 | 11 | 3 | 18 720 | 298 | 6 |
| noMarks | 137 | 201 | 213 | 228 | 96 | 8 | 1 | 18 505 | 305 | 6 |
| noBinding | 0 | 0 | 0 | 0 | 0 | 144 | 0 | 0 | 0 | 0 |
| always | 104 | 168 | 185 | 225 | 75 | 40 | 0 | 18 675 | 378 | 12 |
| permanent | 92 | 152 | 167 | 213 | 64 | 52 | 0 | 18 962 | 445 | 12 |
| blind | 88 | 145 | 170 | 231 | 68 | 56 | 0 | 18 281 | 455 | 6 |
| restored | 115 | 184 | 203 | 230 | 82 | 29 | 0 | 18 429 | 330 | 10 |

L'interaction calculée par `shared − insured − agree + original` vaut −2 sur le critère principal et +1 sur le critère six. Les bénéfices de l'accord immédiat et de la prise en compte de la suite se recouvrent en partie. Il n’y a aucune preuve que l’index de filiation surpasse son calcul direct. En particulier `direct` et `defer` reproduisent tous les gestes, les observations et les prévisions des tentatives exécutées.

## Transfert et limites

| Groupe | Bases | Réalisables sous les deux lois | M0 | M2 | Original | Accord | Modèle |
|---|---:|---:|---:|---:|---:|---:|---:|
| Convoi P | 192 | 88 | 48 | 65 | 78 | 80 | 82 |
| Assemblage Q | 192 | 71 | 41 | 50 | 59 | 59 | 62 |
| Signes déjà combinés | 288 | 121 | 69 | 90 | 100 | 102 | 106 |
| Signes jamais combinés | 96 | 38 | 20 | 25 | 37 | 37 | 38 |
| Dictionnaire 0 | 96 | 35 | 24 | 34 | 35 | 35 | 35 |
| Dictionnaire 1 | 96 | 36 | 18 | 29 | 31 | 32 | 32 |
| Dictionnaire 2 | 96 | 55 | 31 | 36 | 45 | 45 | 47 |
| Dictionnaire 3 | 96 | 33 | 16 | 16 | 26 | 27 | 30 |
| Première base par empreinte | 379 | 157 | 88 | 113 | 135 | 137 | 142 |

Les lignes sont des ventilations du même ensemble. Aucune empreinte de la cible parmi les 776 structures antérieures contrôlées ni les 280 structures de source. Aucune ouverture n'est récupérée par cache exact. Cinq empreintes apparaissent deux fois dans les nouvelles bases. Avec la première occurrence seulement, le gain de cinq subsiste. Les 38 réussites parmi les 38 cas possibles de la combinaison absente montrent une robustesse de décision dans l'épreuve. L’apprentissage ne permet pas d'identifier laquelle des deux extensions est juste.

Les contrastes regroupés donnent onze restrictions opérationnelles au total, trois, trois, trois et deux par dictionnaire. Parmi elles, deux conservent une interprétation rivale. Pour le dernier dictionnaire, 32 observations ne suffisent pas à produire une restriction. L’absence de contraste ne déclenche aucune invention arbitraire. Une fiche spécifique utilisée sans remontée vers le parent atteint 93. Sans les signes contextuels mais avec les lois apparentées, 137. En brouillant les gardes, 136. Le bénéfice dépend donc davantage de l'ensemble des conditions disponibles que de l'exactitude de leur classement dans ce tirage.

La première acquisition atteint 93 quand X vient d'abord et 112 quand Y vient d'abord. 726 trajets diffèrent. Après la deuxième acquisition, puis à la fin, tous les gestes et tous les reçus correspondent entre ordres. Supprimer les lots de Z reconstruit exactement M2. En ordre principal, M3 regagne 29 cas sur M2, sans perte sur les quatre crédits. Sur les six crédits, il en gagne 22 et en perd deux. Le bénéfice porte sur l'adaptation du parent aux nouveaux usages. Ces chiffres ne mesurent pas la rétention sur les sources, éprouvée dans [U800](U800-resultats.md).

Sur la loi concurrente seule, 41 gains et une perte par rapport à M0. La base `2/Q.2.10` laisse huit gestes. M0 remplace A sans chevauchement et gagne en sept. Le parent exige un temps partagé, une prévision démentie au huitième geste, trop tard pour réviser. Sur les lois hors vocabulaire, la perte nette de quatre interdit d'étendre le verdict à une transformation inconnue de la règle. Tester une exception à la règle demande de conserver une marge de reprise quand une explication manque. Même un bon classement des hypothèses connues ne garantit pas cette marge.

## Dépenses et vérification

| Bras | Développements | Transitions | Recherches | CPU travailleur ms | Temps cumulé des appels ms | Médiane par vue ms | p95 ms | Max ms | Pic Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| M0 | 645 300 | 6 605 233 | 6 652 | 4 751 | 2 631 | 0,73 | 3,78 | 12,32 | 109 880 |
| Correction après coup | 389 627 | 6 448 184 | 5 950 | 3 422 | 1 500 | 0,48 | 1,57 | 6,92 | 88 012 |
| Accord immédiat | 609 825 | 6 056 759 | 5 732 | 5 358 | 2 962 | 0,89 | 3,91 | 14,04 | 110 356 |
| Modèle | 609 992 | 6 058 781 | 5 744 | 5 201 | 2 981 | 0,90 | 3,88 | 13,16 | 109 812 |
| Calcul direct | 609 992 | 6 058 781 | 5 744 | 5 046 | 2 728 | 0,76 | 3,78 | 14,40 | 114 064 |
| Économies | 429 734 | 5 330 794 | 4 106 | 4 501 | 2 636 | 0,81 | 3,25 | 11,35 | 106 144 |

Maximum de 22 branches pour le modèle. 1 938 exécutions atteignent une première tentative. 1 155 la réussissent, 154 gagnent plus tard. 335 suites prévues sont suivies exactement après refus. Dans quatre exécutions, le recalcul est limité et n'emprunte pas la suite prévue. Avec les économies de [U804](U804-economie.md), les quatre différences ont lieu après le refus. Sur `3/Q.0.6` le reset projeté peut être réutilisé et donne la réussite sous la règle concurrente. Sur `0/Q.1.0` la réutilisation suit le projet, qui échoue sous la loi externe. La recherche complète, pourtant limitée, proposait alors un autre reset qui réussissait. Les deux économies ne garantissent donc plus l’identité des décisions à budget fini. Les deux bras ont le même total de 1 309 crédits sur 2 304, sur des cas différents.

Les 384 acquisitions de l'ordre principal consomment 3 685 gestes dont 87 resets, 54 446 développements et 631 739 transitions. Révision cumulée des mémoires en 110 ms. Les deux ordres complets occupent 221,84 s cumulées hors calcul indépendant des bornes et contrôles ultérieurs. Le temps du travailleur inclut échanges et reçus, les appels au lecteur sont mesurés séparément. Les chronométrages d'un seul tirage sont indicatifs.

Au total, 248 processus, 768 acquisitions, 101 376 évaluations, **781 697 gestes rejoués**, 39 tests. Les résultats par base figurent dans `runs[].cases`. Chaque paire de bits consécutifs représente les deux présentations, dans l'ordre usuelle, concurrente, externe. `changes` donne les écarts décisifs avec leur premier geste. Les archives par dictionnaire contiennent propositions, commandes, retours vérifiables, coûts et état réappris.

```sh
node scripts/unified/continuity-transfer-trials.mjs docs/unified/evidence/U805
node scripts/unified/continuity-transfer-verdict.mjs
node --test tests/unified/common-transfer-verdict.test.mjs tests/unified/common-continuity-transfer.test.mjs tests/unified/common-continuity-economy.test.mjs tests/unified/common-conditional-recourse.test.mjs tests/unified/common-continuation-options.test.mjs tests/unified/common-reopen-condition.test.mjs tests/unified/common-continuity-process.test.mjs tests/unified/common-temporal-induction.test.mjs tests/unified/common-service-network.test.mjs tests/unified/common-service-interval.test.mjs tests/unified/common-continuity-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```

**Décision.** Confirmation en C sur deux nouvelles structures. Le vocabulaire temporel, la grammaire de signes et les opérations physiques sont fournis. Les gardes et les restrictions sont induites, les suites calculées en situation. V4 reste limité aux conventions éprouvées. Aucun de ces épisodes ni de ces souvenirs n'alimente un jeu natif. Aucun droit nouveau sur le jury, aucune promotion.
