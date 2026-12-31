# AC9b · Critères fixés avant les huit autres départs

Le [plan](AC9-plan.md) reste la référence. Cette révision fige le code, les témoins et les conclusions possibles après les deux premiers diagnostics. HID conserve le pilote, l’intégration et les évaluations indépendantes.

## Population et règle de jugement

La mise au point sur SS04 et SS05 a motivé les hypothèses de contour, de superposition et de franchissement. Ces deux diagnostics connus sont analysés séparément. Le lot de transfert est formé de DIM6, SS03, SS06, SS07, SS08, SS09, SS10 et SS18, dans cet ordre, depuis les ouvertures publiques. Ces huit autres admissions de développement servent à examiner la portée des choix. Elles ne constituent pas un échantillon indépendant. Aucune modification ne sera guidée par leurs résultats avant clôture du lot.

Le critère principal est le nombre de niveaux crédités en autonomie dans le moteur. On rapporte chaque jeu, le nombre de parties terminées, les premiers écarts, les gains **et** les pertes par rapport à chaque témoin. Une méthode perdante qui s’arrête avant l’autre n’a pas économisé le coût du succès. Chaque essai conserve le budget public de gestes et les limites de recherche indiquées dans le plan.

Un effet d’une connaissance est attribuable à un retrait si les ouvertures coïncident et que la répétition native montre une première divergence explicable après ce seul retrait. Les nombres de niveaux perdus ne s’additionnent pas. S’arrêter à un niveau peut masquer plusieurs niveaux suivants. Le même score avec un itinéraire différent indique un changement de décision. Le même itinéraire malgré un nouveau calcul indique une possibilité sans changement de geste.

## Six voies complètes et dix-sept retraits

- Le modèle [continu](../../../src/gsa/knowledge/atlas/learner.mjs) propose le premier sur toute occasion. En mode seul, ses propositions sont exécutées. Le modèle peut s’abstenir.
- Le [calcul local](../../../src/gsa/knowledge/atlas/direct.mjs) conserve les mêmes hypothèses, déductions recherchées, déclencheurs, hiérarchie perceptive, droit et budget. Il recalcule les réponses sans index ni opérateurs de l’atlas. Vérification automatique des valeurs, buts, prévisions, décisions et révisions. Une égalité invalide l’affirmation que la consultation soit nécessaire à cette politique.
- Une nouvelle instance après chaque crédit vérifie l’absence d’héritage involontaire. L’ensemble des décisions et des retours doit être identique.
- Le proposant habituel de U614c dans l’hôte U617a sert de témoin en conservant puis en effaçant sa mémoire entre niveaux.
- Dans le dernier bras, le proposant habituel garde la main, le modèle observe, propose puis apprend de la commande réellement jouée. Les décisions du proposant, ses prévisions, ses retours et les empreintes de la trajectoire doivent rester identiques à ceux du témoin usuel.

Le [registre des retraits](../../../scripts/knowledge/atlas/decisions.mjs) retire individuellement la mise à jour des lois, la réfutation des couplages, le contraste d’accès, le calcul des conditions sans récepteur, la priorité de mesure, les cavités, les superpositions, les masques, la recherche du centre, le raisonnement sur les matériaux, le parent conditionnel, le parent composé, la grille, la préparation d’un accès, les expériences dédiées, le sous-but d’enquête et les réinterprétations de la scène. L’observation des positions continue même dans le bras aux lois figées. Certains retraits se recouvrent. Les connaissances de base des capteurs et du simulateur restent communes.

## Contrôles de coût et reproduction

Chaque geste est revérifié par l’hôte. Les lots enregistrent les empreintes, les hypothèses au premier écart, les chemins ouverts, les appels, les révisions et les limites atteintes. Les identités sont confinées à l’examinateur. Le modèle ne reçoit ni la solution, ni une demande, ni un choix concurrent, ni le prochain retour avant de se prononcer.

Le compteur de branches porte sur l’ensemble de l’occasion, retour inclus. Le temps interne couvre la construction de la preuve et sa copie. Il distingue capteurs, appels aux connaissances, recherche physique et total. La cible est de 2 ms au 95ᵉ percentile pour le traitement hors acquisition et recherche physique séparée. Les totaux sont aussi publiés sans cette soustraction. Les temps de l’hôte incluent ses propres copies. Le contrôle d’ordre alterne modèle et direct puis direct et modèle. La mesure mémoire porte sur le processus JavaScript avec la trace retenue après ramasse-miettes et n’est pas une mesure de pic du moteur.

```powershell
node --test --test-concurrency=1 tests/knowledge/atlas/*.test.mjs
node scripts/knowledge/atlas/decisions.mjs diagnostics AC9b-diagnostics.json.gz
node scripts/knowledge/atlas/decisions.mjs transfer AC9b-transfer.json.gz
node --expose-gc scripts/knowledge/atlas/overhead.mjs AC9b-temps.json
```

La révision de référence de l’hôte est [c2f2e6ead](https://github.com/yannick-fontan-1981/sra-playground/tree/c2f2e6eadb548647da79754ceabc8930d12211c5). Exécuter depuis la racine de la branche AC avec les dépendances locales de rejeu HID disponibles. Les sorties doivent désigner des fichiers neufs.
