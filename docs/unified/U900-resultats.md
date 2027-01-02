# U900b · Ce qu’apporte la valeur d’un progrès partiel

[Protocole](U900-protocole.md) · [SS18, N1 à N3](distillation/SS18.md) · [Parcours complets](evidence/U900b-general.json.gz) · [Niveaux](evidence/U900b-levels.json.gz) · [Retraits](evidence/U900b-cases.json.gz) · [Fécondité et audit inverse](evidence/U900b-growth.json.gz)

**Un niveau supplémentaire sur SS18.** Les 40 départs autorisés donnent 33 jeux entièrement réussis et 230 niveaux franchis. Les 229 crédits précédents sont conservés. Il y a 38 trajectoires identiques. SS08 s’arrête deux commandes plus tôt sans perte de crédit. Il n’y a aucune réussite nouvelle sur un jeu complet et aucune épreuve du jury.

## Départs appariés

| Condition | Jeux sur 40 | Niveaux sur 270 | Gestes | Unités sur les arêtes | Tests | CPU mesuré en s |
|---|---:|---:|---:|---:|---:|---:|
| Sans cours | 15 | 119 | 4 087 | 11 220 489 | 92 340 | 69,06 |
| Observation passive | 15 | 119 | 4 063 | 11 766 787 | 92 849 | 62,19 |
| Sans raccordement | 15 | 119 | 4 087 | 11 585 641 | 92 532 | 70,52 |
| [K instruit U898b](U898-resultats.md) | 33 | 229 | 5 506 | 18 789 310 | 126 731 | — |
| K instruit U900a | 33 | 230 | 5 564 | 19 030 330 | 126 899 | 81,54 |
| Processus neuf | 33 | 230 | 5 564 | 19 030 330 | 126 899 | 81,65 |

Sur les cinq jeux officiels déjà ouverts, K instruit atteint 33/33 en 864 gestes. Sur les 35 autres départs autorisés, il termine 28 jeux, 197/237 en 4 700 gestes. Face au contemporain sans cours, 119 crédits conservés, 20 premiers gains par départ, 91 franchissements en aval. La clause n’explique que le dernier gain. Les commandes de la version sans cours sont identiques à celles de la version sans cours de U898b sur chacun des 40 départs.

La campagne cumule 578 071 développements, 542 recherches, 394 enquêtes et 535 sondes dans le bras instruit. Maximum de 32 branches. Pour 5 571 consultations, le 95e centile est de 10,56 ms pour la décision et 16,89 ms en incluant engagement et retour. La décision la plus longue a pris 907 ms. Les temps des lots concurrents ne constituent pas une comparaison de vitesse.

## Origine du changement

Le modèle estime déjà les distances vers des affectations distinctes. L’instruction autorise une estimation révisable de la valeur d’un sous-ensemble satisfait. L’état final, les transitions et la vérification de la trajectoire restent communs. H est professeur hors décision. Il utilise une estimation différente qui combine les deux directions de distance et valorise les occupations. Le développeur a proposé de restreindre cette préférence aux situations où une même intervention peut défaire plusieurs résultats. La clause, les modalités et l’estimation sont enseignées.

Au quatrième retour public de SS18, deux acteurs se déplacent ensemble. Leurs indices passent de 206 et 225 à 207 et 226 sur la grille inférée. Au geste 5, le modèle demande comment comparer l’effort restant. L’index propose une couverture par membres interchangeables, relie les participants à travers les deux lectures, compare les déplacements, détecte l’exposition commune puis compose une préférence réversible. La demande ne fournit aucun nom de méthode. L’affectation nominative est refusée, la perte provoquée par un tiers manque de preuve et un contact transitoire n’a pas la durée requise.

| Moment | Commande ou constat | États développés | Transitions simulées | Débit total sur les arêtes |
|---|---|---:|---:|---:|
| Geste 5, sans nouvelle clause | Aucun projet admissible avant épuisement | 44 861 | 269 697 | 274 788 |
| Geste 5, avec clause | Direction 4, projet de 55 gestes | 242 | 1 601 | 13 507 |
| Geste 17, avec clause | Direction 2, reprise sur 41 gestes | 434 | 2 985 | 19 965 |

Au geste 16, une lecture compatible avec la prédiction réduit cinq lois possibles à deux. K modifie le plan. Il atteint une première position au geste 21 puis une seconde au 33. Le niveau est crédité au 57. Le dernier geste donne un crédit sans mesure de position. Sur les deux niveaux atteints, les 63 autres commandes ont un retour compatible. Le premier niveau coûte 752 développements et 104 731 unités. Le second s’arrête après sept commandes et 31 224 développements en épuisant les 300 000 unités. L’échec porte sur la composition des continuations après des changements d’accès, sans conclusion d’impossibilité.

## Effets mesurés et limites

