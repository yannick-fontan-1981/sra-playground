# U814b · Déterminer quelle partie d’une correspondance rendre variable

[Protocole](U814-protocole.md) · [Gel exécutable](https://github.com/yannick-fontan-1981/sra-playground/tree/1eda523f274930783308c10005c3364314ec9058) · [Campagne native](evidence/U814b-native.json.gz) · [Relecture des signes](evidence/U814b-readings.json.gz) · [Fiche TR87](distillation/TR87.md) · [Registre](distillation/registre.md)

**K10 passe de 14 à 15 jeux entiers et de 103 à 109 niveaux sur les 40 départs de développement.** La différence porte uniquement sur TR87. Le spécialiste de H résolvait déjà ce jeu. Les 39 autres trajectoires restent identiques. Le calcul direct équipé des mêmes déductions et la permutation des accès au modèle donnent les mêmes décisions sur les 40 départs. Aucune supériorité de la représentation sur le calcul direct n’est établie.

## Ce qui change le choix

La compétence de H préexiste. L’expérience sépare la connaissance des opérations et la fourniture d’un projet. Le [chargement restreint](../../scripts/unified/detached-model.mjs) autorise les primitives de mesure, de segmentation et d’action. Il écarte les nominations du spécialiste et ses plans. La comparaison en chargement ordinaire et le rejeu sont imposés pour chaque départ. Le modèle reçoit le cadre perceptif, les transformations élémentaires, la recherche de chemins entre types, les hypothèses de fonctionnement et les règles de révision. Il lie les termes, construit les réalisations accessibles et apprend des liaisons locales pendant le parcours. La stratégie qui dirige cette recherche reste programmée.

| Comparaison sur TR87 | Première différence avec K10 | Résultat du témoin |
|---|---|---|
| H | 26 · A4 contre A3 dans K10 | 6 en 154 |
| H sans coïncidence | 128 après 127 gestes communs | 6 en 149 |
| K9i ou absence d’autorité | 1 · abstention | 0 |
| Pas d’apprentissage local | 7 · A1 contre A2 | 0 en 14 |
| Pas d’hypothèse d’inversion | 35 · A2 contre A1 | 2 en 79 |
| Une seule relation | 74 · abstention | 3 en 73 |
| Oubli à chaque crédit | 84 · A2 contre A1 | 4 en 109 |
| Exemples immuables | 99 · abstention | 4 en 98 |
| Première affectation admissible | 99 · A1 contre A3 | 6 en 160 |
| Reconstruction complète, avec ou sans contrôle préalable | 129 · épuisement | 5 en 128 |
| Cible mémorisée, accessibilité seule | Aucune | 6 en 149 |

La reprise sert au sixième niveau. La vérification plus forte consomme 2 172 développements supplémentaires par rapport au cache, à décisions égales. La contre-épreuve d’une cible devenue fausse est construite. Une différence sur une situation nouvelle reste à établir.

## Campagne intégrale

17 conditions, 680 départs et 61 391 commandes. La première collecte incomplète est exclue. La référence `prior` reproduit les événements du modèle de U813b. A, 5/10 et 45/80 en 2 437 gestes. B, 10/30 et 64/190 en 1 233 gestes. Aucun undo ou reset de K10. A et B peuvent partager des groupes. Aucune variante native ni observation du jury.

| Condition | TR87 | Gestes TR87 | Jeux | Niveaux | Gestes A+B | Parcours identiques à K10 | Développements | Transitions | CPU pilote (s) | p95 (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 6 | 149 | 15 | 109 | 3670 | 40 | 416667 | 10033413 | 58,30 | 12,473 |
| prior | 0 | 0 | 14 | 103 | 3521 | 39 | 389538 | 9293620 | 54,78 | 11,957 |
| watch | 0 | 0 | 14 | 103 | 3521 | 39 | 389577 | 9293800 | 55,15 | 12,6 |
| literal | 0 | 0 | 14 | 103 | 3521 | 39 | 389545 | 9293647 | 59,04 | 13,003 |
| onehop | 3 | 73 | 14 | 106 | 3594 | 39 | 391956 | 9645401 | 58,92 | 12,982 |
| rigid | 4 | 98 | 14 | 107 | 3619 | 39 | 393523 | 9766678 | 59,28 | 12,925 |
| nodiscovery | 0 | 0 | 14 | 103 | 3521 | 39 | 389577 | 9293771 | 55,64 | 12,67 |
| nolearning | 0 | 14 | 14 | 103 | 3535 | 39 | 390023 | 9356364 | 59,53 | 14,292 |
| noinverse | 2 | 79 | 14 | 105 | 3600 | 39 | 392130 | 9664003 | 57,84 | 12,59 |
| forget | 4 | 109 | 14 | 107 | 3630 | 39 | 393767 | 9816115 | 57,75 | 12,435 |
| noconverse | 6 | 149 | 15 | 109 | 3670 | 40 | 415581 | 10032327 | 60,70 | 13,332 |
| firstbinding | 6 | 160 | 15 | 109 | 3681 | 39 | 417933 | 10085670 | 62,89 | 13,009 |
| rebuild | 5 | 128 | 14 | 108 | 3649 | 39 | 457330 | 9999798 | 59,17 | 12,066 |
| discardcheck | 5 | 128 | 14 | 108 | 3649 | 39 | 458214 | 10002390 | 60,14 | 12,604 |
| cacheonly | 6 | 149 | 15 | 109 | 3670 | 40 | 414495 | 10031241 | 58,64 | 12,102 |
| direct | 6 | 149 | 15 | 109 | 3670 | 40 | 416667 | 10033413 | 60,84 | 12,84 |
| permuted | 6 | 149 | 15 | 109 | 3670 | 40 | 416667 | 10033413 | 60,06 | 13,025 |

Les temps incluent les opérations du modèle, avec quatre travailleurs pour la campagne. Le p95 additionne par occasion proposition, prise en compte de la commande et retour. La médiane K10 est de 6,683 ms. Le maximum de 1 562,793 ms vient de la projection. Les p95 de perception et de projection sont respectivement 1,625 et 0,792 ms. Pic de processus observé de 1 002 448 Kio pour le travailleur, partagé entre essais. Les écarts temporels faibles ne constituent pas une preuve de vitesse. Largeur maximale 29 sur 32. Trois coupures de calcul recensées. Le journal indique cinq arrêts pour capacité et vingt sans opérateur ancré. Une coupure de recherche et un arrêt du modèle ne comptent pas la même chose.

Sur 20 ouvertures avec lecture, K10 agit 20 fois et gagne au moins un niveau sur 18. Les parcours achevés apportent 104 crédits, les trois autres avec progression en ajoutent cinq sur SS06, SS08 et SS09. Sur 3 695 occasions, 5 814 demandes, 4 983 projets, 390 situations avec plusieurs premiers gestes différents et 3 125 suites revalidées. 16 formes de l’atlas citées. Ces occurrences ne mesurent pas leur contribution causale.

Sur les 3 670 commandes, 109 crédits et 3 561 retours avec image. Les canaux donnent ensemble 3 555 confirmations, 27 démentis et 96 non-mesures. Un même geste peut donner plusieurs lectures et une confirmation peut viser un simple changement. Sur TR87, l’examinateur relit 1 534 commandes des treize conditions ayant agi. Le capteur des cadres est partagé, la rotation des matrices et la vérification de la dérivation sont séparées. Pour K10, 40 déplacements de sélection, 18 changements sans valeur certaine et 85 substitutions exactes observées. Six crédits prévus, six dérivations cohérentes avant crédit et aucune image terminale supposée.

## Reproduction

À partir du gel du protocole pour la collecte, puis de cette remise pour l’examen. Les commandes sans argument vérifient les archives conservées.

```sh
node scripts/unified/term-study.mjs ../u-lab/U814r-matrix model,prior,watch,literal,onehop,rigid,nodiscovery,nolearning,noinverse,forget,noconverse,firstbinding,rebuild,discardcheck,cacheonly,direct,permuted 4
node --max-old-space-size=8192 scripts/unified/term-verdict.mjs
node --max-old-space-size=8192 scripts/unified/term-readings.mjs
node scripts/unified/distillation-register.mjs
node --test --test-concurrency=2 tests/unified/common-symbol-observations.test.mjs tests/unified/common-symbol-survey.test.mjs tests/unified/common-expression.test.mjs tests/unified/common-secondary.test.mjs tests/unified/common-activation.test.mjs tests/unified/common-expression-verdict.test.mjs tests/unified/common-symbol-index.test.mjs tests/unified/common-term-relations.test.mjs tests/unified/common-term-readings.test.mjs
```

41 tests ciblés. Les fichiers de sortie sont créés une seule fois par `term-verdict.mjs <sortie> <dossier>` et `term-readings.mjs <sortie>` dans un espace sans ces sorties. Le prochain contrôle doit établir quand laisser agir le modèle en présence du spécialiste. U447z et les choix par défaut restent inchangés.