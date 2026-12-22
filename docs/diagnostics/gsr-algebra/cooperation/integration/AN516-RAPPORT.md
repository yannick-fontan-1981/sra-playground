# AN505–516 · Quels effets peut-on commander et composer ?

**Décision.** Garder AN491 comme référence. L’ajout des essais AN514 fait passer de quatre à cinq premiers niveaux franchis sur 137 en ajoutant AS66. Les trois essais supplémentaires demandent un budget plus élevé. Utilisés seuls ils perdent COMB et GRAV. Le retrait des effets communs ne change aucune victoire face au même planificateur sans ce retrait.

[Protocole](AN505-PLAN.md) sur la base `fd7d316`. Jeux natifs, niveau 1, sans décisions SIC. Le développement compte 102 jeux et la réserve 35, tous initialement connus. Les tests de diagnostic ne changent pas le joueur habituel.

## AN505–507 · Comparer des interventions au même instant

Le [banc](AN505.json) recharge chaque branche séparément, vérifie son origine et rejoue un témoin pour chacun des 274 blocs. Un bloc contient toutes les commandes échantillonnées, un second les mêmes commandes après une préparation commune. Priorité à une commande sans changement observable, puis à la proposition initiale d’AN491. Les 1 756 branches et 274 répétitions coûtent 2 030 départs et 3 045 gestes. REGN est déjà franchi dans une branche de calibration.

La [mesure](../../../../../src/gsa/intervention-map.mjs) distingue trois cas pour une cellule initialement de valeur x.

* **Changement commun.** Toutes les commandes comparables donnent la même valeur y différente de x. Il ne permet pas de sélectionner une commande.
* **Différence contrôlable.** Au moins deux commandes donnent des valeurs distinctes. Cela établit un contraste local dans les conditions rejouées.
* **Effet exclusif.** Une seule intervention change x, les autres laissent x intact. Pour les clics le contraste est calculé entre positions cliquées.

La détection n’affirme pas l’existence d’un geste neutre. Les résultats terminaux sont comptés par le compteur officiel et exclus des comparaisons de cellules.

## AN508–510 · Ouvertures, fermetures et clics

[Mesures par jeu](AN510.json). Au départ, 112 jeux ont au moins une différence visuelle entre commandes et 27 ont des changements communs. Les deux phénomènes peuvent coexister. Sur 424 clics, 39 produisent un effet exclusif à une distance de Chebyshev d’au moins quatre pixels, dans 31 jeux. Dix produisent uniquement des effets distants selon cette mesure.

| Contraste visuel entre deux commandes | Paires testées | Après préparation silencieuse |
|---|---:|---:|
| Aucune différence aux deux instants | 992 | 888 |
| Différence stable | 1 517 | 1 464 |
| Ouverture | 26 | 22 |
| Fermeture | 19 | 0 |
| Différence modifiée | 175 | 0 |

Sur les 106 jeux avec préparation silencieuse, **les 22 ouvertures viennent toutes de SC25**. Les quatre autres ouvertures viennent de CD82 avec changement observable. Les 35 jeux réservés n’offrent aucune ouverture sur ces deux instants.

[Contre-épreuve AN511](AN511.json). Dans 98 jeux, on peut substituer une autre préparation qui donne exactement la même observation publique. Deux commandes témoins sont retestées par défaut, toutes dans le cas d’une ouverture. Les 258 paires rejouées ne montrent aucune différence liée au choix de la préparation. Dans SC25, les huit premières entrées laissent l’observation inchangée et les huit ouvrent les mêmes 22 contrastes au geste suivant. La profondeur du parcours suffit à prédire cette disponibilité sur ce fragment.

## AN511–513 · Construire des plans

Le [planificateur](../../../../../src/gsa/compose-effects.mjs) réutilise MotionTree et la recherche de chemins de GSA. Il fait de la proximité de deux rôles un sous-objectif hypothétique. Si une commande déplace le sujet de u et l’autre rôle de v, l’écart de leurs centres évolue de v − u. Une translation commune s’annule. La recherche écarte les sorties du cadre, conserve les positions des deux objets et privilégie les effets reproductibles. D’autres propositions utilisent une préparation, un clic distant ou une séquence de commandes aux effets différenciés.

Les [411 propositions](AN513.json) comportent 87 rapprochements spatiaux, 173 répétitions ou alternances, 51 interventions à distance, 2 activations et 98 explorations de secours. Le préfixe de préparation est inclus dans le budget. Les plans sont figés dans `2744a82`. Les sous-objectifs de proximité ne sont pas des buts certifiés du jeu.

## AN514–515 · Progression officielle et remplacement de chaque geste

[Résultats détaillés](AN516.json). Même calibration AN505, au plus trois départs et huit actions par départ pour chacune des trois nouvelles méthodes. Les séquences identiques sont mutualisées physiquement et facturées à chaque méthode. En tout, 868 départs distincts dans leurs jeux et 6 900 gestes après calibration. Le parcours de référence AN491 est repris séparément.