| Condition ou retrait | SS18 | SS08 | SS10 |
|---|---:|---:|---:|
| Aucun cours ou cours précédent | 0 | 3 | 3 |
| Nouvelle clause seule ou cours complet | 1 | 3 | 3 |
| Profils hérités seuls ou préférence retirée après calcul | 0 | 3 | 3 |
| Dernière transition seule | 0 | 3 | 3 |
| Une dimension pour l’échelle, ou effort unitaire | 0 | 3 | 3 |
| Tout déplacement comme indice suffisant | 1 | 1 | 3 |
| Préférence sans condition d’entrée | 1 | 1 | 2 |

La contribution arithmétique croisée de la nouvelle clause et des 49 précédentes est nulle sur chacun des trois départs. La nouvelle règle peut être utile isolément. Conserver uniquement le dernier mouvement laisse K poursuivre le premier plan jusqu’au geste 16, puis échouer. Calculer les prix et neutraliser leur contribution laisse 23 621 évaluations au geste 5, sans suite. L’estimation à une seule dimension échoue également. La force numérique est donc une dépendance à qualifier.

Le calcul local doté des mêmes distinctions retrouve les décisions pour un coût inférieur de 256 unités et quatre branches au maximum sur SS18. L’intérêt établi des profils réside dans l’exploitation de propriétés sous contrôle. Aucun avantage intrinsèque de leur index sur la même logique fournie directement. Les rôles nominatifs, la substitution par une perte subie par un tiers et les refus ont été testés séparément hors des ouvertures natives. Ces usages restent prospectifs.

Les trois départs ont contribué au développement. Les activations sur SS08 suivent des déplacements dans lesquels un occupant prend la place de l’autre. Les deux consultations sont alimentées par les mêmes trois observations aux gestes 117, 118 et 135. K consomme 19 082 évaluations pour la préférence à partir du geste 169. L’arrêt survient au 172 au lieu du 174. Sur SS18, 2 013 évaluations, cinq services composés deux fois et un crédit supplémentaire. Sur SS10, aucun besoin admis et une perte évitée par rapport à la version trop large. Laisser l’ancienne trajectoire intacte ne constitue pas un gain sur le témoin.

## Capital et suite

La matrice orientée s’enrichit des contrôles L86 à L98. Le registre courant compte 50 clauses, 22 compositions de la série historique et 18 formes de l’atlas sur 900 effectivement rencontrées. Le relevé des huit nouveaux profils est séparé. Ils ne constituent pas huit compétences natives démontrées. Sur les 270 niveaux, 116 montrent une utilisation directe dans une proposition, deux une influence sur la recherche, un seul présente un besoin non réalisé et 151 ne montrent aucun de ces indices, dont les niveaux non atteints. Les activations et les gains sont comptés séparément. Les 26 tableaux historiques conservent leur empreinte lors du recalcul des 270 lignes de chacun.

Il reste sept premières ruptures et 33 niveaux non atteints. Cinq ruptures épuisent le calcul, une ne débouche sur aucun projet admissible et une sur aucune différence accessible. Examiner si une proximité temporaire explique le déplacement commun avant d’étendre la préférence. Examiner aussi les conditions dont l’état doit changer en cours de trajet et leur libération après passage. La persistance après relance de la méthode elle-même n’est pas mesurée. L’égalité des deux passages natifs établit la reproduction à froid.

## Vérification

Gel de production `617b05f238aed7ba64a4e8dbe9c23deb2de3eb89`. Les 200 parcours appariés et 57 contrôles, soit 30 962 commandes, ont le même graphe et le même manifeste restreint. Les retours et les prévisions sont conservés avec leurs empreintes. Les [commandes de production](U900-protocole.md) sont distinctes de la relecture des résultats.

```sh
node scripts/unified/transmission/attainment-teaching.mjs
node scripts/unified/transmission/attainment-results.mjs
node scripts/unified/transmission/attainment-growth.mjs
node scripts/unified/transmission/ranking-history.mjs
node --test --test-concurrency=1 tests/unified/serial-exchange.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/invent-observations.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/scope-experiments.test.mjs tests/unified/sustained-operation.test.mjs tests/unified/addressed-comparison.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/carried-discrepancy.test.mjs tests/unified/collective-extent.test.mjs tests/unified/common-capability-recall.test.mjs tests/unified/conditional-supply.test.mjs tests/unified/contextual-influence.test.mjs tests/unified/cross-contributions.test.mjs tests/unified/label-induction.test.mjs tests/unified/order-withdrawals.test.mjs tests/unified/partial-observations.test.mjs tests/unified/periodic-encounter.test.mjs tests/unified/separable-effects.test.mjs tests/unified/sequence-coordination.test.mjs tests/unified/service-domains.test.mjs tests/unified/staged-assignments.test.mjs tests/unified/trial-bindings.test.mjs tests/unified/successive-effects.test.mjs tests/unified/attainment.test.mjs tests/unified/collection-growth.test.mjs tests/unified/successor-growth.test.mjs tests/unified/attainment-growth.test.mjs
```

H, U447z, le pilote par défaut, le site et les exclusions sont conservés. Aucune activation autonome hors du banc autorisé. Aucune mémoire de C n’entre en jeu.
