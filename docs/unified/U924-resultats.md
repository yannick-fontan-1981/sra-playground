# U924b · Vérifier quand la marge le justifie

[Protocole et budgets](U924-protocole.md) · [40 départs](evidence/U924b-general.json.gz) · [Contrastes](evidence/U924b-cases.json.gz) · [270 niveaux](evidence/U924b-levels.json.gz) · [Croissance et audit inverse](evidence/U924b-growth.json.gz) · [Registre](distillation/registre.md)

Le programme figé à `854b6231f5ac48e9c0add97d41b10975164b6caf` reçoit une instruction explicite de 71 clauses. Les deux séries ont porté sur les mêmes 40 départs autorisés, dont onze pour les retraits. Les 383 parcours comportent 79 734 commandes au total, contrôles inclus. H est absent du choix. Il n’y a aucune mémoire entre parties. Le témoin intact, U447z, les droits, les exclusions et le site sont conservés.

## Bilan apparié sur les 40 départs de développement

| Condition | Jeux sur 40 | Niveaux sur 270 | Commandes |
|---|---:|---:|---:|
| K sans instruction | 15 | 119 | 4 087 |
| [Repère U920](U920-resultats.md) déjà conservé | 35 | 248 | 6 296 |
| [U922](U922-resultats.md) rejoué | 33 | 245 | 6 175 |
| U924 | 35 | 249 | 6 319 |
| Relance sans mémoire | 35 | 249 | 6 319 |
| Calcul sans influence | 14 | 111 | 3 496 |
| Liaisons coupées | 14 | 111 | 3 520 |

**Seul SS10 change par rapport au repère U920.** Les 39 autres suites sont identiques commande par commande. L’écart net est de 1 niveau et de 23 commandes, sans nouveau jeu entier. Les quatre crédits récupérés sur U922 concernent deux parcours déjà connus. Sur les 130 crédits de différence avec K sans instruction, 23 sont des premiers écarts positifs, 107 sont en aval. Les états de 16 autres niveaux restent inaccessibles après les cinq premières ruptures. Le calcul passif et les liaisons coupées coûtent eux-mêmes des ressources, avec huit crédits de moins que K sans instruction. Leur retrait ne constitue donc pas une estimation pure de la valeur de l’autorité.

U924 a consommé 667 175 développements, 21 758 571 arêtes, 579 recherches, 427 enquêtes, 589 sondes et 129 781 tests. Maximum 32 branches. Le rapport d’exécution donne 188 549 ms CPU mesurées, un pic lecteur de 342 524 Kio et un p95 de 17,30 ms pour 6 324 décisions et arrêts examinés. Le maximum est de 3 125 ms. U920 avait consommé 671 026 développements et 21 644 428 arêtes sur des parcours plus courts. Les séries concurrentes ne justifient aucune promesse de vitesse.

## Quelle opération a vraiment servi ?

Sur onze départs et 88 niveaux, les quatre bras modifient l’usage de la marge puis la conservation d’une évaluation antérieure. Chaque ligne garde l’instruction U922. Le diagnostic du premier besoin précède les crédits en aval.

| Départ | Aucun | Marge | Conservation | Les deux | Interaction en niveaux |
|---|---:|---:|---:|---:|---:|
| SS05 | 6 | 8 | 6 | 8 | 0 |
| SS18 | 6 | 8 | 8 | 8 | −2 |
| SS10 | 6 | 6 | 6 | 6 | 0 |
| Onze départs | 67 | 71 | 69 | 71 | −2 |
| Jeux terminés sur onze | 5 | 7 | 6 | 7 | −1 |
| Commandes | 3 731 | 3 875 | 3 830 | 3 875 | −99 |

**SS05.** Au premier changement de dépense, avant la commande 282, quatre moyens restent pour deux obligations. Au moment 324, il en reste deux pour une seule. Sans la marge, les 342 premières commandes sont conservées, puis les 145 arêtes restantes ne suffisent plus. Facturer l’examen supplémentaire sans autoriser son avis à peser sur le choix fait épuiser les arêtes au moment 324 après 323 commandes. Le différer permet les crédits 350 et 387. Le premier est l’effet direct observable, le suivant en dépend. La marge suppose qu’une seule unité est menacée. Elle peut devenir trompeuse si un geste consomme deux unités ou si elles ne sont pas interchangeables.