| Politique | Gestes logiques | Premiers niveaux franchis | Total |
|---|---:|---|---:|
| AN491, un essai | 1 074 | COMB, GRAV, ONDE, REGN | 4 |
| Contrastes, trois essais | 3 261 | AS66, ONDE, REGN | 3 |
| Même construction sur changements bruts | 3 261 | AS66, ONDE, REGN | 3 |
| Cycle, gestes doublés et exploration déterministe | 3 265 | GRAV, ONDE, REGN | 3 |

À quatre essais maximum en incluant le même parcours AN491, le total est 5 avec les contrastes, 5 avec les changements bruts et 4 avec l’exploration simple. Les contrastes changent les plans de 27 jeux. Le gain AS66 est en développement et se retrouve aussi sans filtrage. Sur la réserve, le planificateur par contrastes seul franchit uniquement REGN. Aucune première historique du projet n’est revendiquée.

[Remplacements à longueur constante](AN515.json). Le banc rejoue la première suite gagnante de chaque jeu puis remplace chaque geste séparément par chaque autre entrée échantillonnée. Les 21 alternatives sont légales et toutes échouent.

| Jeu | Identifiants des commandes | Remplacements en échec |
|---|---|---:|
| AS66 | 2 → 3 → 2 | 9/9 |
| ONDE | 3 → 3 | 10/10 |
| REGN | 3 → 4 | 2/2 |

Ces gestes sont nécessaires dans ces suites au sens des substitutions testées. Les trois passages proviennent de répétitions ou d’alternances. Aucune victoire n’est attribuée à la simulation spatiale.

## AN516 · Peut-on obtenir deux effets ensemble ?

Le [test complémentaire](AN516-joint.json) propose un objectif à partir des écritures exclusives de deux commandes A et B. Il privilégie les zones d’action peu superposées. La [construction](../../../../../src/gsa/joint-effects.mjs) réutilise le planificateur contingent et suppose provisoirement que chaque écriture persiste. Avant la première intervention du test, les deux ensembles de cellules et leurs valeurs cibles sont figés. On compare AB, BA, AA et BB au même horizon. Il s’agit de sous-objectifs issus des perceptions.

* 78 jeux offrent un couple. 76 autorisent le jugement intégral AB contre les deux répétitions. Deux changements de niveau interrompent la mesure de cellules dans une des branches requises.
* Dans **15/76**, AB réalise les deux ensembles de valeurs. Les remplacer séparément par AA ou BB fait perdre l’effet associé au geste retiré. Huit réussissent ce contrôle dans les deux ordres. Dans sept, BA est mesurable mais ne réalise pas les deux effets.
* La sélectivité stricte, où chaque répétition conserve en plus son propre effet, n’est vérifiée que dans GORI et R11L. Sur les 13 cas mesurables de réserve, HPDL et THER réalisent la composition, sans cette sélectivité stricte. Les 68 couples dont aucune première action ne coïncide avec la préparation AN505 donnent 14 compositions sur 67 mesurables. Cela ne garantit pas un parcours inédit dans toutes les campagnes.

[Diagnostic spatial](AN516-divergence.json). Huit trajets d’un seul déplacement sont exacts, déjà observés en calibration. Les 79 autres reproduisent le premier déplacement et divergent ensuite. À la première divergence, le déplacement relatif s’arrête 38 fois, le suivi se perd 26 fois, l’amplitude change 8 fois et la direction 7 fois. La première divergence arrive dès le deuxième déplacement dans 39 cas. Une fusion ou une occultation peut rendre la cible illisible. Ces pertes ne sont pas assimilées à une preuve d’erreur physique.

## Reprise

Sous Node 24 depuis ce dossier, sans option d’écriture, les commandes vérifient les reçus. Les trois parties AN514 couvrent ensemble les 137 jeux. Les rejouages retrouvent les résultats et les 380 tests du répertoire passent.

```text
node an505.mjs
node an510.mjs
node an511.mjs
node an513.mjs
node an514.mjs --part=0
node an514.mjs --part=1
node an514.mjs --part=2
node an515.mjs
node an516.mjs
node an516-joint.mjs
node an516-divergence.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après contrôle des AGENTS.md et de la tête distante. Lire AN516-RAPPORT.md. AN517–519, identifier l’obstacle, le contact ou la perte de liaison à la première divergence. AN520–522, inventer des préconditions de déplacement et des hypothèses de transformation concurrentes. AN523–525, prédire et tester chaque étape, mettre à jour le modèle et recalculer la suite au premier désaccord. AN526–528, comparer à la répétition, à AN491 et aux trajectoires figées sur les 137 jeux, à calibration et coût égaux. Inclure les clics à distance et viser de nouveaux passages officiels. Ne pas modifier le joueur livré, activer SIC, fusionner sur main ni déployer le site.
