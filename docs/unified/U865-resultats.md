# U865b · Quand vaut-il la peine de fabriquer un contraste ?

[Protocole antérieur au tirage](U865-protocole.md) · [HOLE](distillation/HOLE.md) · [Calcul partagé](../../src/gsa/knowledge/common/prepared-contrast.mjs) · [Résultats C](evidence/U865b-exchange.json.gz) · [Rejeux natifs](evidence/U865b-retention.json.gz)

## N2, une seconde fonction du principe

Sur HOLE, un réglage prépare une application dont les effets possibles diffèrent. Ici, une première source établit une référence qui rend la deuxième source informative. La tâche est de trouver un remplaçant conservant les propriétés dont dépend un effet. GSA ignore lesquelles. Le même programme de préparation assemble les deux opérations, sépare les retours attendus et détermine si la deuxième pourrait changer une décision. Dans le nouveau descendant, il estime la couverture après chaque retour en comptant les lois encore satisfaites par au moins un choix conditionnel.

Le développeur a fait le rapprochement et écrit les adaptateurs, la description en attributs, la grammaire des lois à une ou deux propriétés et le critère de couverture. Le lecteur détermine les lois compatibles, la première et la seconde source, les effets attendus, l’abstention et la substitution finale. Il n’accède ni aux classes réelles ni au diagnostic du spécialiste. La seule information nouvelle est le retour des interventions effectivement payées. Il sélectionne dans un espace fourni. **N2 V1 en C** pour la préparation, aucune induction durable de la grammaire ou découverte autonome de la filiation.

## Résultats après rejeu

La série couvre 24 bases, avec neuf circonstances liées par base. Toutes les lois admissibles sont énumérées à parts égales. Les 1 728 épisodes ne sont pas 1 728 bases indépendantes. Le gain net sur la mesure immédiate est positif sur les 24 bases, de 5 à 13 substitutions. Le coût doit être interprété avec ces différences de réussite.

| Condition | Acceptées /1 728 | Actions payées | Essais à deux opérations | Choix révisés |
|---|---:|---:|---:|---:|
| Sans essai supplémentaire | 1 110 | 1 728 | 0 | 0 |
| Calcul complet sans autorité | 1 110 | 1 728 | 0 | 0 |
| Mesure immédiate sans autorité | 1 110 | 1 728 | 0 | 0 |
| Mesure immédiate, utilisation du retour retirée | 1 110 | 1 982 | 0 | 0 |
| Mesure immédiate autorisée | 1 178 | 1 982 | 0 | 116 |
| Préparation, utilisation du retour retirée | 1 110 | 3 562 | 810 | 0 |
| Préparation autorisée | **1 379** | **3 562** | **810** | **424** |
| Premier essai ordinaire disponible | 1 262 | 4 558 | 1 031 | 272 |
| Priorité au nombre de réponses distinctes | 1 306 | 3 565 | 810 | 316 |
| Échéance ignorée | 1 163 | 4 138 | 1 194 | 808 |

Sur les deux contrôles sans autorité le lecteur paie toutes les prévisions jusqu’au choix. Les deux contrôles sans utilisation du retour font en plus les mêmes mesures pour les mêmes débits. L’interaction de la préparation et du droit d’utiliser les lectures vaut **1 379 − 1 178 − 1 110 + 1 110 = +201**. En appariant chaque situation à sa version immédiate, 205 gains et quatre pertes. Les 1 580 actions de plus incluent les attentes. Sous les restrictions du calcul en bloc, le comptage exhaustif indépendant retrouve le maximum de succès atteignable pour les 291 groupes d’entrées publiques identiques. Les pertes individuelles restent possibles.

| Circonstance, 192 épisodes chacune | Sans essai | Immédiat | Préparation | Effet |
|---|---:|---:|---:|---:|
| Sans référence initiale | 108 | 108 | 161 | +53 |
| Sens du changement important | 108 | 108 | 168 | +60 |
| Référence disponible | 108 | 154 | 184 | +30 |
| Deux mesures ordinaires déjà visibles | 162 | 184 | 189 | +5 |
| Temps trop court pour la paire | 108 | 108 | 108 | 0 |
| Attente possible | 108 | 108 | 161 | +53 |
| Lecture trop tardive | 108 | 108 | 108 | 0 |
| Mesures indiscernables | 108 | 108 | 108 | 0 |
| Remplaçant commun déjà disponible | 192 | 192 | 192 | 0 |