**SS18.** À la commande 307 il reste deux moyens pour une obligation. Différer suffit. En retirant cette faculté, le premier calcul donne encore un écart de valeur sur 206 des 787 comparaisons, l’autre sur zéro. Rendre le premier avis muet modifie le geste 311, puis le budget s’épuise. Les crédits 330 et 410 deviennent inaccessibles. Le deuxième examen dans le bras muet présente 177 préférences simultanées sans opposition au moment 312. Ces 177 sont constatées après divergence dans le bras privé. Le bras complet n’a jamais eu à combiner deux préférences simultanées. L’interaction négative traduit ici deux façons de réparer la même perte. Les onze trajectoires du bras avec marge seule reproduisent les onze du bras complet.

**SS10.** L’observation 266 conduit à réexaminer le rôle d’un élément apparemment menaçant. Au moment 268, les trois appuis distincts du trajet relâché épuisent les trois moyens. Il faut justifier l’emploi de chacun. Le premier geste différent du repère est 316. Après la contradiction de 342, le trajet est révisé et le crédit est reçu en 361. L’avis de réservation calculé puis retiré laisse cinq niveaux. Le programme complet en obtient six en 363 gestes. Le prix absolu seul et l’extension du domaine atteignent tous deux 71 niveaux au total, avec respectivement 3 879 et 3 875 commandes. Le calcul direct et l’appariement à plat reproduisent les onze trajectoires. L’architecture d’indexation n’a pas de supériorité démontrée ici.

## Distillation, croissance et lacunes

- **N1.** K reconstruit un stock, un besoin et une dépense sur la situation courante. Les clauses et la règle de décision sont fournies. La relance identique contrôle la reproductibilité.
- **N2.** La remontée porte sur la perte marginale d’un moyen. La descente vers SS18 fonctionne aussi, sur un autre diagnostic déjà ouvert. SS07 et SS09 suscitent également la vérification de la marge. Les deux enseignements ne changent aucun de leurs scores. Le lien avec les réservations de [Pico](U918-pico.md) relève d’une convergence de fonction, sans preuve d’héritage direct.
- **N3.** Sur SS05, le principe appliqué au coût des propres vérifications de K change la possibilité de poursuivre. Sur SS18, maintenir un raisonnement antérieur est un recours suffisant en privation. La sélection d’un recours quand deux valeurs s’opposent, l’apprentissage durable et le transfert indépendant restent ouverts.
- **A1–A3 et S.** Besoin matériel distinct, inférence sur la perte éventuelle puis arbitrage du travail à engager. G génère la trajectoire, M met les calculs en relation, R constate la rupture d’attente, E précise les conditions d’emploi. L’adaptation après un retour n’atteste aucune promesse de repli S7 financée avant l’essai. La prévision intellectuelle T0 est absente du gel natif. [L’expérience de prédiction](U923-prevision.md) est séparée.

Les 121 contrastes L1027–L1147 documentent bénéficiaires et absences d’effet. Outre les directions ascendante, descendante et réflexive, la direction horizontale rapproche les deux réparations de SS18 et la direction transversale relie ressources physiques et ressources d’enquête. Le relevé des preuves enregistre 19 formes, sans attribuer le score au volume du catalogue.

L’audit inverse garde une rupture de projet sur DICO au niveau 3, trois ruptures de capacité sur SS06 au niveau 2, SS08 au niveau 4 et SS09 au niveau 6, et une absence d’opérateur relié aux observations sur SS10 au niveau 7. Le statut décrit le dernier arrêt. Il faut encore distinguer opérateur absent, indices mal reliés et renoncement justifié. Aucun essai sur D ou les confirmations, aucune promotion au pilote courant.

## Reproduction avec Node 24

Après les deux séries du [protocole](U924-protocole.md), vérifier les archives et la restitution des crédits.

~~~sh
node scripts/unified/transmission/discretion-results.mjs
node scripts/unified/transmission/discretion-growth.mjs
node --test tests/unified/discretion.test.mjs tests/unified/discretion-growth.test.mjs
~~~
