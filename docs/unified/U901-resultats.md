# U901b · Le même appui ne doit pas toujours rester en place

[Protocole et filiation](U901-protocole.md) · [SS18](distillation/SS18.md) · [Cohorte](evidence/U901b-general.json.gz) · [Retraits](evidence/U901b-cases.json.gz) · [270 niveaux](evidence/U901b-levels.json.gz) · [Matrice et frontières](evidence/U901b-growth.json.gz)

Sur les 40 départs autorisés, **33 jeux terminés, 231 niveaux et 5 637 commandes**. Un niveau de plus sur SS18, aucun jeu supplémentaire. Les 230 crédits de [U900](U900-resultats.md) sont conservés. Les 38 autres trajectoires sont identiques après exclusion de SS18 et SS08, ce dernier passant de 57 à 59 gestes au quatrième niveau sans le franchir. Toutes les observations relèvent du développement. Aucun gain indépendant sur le jury n’est mesuré.

## Ce que K a construit

Sur SS18, K termine le premier niveau en 57 gestes. Pour le suivant, le professeur H disposait d’un opérateur qui ordonnait explicitement ses étapes. Deux hypothèses sont enseignées à K. Penser aux périodes d’utilité d’une condition et remonter de l’effet voulu à une configuration antérieure. Le calcul géométrique, la mémoire sous occultation et la règle de priorité ont été écrits par le développeur. L’agent doit chercher les relations et construire le projet depuis les observations. Les nombres qui suivent sont les indices recalculés dans son repère. Le cours ne les contient pas.

Au geste 65, le modèle relie cinq déficits d’accès à deux appuis hors de portée à pied. Le passage 157 dépend d’un franchissement par 156. Ces deux passages nécessitent des valeurs opposées de la même condition. Il serait inutile d’exiger que les deux restent ouverts. Pour chacun des deux appuis, le modèle pose une demande d’estimation de l’accès restant. Il combine le solde à faire passer, l’inversion d’un effet, la possibilité de saisir et déplacer son moyen, l’accès à distance et l’estimation temporelle. L’accès à pied est écarté faute de connexion. Un contact transitoire ne garantit pas l’appui au repos.

Pour chacun des emplacements 207 et 208, sept couples géométriques sont engendrés. Seuls les deux moins coûteux restent candidats. Le calcul évalue 284 états en fonction des obligations restantes. L’ensemble de la décision utilise 22 branches, 14 811 développements et 175 763 unités sur les arêtes, y compris les essais précédant l’évaluation. Les 284 évaluations ne constituent pas autant de décisions modifiées.

| Geste global | Effet prévu et observé |
|---:|---|
| 65 | La charge passe de 151 à 208. Le projet se prolonge sur 49 gestes. |
| 68 | La charge revient en 151. Le premier participant passe de 233 à 232. |
| 82 | La charge déplacée depuis 150 atteint 207, avec un intermédiaire désormais en 147. |
| 89 | La charge revient en 150, l’acteur du passage passe de 156 à 157. |
| 90 | La charge retrouve 207. La fermeture déplace l’acteur de 157 à 158. |
| 91 | La surface dégagée confirme la polarité mémorisée. Le projet se poursuit. |
| 113 | Le niveau donne son crédit. Il n’y a pas de mesure terminale de position. |

Les 49 commandes correspondent au projet établi avant le geste 65. Les 48 retours intermédiaires confirment les états projetés et les 48 suites sont réévaluées avant usage. Au geste 90, le lecteur sans historique prédit que l’acteur restera en 157. La mémoire liée à la tâche traite la polarité apparente comme occultée. Le projet prédit 158. Dans le retrait, le plan lui-même prédit 157, les deux recherches restantes sont consommées à reconstruire et le geste 91 manque. Le premier choix différent est l’abstention au geste 91. La contradiction du lecteur immédiat reste archivée.

## Attribution

| Élève sur SS18 | Niveaux | Gestes | Premier changement de commande par rapport au complet |
|---|---:|---:|---:|
| Sans cours ou avec seulement les deux ajouts | 0 | 4 | 5 |
| Cours précédent, 50 clauses | 1 | 64 | 65 |
| Profils hérités seuls, effet retenu après requête ou précédence retirée | 1 | 64 | 65 |
| Placement à prix unitaire | 1 | 65 | 66 |
| Distance ordinaire ignorée | 1 | 100 | 69 |
| Un seul antécédent conservé par cible | 1 | 84 | 73 |
| Pas de mémoire du rôle ou retrait de la visibilité | 1 | 90 | 91 |
| Quatre clauses réunies, ou les 52 du cours | 2 | 135 | Identique |
| Calcul direct équipé ou profils inversés | 2 | 135 | Identique |

La réunion de la paire ajoutée et du cours antérieur donne 2 − 0 − 1 + 0 = **+1 niveau d’interaction**. Ce gain est conditionné par l’accès au deuxième niveau. La valorisation du premier niveau, la visibilité et les deux apports suffisent à retrouver ce parcours. Les retraits des mécanismes ne s’additionnent pas. La limite à une configuration modifie aussi le coût de recherche. Son effet ne prouve pas que le second candidat a été exécuté.

La déclaration de visibilité vient de [U857](U857-protocole.md), avec 21 et 22 observations de découverte sur LS20 et LS19 et respectivement 65 et 31 réexamens. Elle rend désormais disponible le calcul spécialisé d’une propriété temporairement masquée par une autre. Le retrait isole le service sur SS18, sans distinguer l’apport marginal des deux sources. Il s’agit d’une adaptation horizontale fournie. La sélection des éléments, les dates et le contrôle par réapparition sont locaux.

## Coûts et régressions de développement

