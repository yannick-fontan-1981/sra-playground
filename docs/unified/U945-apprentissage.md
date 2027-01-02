# U945b–c · Deux propriétés acquises et une exception conservée

[Protocole](U945-protocole.md) · [Programme figé](https://github.com/yannick-fontan-1981/sra-playground/commit/efbf0f592d20d13d3d3c1aedbdce331059c6e3ca) · [Premières acquisitions](evidence/U945b-instrument-learning.json.gz) · [Profils avant demande](evidence/U945c-instrument-profiles.json.gz) · [Vérificateur des traces](../../scripts/unified/relational/port-evidence.mjs)

**Ligne 06, en C isolé.** Après une première série, le lecteur déduit le sens de l'opération et la consommation de son entrée. La première règle de consommation se trompe sur toutes les offres du contexte opposé. La suivante ajoute une condition et tient dans les deux contextes. Le lecteur des profils est un autre processus qui reçoit la mémoire compacte. Les offres, leur vocabulaire, les demandes et les verdicts combinatoires sont absents de la formation.

## Ce qui est appris

Les cinq attributs sont numérotés de 0 à 4. La loi réelle du tirage n'est pas dans les fichiers du lecteur. Le développeur fournit le schéma à deux contacts, les témoins d'occupation et une préférence pour les sous-ensembles minimaux d'attributs. L'examen systématique des sous-ensembles retient ici les relations suivantes.

* L'attribut 2 désigne le sens de lecture. Lorsqu'il vaut zéro, le second contact est l'entrée, sinon c'est le premier.
* Après la formation dans le contexte 0, l'entrée est consommée si les attributs 0 et 1 diffèrent. Dans le contexte 1, la relation s'inverse.
* La mémoire apprise en deux phases choisit les attributs 0, 1 et 4 pour la consommation et conserve l'attribut 2 pour le sens. Le troisième attribut de cette première règle, 4, porte le contexte. L'autre ordre d'apprentissage retrouve la même table, octet pour octet.

La règle révisée est représentée par des tables sur les attributs retenus. La mémoire initiale est vide. La première version fait 115 octets et la version après deux phases 146 octets de données utiles. Les douze observations de chaque phase couvrent 48 sollicitations isolées. Le recalcul conditionnel sur le contexte antérieur utilise la seule hypothèse comprimée, sans les essais originaux. La première acquisition paie 16 branches et 708 unités de calcul sur le compte des transitions. La deuxième paie 26 branches et 1 528 unités. La consultation d'un ensemble de quatre offres dans un processus neuf coûte 68 unités avant toute recherche de paire.

## Pouvoir descriptif avant la décision

Les notations A et B dans l'archive désignent les deux contextes construits. Elles sont indépendantes des cohortes natives. Les 24 signatures d'origine ne figurent dans aucune des 8 signatures réservées à la mesure en C. Chacune de ces huit dernières apparaît de nombreuses fois dans les 128 présentations. Le décompte ci-dessous est celui des applications concrètes et ne mesure pas 512 connaissances.

| Mémoire chargée | Sens correct /512 | Profil complet dans le contexte 0 /256 | Dans le contexte 1 /256 |
|---|---:|---:|---:|
| Vide, abstention | 0 | 0 | 0 |
| Contexte 0 seul | 512 | 256 | 0 |
| Contexte 1 seul | 512 | 0 | 256 |
| 0 puis 1 | 512 | 256 | 256 |
| 1 puis 0 | 512 | 256 | 256 |
| Entrée toujours conservée | 512 | 168 | 168 |
| Consommation inversée | 512 | 0 | 0 |
| Sens inversé | 0 | 0 | 0 |

**Distinction des preuves.** Le calcul détermine les deux propriétés sur des instruments nouveaux dans la grammaire donnée. Les essais et le choix des attributs accessibles sont fournis. Le programme n'a pas choisi le plan de calibration. La consultation en processus neuf et la rétention sont vérifiées pour la formation de ces profils. L'effet de cette acquisition sur la décision et sur les succès des tâches collectives reste à établir. Pas de qualification native, aucune mémoire vers A+B.

~~~sh
node --test tests/unified/induce-ports.test.mjs
node scripts/unified/relational/port-learning.mjs efbf0f592d20d13d3d3c1aedbdce331059c6e3ca
node scripts/unified/relational/port-profiles.mjs d99840804445c8d84d9b0c431ef7f26984d3a3e40ee5d8fd911644764dc7643c
node scripts/unified/relational/port-evidence.mjs
~~~

Le calcul des profils est scellé à `ad0d0d31e9cdbf7fd781f3202a81aa4c43d78e328841cdb5d247243c82ecdfe8`. Les archives enregistrent les empreintes, hypothèses et coûts. Aucun calcul conjoint n'a été nécessaire pour ces états.
