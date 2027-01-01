# U868b · Une nouvelle réussite de K sur les départs de développement

**K instruit termine 21 jeux sur 40 et obtient 153 crédits sur 270 en 4 664 gestes.** Par rapport à [U864b](U864-resultats.md), MIND apporte six niveaux et une fin. Les 39 autres trajectoires restent identiques et 32 conservent aussi exactement leurs preuves. La différence de 90 gestes vient des 92 commandes qui remplacent les deux essais de MIND. Le coût global augmente de 104 660 transitions. Aucun niveau perdu.

[Protocole](U868-protocole.md) · [Gel du programme](https://github.com/yannick-fontan-1981/sra-playground/commit/180408da2a3ce7c1ae11e0e8b87b6230f68d20bd) · [Fiche MIND](distillation/MIND.md) · [Fiche HOLE](distillation/HOLE.md) · [Registre de distillation](distillation/registre.md)

## Comparaison appariée

| Élève isolé | Jeux terminés | Niveaux | Gestes | Transitions | Pic de branches |
|---|---:|---:|---:|---:|---:|
| Même programme, cours vide | 15 | 119 | 4 087 | 11 220 483 | 31 |
| Cours, avis passif | 15 | 119 | 4 080 | 11 500 819 | 31 |
| Cours, liaison coupée | 15 | 119 | 4 087 | 11 360 639 | 31 |
| Cours actif | **21** | **153** | **4 664** | 13 361 259 | 32 |
| Redémarrage, cours actif | 21 | 153 | 4 664 | 13 361 259 | 32 |

Les cinq ouvertures officielles locales apportent quatre fins et 27/33, les 35 créations de développement 17 fins et 126/237. Le lecteur actif dépense 473 252 développements, 369 recherches, 286 enquêtes, 374 sondes et 113 749 vérifications au total. La consultation prend au 95e centile 9,00 ms et au maximum 1 422 ms sur le premier passage, 9,82 et 1 991 ms lors du second. Pic résident du premier lecteur 350 384 Kio. Les exécutions se chevauchent sur la même machine. Ces coûts ne démontrent pas une accélération. L’avis passif change CATL à coût gestuel constant et LS20 de sept gestes. Retirer la liaison change CATL à nombre de commandes constant. Les résultats des deux retraits restent à parité de crédits avec l’élève sans cours.

Les [270 lignes](evidence/U868b-levels.json.gz) distinguent les 119 crédits conservés, six premiers crédits supplémentaires, 28 suivants rendus accessibles, 18 niveaux tentés et ouverts, un observé sans commande et 98 non atteints. Les 34 crédits au-delà du cours vide sont associés à CATL, CATR, HOLE, LOGI, LS20 et MIND. La participation de la voie d’enseignement à 36 crédits ne prouve pas 36 gains causaux. Elle a émis 590 gestes à partir de 679 besoins. Les 625 contrôles confirmés, 32 démentis et 32 non mesurés incluent également la lecture de contributions d’autrui.

## Ce qui a fait la différence

| Retrait ou variante sur MIND | Niveaux | Gestes | Premier écart au parcours actif |
|---|---:|---:|---|
| Cours précédent, ou une seule des deux propositions | 0 | 2 | 1 |
| Adresse fixe | 0 | 2 | 2 |
| Seulement les quantités | 0 | 8 | 5 |
| Seulement les positions | 3 | 50 | 14 |
| Dernier retour seul | 2 | 30 | 31 |
| Premier compatible sans étude des suites | 5 | 80 | 27 |
| Classement calculé puis ignoré, suite toujours possible | 6 | 92 | 27 |
| Sans composition anticipée | 5 | 80 | 41 |
| Suite retirée après calcul ou enquête séparée | 5 | 80 | 81 |
| Sonde groupée sans engagement préalable | 6 | 92 | 41 |
| Premier candidat de seconde mesure | 6 | 92 | 84 |
| Calcul direct, ordre renversé ou appariement à plat | 6 | 92 | Aucun |

**G** construit les propositions et simule leurs effets. À la commande 75 le modèle contient 52 possibilités, 13 propositions évaluées et 12 suites envisagées sous le plafond. Le dernier retour à 86 laisse une seule possibilité.

**M** joint une hypothèse de disponibilité et une hypothèse de portée locale. Sur les quatre ouvertures ciblées, leur interaction vaut +6 niveaux sur MIND et zéro ailleurs. La liaison conceptuelle vient du développeur. Le moteur instancie les rôles et choisit les expériences. Une implication seule ne suffit pas à reconstruire le chemin. Le calcul direct équipé des mêmes hypothèses et l’appariement à plat retrouvent les choix.

**R** exige que les prises et le nouvel écho correspondent aux attentes. Dès le premier geste, l’adresse d’une valeur doit être révisée. La réserve diminue aux trois premiers niveaux puis se maintient. Ni convention constante ni premier essai heureux ne suffisent à expliquer les six parcours.

**E et N3** réemploient le calcul de préparation de HOLE dans une autre spécialité. L’examinateur retrouve les retours individuels et les partitions prévues. La nouvelle lecture est effectivement utilisée. L’essai de regroupement et le premier couple possible réussissent aussi. L’enquête ne démontre donc pas la nécessité du classement sophistiqué. Les preuves de [U867](U867-resultats.md) sur la persistance restent limitées à la condition de lecture en C.

**H → K** conserve H comme professeur hors décision. Le changement est une distillation explicite sur une source exposée. Aucune victoire indépendante ni nouvelle qualification de la relève ne lui est attribuée. DICO reste à zéro crédit dans les conditions ciblées. L’étape suivante est d’auditer les différences de réception accessibles à l’élève, avant de postuler une lacune de classement. Le jury, les confirmations, H, U447z, le pilote par défaut et le site restent inchangés.

## Reproduction et pièces

Les [200 parcours appariés](evidence/U868b-general.json.gz) et [84 parcours ciblés](evidence/U868b-cases.json.gz) ont été contrôlés par rejeu natif, soit 25 272 commandes. [Sources et retraits de H](evidence/U868a-resources.json.gz) et [cours canonique](instruction/resources.json) restent séparés. Le vérificateur reconstruit les affectations hors décision. Les observations après le premier choix divergent entre certains bras. La comparaison de coûts à historique commun s’arrête au premier écart. Au retrait de la suite, elle tient jusqu’au geste 80 inclus. Le témoin reste alors sans moyen abordable à la commande 81.

```sh
node scripts/unified/transmission/resource-teaching.mjs
node --max-old-space-size=6212 scripts/unified/transmission/resource-results.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
node --test --test-concurrency=1 tests/unified/trial-bindings.test.mjs tests/unified/staged-assignments.test.mjs tests/unified/prepared-contrast.test.mjs
```
