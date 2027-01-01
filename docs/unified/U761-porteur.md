# U761 · Qui doit tenir une condition, et jusqu'à quand ?

Le modèle isolé **K termine DIM6 en 294 gestes**, avec huit crédits, sur les ouvertures déjà travaillées. Le même exécutable passe de 6 à 7 jeux sur 40, de 38 à 46 niveaux sur 270. Ses 39 autres trajectoires sont identiques. C'est une **reconstruction en développement** d'une compétence déjà présente sous une autre forme. Le pilote intact H termine ce jeu en 279 gestes et le lecteur AC11a en 286. Aucune réussite indépendante, aucun changement du défaut.

[Mandat F6](GSA-filiation-specialisation-apprentissage-continu.md) · [P3–P7](GSA-unification-modelisation-raisonnement-decision.md) · [Précédent passif](U734-conversion.md) · [Preuves et mesures par bras](evidence/U761b-native.json.gz) · [Vérification](../../scripts/unified/mobile-verdict.mjs)

## Ce qui est fourni, ce qui est construit

Le graphe isolé du gel `ed786bd9bebca74aabef0b4f46c0eb323abf594a` garde des capteurs spécialisés déjà travaillés, la lecture des signes de la légende, le relevé de positions et l'opérateur physique à un pas. La découpe des [imports](../../scripts/unified/detached-model.mjs) ne rend accessibles de `pledges` que les lignes 109 à 176. Ni tâche historique, ni destination élue par un proposant, ni suite préférée. Unités du capteur, critères d'appariement, trois classes de finalités, règle de vérification et algorithmes de recherche sont programmés. Le modèle n'invente pas ces primitives.