| Condition | Jeux sur 40 | Niveaux sur 270 | Gestes | Arêtes débitées | Tests | CPU mesuré en s |
|---|---:|---:|---:|---:|---:|---:|
| Sans cours | 15 | 119 | 4 087 | 11 220 489 | 92 340 | 127,45 |
| Passive | 15 | 119 | 4 063 | 11 783 674 | 92 833 | 120,68 |
| Liaison retirée | 15 | 119 | 4 087 | 11 602 504 | 92 516 | 123,57 |
| U900b instruit | 33 | 230 | 5 564 | 19 030 330 | 126 899 | — |
| U901a instruit | 33 | 231 | 5 637 | 19 231 812 | 127 048 | 143,49 |
| Nouvel élève avec le même cours | 33 | 231 | 5 637 | 19 231 812 | 127 048 | 148,27 |

Sur les cinq jeux officiels ouverts, 33/33 en 864 commandes. Sur les 35 autres, 28 jeux et 198/237 en 4 773 commandes. Le modèle instruit effectue 584 215 développements, 549 recherches, 396 enquêtes et 541 sondes. Le maximum est de 32 branches. Pour 5 644 consultations, le 95e centile est de 14,33 ms pour décider et 26,36 ms en incluant engagement et retour. Le maximum de décision atteint 1,85 s. Les lots se chevauchent, donc ces durées ne classent pas les méthodes. Le calcul direct sur SS18 atteint les mêmes décisions en économisant 228 unités sur les arêtes avec 12 branches au maximum au lieu de 22. L’index permet d’inspecter les dépendances, sans amélioration de vitesse démontrée.

Sur SS05 et SS07, garder la mémoire active sans projet qui la demande provoque des pertes. Au premier geste manquant sur SS05, le 338e, le témoin trop large dispose de 123 unités sur les arêtes contre 12 298. Il perd deux niveaux. Sur SS07 au geste 563 il ne reste que 10 unités au lieu de 4 537. Un niveau est perdu. La version conditionnelle conserve les 16 crédits et les 954 gestes. Sur SS08, le déplacement conjoint n’est plus invoqué après séparation de deux voisins. Il y a deux gestes de plus avant l’arrêt, aucune amélioration du score. SS10 ne présente aucune consultation du nouveau calcul.

## Étendue de la preuve

- La matrice ajoute 18 comparaisons, L99 à L116, avec les bénéficiaires hors source et les effets nuls. Il y a 52 déclarations enseignées, 22 chaînes déjà recensées et 18 formes retrouvées parmi les 900. Les sept profils de service sont publiés et leurs relations sont interrogeables. Cinq contribuent à la composition, un est écarté pour condition d’accès et un pour durée incompatible. Seule la chaîne complète est éprouvée nativement. Le choix d’un accès direct concurrent est testé hors jeu. Le même calcul d’index est réutilisé pour U900 et U901.
- Sur les 270 lignes, 119 crédits conservés face à K sans cours, 20 premières additions, 92 franchissements en aval, sept premières ruptures et 32 niveaux non vus. 116 niveaux portent une contribution explicite par le canal d’action, deux autres une préférence de recherche. Les compteurs de ces canaux sont incomplets pour d’autres rôles intellectuels. Les 27 matrices antérieures ont été recalculées sans divergence.
- DICO s’arrête sans projet admissible. SKBN ne retrouve pas de différence accessible. SS06, SS08, SS09, SS10 et SS18 s’arrêtent sur le coût. Sur SS18 au troisième niveau, examiner ce qu’il faut garder ouvert, ce dont il faut empêcher l’activation et ce qu’on peut laisser se refermer après le passage. En N3, éprouver la durée de conservation d’une prémisse pendant une enquête. Aucune acquisition autonome durable en natif.

## Vérifier

Les 200 parcours appariés et les 145 contrôles ciblés représentent 23 511 et 41 236 commandes rejouées. Les observations proviennent de [la révision gelée](https://github.com/yannick-fontan-1981/sra-playground/commit/df8374982a36ccf1bb0faf7ee8affb887a9921f9). Pour régénérer les parcours, suivre le protocole à cette révision. Les commandes suivantes vérifient les pièces versionnées à la remise U901b. Node 24.

```sh
node scripts/unified/transmission/window-teaching.mjs
node scripts/unified/transmission/window-results.mjs
node scripts/unified/transmission/window-growth.mjs
node --test --test-concurrency=1 tests/unified/serial-exchange.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/invent-observations.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/scope-experiments.test.mjs tests/unified/sustained-operation.test.mjs tests/unified/addressed-comparison.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/carried-discrepancy.test.mjs tests/unified/collective-extent.test.mjs tests/unified/common-capability-recall.test.mjs tests/unified/conditional-supply.test.mjs tests/unified/contextual-influence.test.mjs tests/unified/cross-contributions.test.mjs tests/unified/label-induction.test.mjs tests/unified/order-withdrawals.test.mjs tests/unified/partial-observations.test.mjs tests/unified/periodic-encounter.test.mjs tests/unified/separable-effects.test.mjs tests/unified/sequence-coordination.test.mjs tests/unified/service-domains.test.mjs tests/unified/staged-assignments.test.mjs tests/unified/trial-bindings.test.mjs tests/unified/successive-effects.test.mjs tests/unified/attainment.test.mjs tests/unified/collection-growth.test.mjs tests/unified/successor-growth.test.mjs tests/unified/attainment-growth.test.mjs tests/unified/access-services.test.mjs tests/unified/window-growth.test.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
```

Le jury est fermé. Aucun transfert de mémoire depuis C ou d’une partie native à une autre. H, U447z, le défaut et le site restent inchangés.