## Première différence et limites

Sur le deuxième épisode du tirage, le rôle demandé vaut (1,1,0). Les remplaçants sont (1,0,0), (0,1,0) et (1,1,1). La première activation seule renvoie toujours zéro. Le programme choisit (0,0,1), puis (0,0,0) et prévoit deux lectures possibles pour la seconde action. Le retour zéro conserve trois lois dont aucune n’exige la dernière propriété. Le troisième remplaçant convient à toutes. La règle qui cherche davantage de signaux différents sépare trois classes mais retient ici le premier remplaçant, qui échoue. Dans l’ensemble, compter seulement les signaux coûte 73 réussites à presque autant d’actions.

Sur les 810 paires, 514 donnent ensuite une réponse convenant à toutes les lois survivantes. Dans les cas 782, 832, 1 070 et 1 120 (indices à partir de zéro), les six lois survivantes donnent une couverture de trois pour le choix initial et de quatre pour le nouveau. La loi réelle appartient à la différence défavorable. Deux bases sont touchées, chacune avec et sans délai. Retirer la réserve de temps laisse 384 épisodes hors délai et perd 216 succès nets. L’illustration d’un danger n’est donc pas limitée aux conventions fictives de mesure.

### Seconde lecture exploratoire

Après ouverture du tirage, le [contre-calcul](../../scripts/unified/relational/exchange-losses.mjs) demande qu’une révision conserve chaque possibilité où l’ancien choix restait acceptable et en ajoute une. La vérification utilise les prévisions vivantes, jamais la vérité de construction. Les observations sont déjà closes. Sur 424 changements, 399 sont conservés, quatre pertes évitées, huit gains empêchés et 1 580 vérifications supplémentaires. Résultat potentiel sur ce même tirage, **1 375**, sans perte face au départ sans essai. La vérité doit appartenir aux lois envisagées pour bénéficier de cette protection. C’est un calcul a posteriori, pas un nouveau passage indépendant ni une activation native.

## Coûts, continuité et reprise

Le bras actif dépense 20 859 développements, 1 415 recherches et enquêtes, 3 795 260 transitions, 1 642 sondes et 201 560 vérifications. Maximum de 25 branches. La version immédiate consomme 1 391 976 transitions et 58 328 vérifications. Chronométrage interne des deux appels réunis, somme 124,02 ms, p95 0,132 ms, maximum 1,613 ms pour le bras actif. Lancement 67,55 ms et pic résident 72 433 664 octets. L’immédiat donne 77,70 ms et p95 0,073 ms. Les compteurs CPU sur les appels très courts renvoient parfois zéro. Ces relevés ne justifient pas de comparaison de vitesse CPU. La découverte d’une paire a un prix même si l’on renonce à l’exécuter.

Les 40 parcours natifs de développement, les scellements des décisions et les 4 574 commandes de K instruit reproduisent U864b à l’identique, **20 fins, 147 crédits**. La branche conserve les droits et budgets, AC en pause, pilote par défaut et U447z inchangés. Pas de transfert depuis C, de consultation du jury ou de gain indépendant.

Le [gel](https://github.com/yannick-fontan-1981/sra-playground/commit/2e5938d0fa65747de6fc8525c76544892621ef06) fixe le tirage. La réexécution complète retrouve l’empreinte `09f7e4f3f470e2c30c2a5c10473eb3e00f42451a7a5daa6eb786b512519c457f` des dix conditions hors chronométrage. L’exemple N3 suivant doit porter sur un choix intellectuel, mesurer la validité de chaque portée, vérifier l’apprentissage suivant et isoler les sources.

```sh
node scripts/unified/relational/exchange-trial.mjs --replay
node scripts/unified/relational/exchange-losses.mjs
node --max-old-space-size=5044 scripts/unified/transmission/transfer-contrast.mjs --check
node scripts/unified/transmission/inquiry-faculty.mjs --replay
node --test tests/unified/prepared-contrast.test.mjs
```