1. [À l'ouverture](../../src/gsa/knowledge/common/mobile.mjs) les éléments associés appellent trois intentions possibles dans le même agenda que les trajets et les placements. Il manque la coïncidence de marques avec des acteurs, avec des charges, ou avec les deux. La relation porte aussi les conditions de franchissement et les détenteurs possibles.
2. [Le calcul des moyens](../../src/gsa/knowledge/common/means.mjs) cherche les passages que le trajet ne peut éviter même si les autres franchissements sont facilités. Au premier départ, le lieu 23 demande un acteur de la couche 1. Le passage par 24 dépend de 49, qui accepte cet acteur ou une charge. L'acteur n'occupe pas les deux sites en même temps. Le modèle construit alors une affectation distincte, acteur sur 23 et charge sur 49.
3. [Le constructeur](../../src/gsa/knowledge/common/occupation.mjs) calcule trois recherches, 1 620 développements et 6 471 transitions locales. Première commande sélection en (38, 39), puis 45 gestes calculés et revérifiés. Le coût commun du premier tour inclut 17 505 arêtes, capteurs et autres calculs compris. Les numéros de sites sont des indices locaux reconstruits. Les tours et niveaux ci-dessous ne sont connus que de l'examinateur.
4. Le projet peut avoir besoin d'un autre porteur après un remplacement. L'obligation s'attache au **service à rendre au moment de l'usage**. Le retour vérifie la présence et les positions attendues. Un mouvement refusé n'invalide pas à lui seul tous les trajets qui visaient la même destination.

Les 294 décisions de déplacement comprennent 11 constructions et 283 continuations revérifiées. Il existe trois intentions possibles mais **aucune de ces 294 décisions ne départage deux gestes différents** en fin de chaîne. Le constructeur transmet un projet complet à la fois. Le premier projet valide et le calcul direct reproduisent les 294 gestes. L'apport de cette étape se situe dans les relations et les projets formés en amont. L'avantage d'un arbitrage ou d'un catalogue de grande taille reste à démontrer.

## Trois changements de porteur, un seul usage ultérieur établi

Quatre prévisions portent sur trois événements distincts, car une nouvelle construction au tour 48 répète la prévision du tour 47 après désaccord d'une autre lecture. Les changements aux gestes 39 et 59 se situent après le dernier usage utile prévu sur le site. Au geste 136, avant toute action du cinquième niveau, un projet remplace un acteur par une charge au site 25. Au geste 140 le remplacement est mesuré. La même charge demeure jusqu'au passage observé de l'autre acteur vers 38 au geste 147. Le contrôle qui refuse un remplacement seulement lorsqu'il reste une utilisation reproduit les 135 gestes précédents, puis s'abstient au lieu de commencer le cinquième niveau. Il s'arrête à 4/8. Cela établit une dépendance de ce constructeur. L'absence de tout autre chemin physique n'est pas prouvée.

Sur 43 utilisations anticipées à un geste, 42 ont une arrivée observable compatible et la dernière ferme le niveau sans image de contrôle. Sur 286 retours de position hors crédit, 284 correspondent à la prévision principale, dont un état avec occultation. Les deux autres étaient couverts par l'hypothèse d'immobilité. Les huit crédits n'entrent pas dans ce calcul.

## Le refus porte sur le sol, la destination reste visée

| Bras | Lecture des besoins finaux | Réparation du projet | Niveaux | Gestes |
|---|---|---|---:|---:|
| neither | non | non | 7 | 259 |
| finalonly | oui | non | 7 | 259 |
| repaironly | non | oui | 7 | 259 |
| model | oui | oui | 8 | 294 |

Même préfixe exact de 259 gestes. Interaction **+1 niveau**. L'obligation finale contraint le choix des porteurs pendant la réparation. Un acteur visant 62 ne bouge pas. La lecture des voisins et des signes permet de revoir la surface sous la destination. Le moyen de l'autre couche doit tenir le site sans priver les charges de leurs obligations finales. Au geste 260 le calcul prépare 12 opérations, élimine 6 déplacements de l'ancien projet et en conserve 13. La nouvelle suite de 30 opérations comprend aussi les sélections. Coût de la réparation locale, 34 développements et 133 transitions. Le passage sur 62 avec un acteur de la couche 4 en appui est mesuré au geste 273.

Au geste 289, un refus sur 30 entraîne à nouveau une révision locale. Trois opérations de préparation, un déplacement conservé, cinq commandes au total à partir du geste 290, trois développements et neuf transitions. Le crédit 294 n'apporte aucune mesure du porteur final. Cette révision reste limitée au niveau. Elle n'écrit aucun savoir inter-jeux.

## Contrôles, coût et limites

| Politique | Niveaux sur DIM6 | Gestes DIM6 | Jeux A+B | Niveaux A+B |
|---|---:|---:|---:|---:|
| Sans extension ou capteur passif | 0 | 0 | 6 | 38 |
| Séparation des conditions (independent) | 0 | 10 | 6 | 38 |
| Sans retour à la recherche jointe (bare) | 2 | 66 | 6 | 40 |
| Reprise non guidée (plain) | 6 | 210 | 6 | 44 |
| Recherche jointe seule, brute puis guidée | 0 | 0 puis 14 | 6 | 38 |
| Sans supports illustrés | 6 | 196 | 6 | 44 |
| Sans recours au support pour l'acteur | 0 | 0 | 6 | 38 |
| Sans révision de surface | 7 | 259 | 6 | 45 |
| Refus du remplacement avant usage | 4 | 135 | 6 | 42 |
| K, direct ou permutation | 8 | 294 | 7 | 46 |
| Premier projet valide dans tous les domaines | 8 | 294 | 5 | 35 |

**720 parcours et 11 367 commandes** dans 18 conditions, même menu et mêmes plafonds. K fait 46, 20, 23, 46, 34, 42, 35 et 48 gestes sur DIM6. A arrive à 1 jeu et 8 crédits. B reste à 6 jeux et 38 crédits. Sur l'ensemble, 810 consultations, 777 commandes, 320 occasions à commandes distinctes hors DIM6 et 33 arrêts sans geste. Seules onze formes interviennent dans les preuves. Le maximum est de 25 branches ici, 29/32 sur les 40. Pas de coupure budgétaire globale dans K, dix projections tronquées en largeur. 25 788 développements et 1 727 547 arêtes facturées. Les coûts détaillés, désaccords et budgets se trouvent dans `report.data`, `report.rows` et les événements avant et après décision.

Sur les 39 départs sans projet de mobilité, 516 consultations. Les consultations de l'extension ajoutent 110 592 arêtes avant retour sans changer de geste. CPU du parcours mesuré à 11,44 s contre 10,95 s hors extension. Sur les 40 départs, durée interne K médiane 4,34 ms, p95 8,50 ms, maximum 128,51 ms. Somme 4,26 s contre 4,02 s en direct à choix identiques, 13,61 s CPU du parcours et 41,25 s CPU contrôles inclus pour K. Pic de processus partagé 789,4 Mio. Série concurrente, aucun avantage statistique de vitesse revendiqué.

SS07 reste sans lecture appariée. La suite doit tester la même fonction de disponibilité avec un porteur consommé ou renouvelé, en séparant l'échec de perception du manque d'un opérateur physique. [Le relais](../../scripts/unified/mobile-relay.mjs) est préenregistré avec et sans extension, sans transfert d'historique à la première abstention. Aucune candidature D.

## Reproduction

Node 24.22.1, copie propre du gel pour la première commande, puis copie avec le vérificateur. Le nom de dossier pour une nouvelle exécution doit être libre. Les contrôles sans argument relisent les preuves publiées.

```sh
node scripts/unified/mobile-trials.mjs ../u-lab/U761-native model,without,observe,independent,bare,plain,joint,global,noillustration,noholders,fixed,stationary,finalonly,repaironly,neither,direct,simple,permuted 4
node scripts/unified/mobile-verdict.mjs docs/unified/evidence/U761b-native.json.gz ../u-lab/U761-native
node scripts/unified/mobile-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-mobile-verdict.test.mjs tests/unified/common-mobility.test.mjs
```

182 tests communs au gel et 9 contrôles ciblés, incluant les altérations de preuve de maintien et de révision.
