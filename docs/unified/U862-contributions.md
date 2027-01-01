# U862d · Quels enseignements changent réellement les choix ?

[Protocole](U862-retraits.md) · [Premier bilan et trois verdicts CATL](U862-resultats.md) · [Données et preuves](evidence/U862d-withdrawals.json.gz) · [Vérification](../../scripts/unified/transmission/withdrawal-results.mjs)

Retirer une seule des dix-sept propositions modifie la commande puis le résultat dans **seize cas sur dix-sept**. L’unité est la proposition retirée, sur six ouvertures de développement. Les propositions ne sont ni indépendantes ni nécessairement minimales. Quatre jeux se terminent ici avec le cours complet. HOLE et LS19 gardent exactement leur parcours dans toutes les conditions. La seule proposition dont la suppression laisse les six séries de gestes inchangées est la somme. Elle change des preuves et le calcul total, avec 271 transitions supplémentaires en son absence. Sa nécessité pour décider reste ouverte.

## Un enseignement commun à deux tâches

La possibilité d’inverser une intervention pour obtenir un changement désiré contribue à des situations de réalisation différente. En la retirant, CATR passe de 6 à 0, LOGI de 6 à 2. Le premier geste de CATR passe de (31,47) à (26,17). La chaîne qui liait les contributions à une modification possible ne trouve plus de moyen. Sur LOGI, le premier geste **reste** (25,50). L’élève complet utilise son effet pour éprouver une dépendance. Sans cette proposition, la prévision propre à la chaîne manque déjà sur ce même geste. Le deuxième clic passe ensuite de (49,50) à (3,50). Les contrôles sans réalignement et sans hypothèse d’interchangeabilité obtiennent aussi deux crédits sur LOGI. Dans le premier, la comparaison initiale manque. Dans le second, la liaison ne s’établit pas.

Le vocabulaire et la possibilité d’inversion sont fournis. Deux réalisations conditionnelles du même service sont démontrées ici. La découverte autonome de ce parent, sa rétention et le transfert sur une situation séparée restent ouverts. Le coût de l’intervention change aussi, par exemple 12 935 transitions au choix initial de LOGI contre 12 601 sans inversion. Ce retrait teste le paquet entier comprenant le calcul et la liaison.

## Deux usages distincts de l’ordre

| Privation | CATL | LS20 | Fins sur six | Niveaux | Gestes | Transitions |
|---|---:|---:|---:|---:|---:|---:|
| Aucune | 6 | 7 | 4 | 26 | 534 | 2 205 987 |
| Position et voisinage dans la série | 1 | 7 | 3 | 21 | 496 | 2 132 279 |
| Ordre de transformation de l’attribut | 6 | 3 | 3 | 22 | 273 | 1 562 945 |
| Les deux, intervention historique | 1 | 3 | 2 | 17 | 235 | 1 489 237 |

Le premier retrait change le neuvième geste de CATL. Le second empêche de financer une suite au moment de la décision 128 de LS20, après 127 gestes exécutés. Interaction des deux facultés sur les niveaux, 26 − 21 − 22 + 17 = 0. Les empreintes des choix et des preuves sont identiques aux témoins attendus sur les six départs, y compris les bras historiques restaurés. Les pertes appartiennent aux interventions. Le résultat actif A+B reste à 19 jeux et 141 niveaux.

## Tous les retraits sur le cours complet

Les nombres de gestes et de transitions dépendent aussi de la longueur du parcours accessible après retrait. Ils ne mesurent pas une vitesse à succès égal. La première divergence indique le rang du choix ou de l’abstention, à partir de 1.

| Proposition absente | Première divergence par jeu | Fins | Niveaux | Gestes | Transitions |
|---|---|---:|---:|---:|---:|
| action · replacement | LS20 au 76 | 3 | 21 | 221 | 1 358 152 |
| action · symmetry | LS20 au 42 | 3 | 20 | 210 | 1 304 645 |
| aggregation · direction | CATR au 4 | 3 | 21 | 506 | 1 679 547 |
| aggregation · sum | Aucune | 4 | 26 | 534 | 2 206 258 |
| collection · separate | LS20 au 219 | 3 | 24 | 378 | 1 874 786 |
| continuation · free-space | LS20 au 79 | 3 | 21 | 251 | 1 423 195 |
| correspondence · same-endpoints | CATR au 1 | 3 | 20 | 503 | 1 665 017 |
| coupling · realign | LOGI au 2 | 3 | 22 | 523 | 1 940 089 |
| dependence · exchangeable | LOGI au 2 | 3 | 22 | 523 | 2 000 718 |
| designation · correspond | CATL au 1 | 3 | 20 | 488 | 2 108 763 |
| distinction · derive | CATL au 1 | 3 | 20 | 488 | 2 108 763 |
| encounter · project | LS20 au 211 | 3 | 24 | 371 | 1 880 450 |
| equivalence · quotient | LS20 au 42 | 3 | 20 | 210 | 1 303 585 |
| expression · relative-axis | CATR au 1 | 3 | 20 | 503 | 1 665 017 |
| intervention · reverse | CATR au 1 et LOGI au 2 | 2 | 16 | 492 | 1 461 179 |
| recurrence · reenter | LS20 au 42 | 3 | 20 | 210 | 1 303 585 |
| visibility · accumulate | LS20 au 315 | 3 | 25 | 471 | 2 107 250 |

[Version 3587408f9](https://github.com/yannick-fontan-1981/sra-playground/commit/3587408f9c74733784fd82c9df216693dce35a57). Les 126 exécutions contiennent 8 420 commandes rejouées. Aucune condition ne dépasse 32 branches. Le champ `conditional` sépare la première différence dans la preuve, y compris ses paramètres, de la première commande modifiée. La synthèse conserve le détail des calculs et du temps dans chaque bras. Contrôle complet sous Node 24.

```sh
node --test tests/unified/order-withdrawals.test.mjs tests/unified/label-induction.test.mjs
node --max-old-space-size=4920 scripts/unified/transmission/withdrawal-results.mjs
```

La prochaine conversion native reprend l’ouverture HOLE, restée sans crédit depuis son inscription au protocole. La réflexion N3 sur l’équivalence continue séparément. Aucun changement du défaut, du professeur, des autorisations de traces ni de mémoire native.
