# HID × GSA · Ce que les jeux peuvent reprendre de PicoKosmos

[Les trois exemples expliqués](transferts.md) · [Le protocole annoncé](protocole.md) · [Les quatorze dimensions](elargissement.md) · [Les épreuves réservées](epreuves.md) · [Résultats vérifiables](resultats.json)

**Une place à réserver.** Dans PicoKosmos, deux caisses peuvent n’avoir qu’une cible possible. Sur THER, les remplissages doivent se partager la capacité de chaque ligne et de chaque colonne. Sur ZIPP, deux pas d’un même parcours sans répétition ne peuvent pas utiliser la même arrivée. [Les trois certificats](equivalences.json) se réduisent ici à deux demandes qui n’ont plus qu’une offre commune. Leur structure locale suffit pour refuser la branche.

**Un progrès qu’on peut défaire.** Une place peut être occupée à nouveau avant que le nombre de buts satisfaits soit revenu à sa valeur précédente. Pour reprendre le plan, SRA Agent revérifie les rôles, les conditions de chaque étape, le coût et le premier instant de complétude. Sur HANO, le plan prévoit qu’un autre disque rétablira le compte après le retrait.

## Verdict

**Le transfert modifie la décision et une partie de la recherche. Il n’ajoute aucune victoire.** Sur les 138 jeux masqués, le [témoin U235hta](../evidence/U235hta-verdict.json) et [l’extension U235htb](../evidence/U235htb-verdict.json) terminent chacun **62 jeux et 455 des 931 niveaux**. L’empreinte des scores jeu par jeu est identique et celle des parcours diffère. Chaque passage demande 16 541 commandes, dont 27 annulations et 5 réinitialisations. Chaque édition retrouve deux victoires déjà connues, sans perte face à U209n et sans nouvelle admission. Les deux relevés partagent le même registre de départ et la même empreinte des 670 fichiers contrôlés. Le contrôle des noms de jeu dans ces fichiers ne relève aucune correspondance littérale.

Le coût processeur du banc passe de 2 147,051 s à 3 240,779 s (+50,9 %). Les durées cumulées passent de 1 653 472 à 2 651 504 ms. Un passage par condition, à des moments différents sur une machine partagée, ne suffit pas à attribuer cet écart au mécanisme. Ces résultats ne démontrent aucune accélération globale.

Les jeux de démonstration sont des admissions déjà résolues. Les comparaisons suivantes portent sur des départs au niveau 1 avec le même budget de 80 commandes par niveau, la même mémoire hors famille et la même ouverture pour chaque paire.

| Jeu | Gestes par niveau, inchangés | Calcul du témoin → transfert actif | Ce que le retrait isole |
| --- | --- | --- | --- |
| THER | 3, 3, 4, 4, 5, 6 | 106 → 88 nœuds de contrôle des valeurs | La réservation diminue ce compteur. La priorité change les deux premiers clics et permet de distinguer les explications dès le premier. |
| ZIPP | 8, 15, 15, 15, 24, 24 | 116 → 111 développements, dont 38 → 33 au niveau 5 | L’exclusion anticipée épargne cinq développements. Le pilote effectue treize vérifications de plus sur les six niveaux. |
| HANO | 6, 10, 14, 30 | 929 → 32 développements des propositions de distribution choisies | Retirer la reprise rétablit 929. Les 52 reprises impliquent 278 transitions simulées à contrôler. |

Ces compteurs mesurent des tâches différentes. On ne peut ni les additionner ni en déduire une accélération du même ordre. Le témoin et l’extension obtiennent chacun 16 niveaux en 186 commandes. Le retrait conjoint restitue tous les gestes et les empreintes de décision du témoin. Le classement supplémentaire des trajets est contre-productif sur cette comparaison, avec 117 développements sur ZIPP. Il reste hors de l’édition active.

Le [rejeu indépendant](../../../scripts/unified/transport-transfer.mjs) vérifie les [39 parcours](transfer.json.gz), soit 2 418 gestes. Il couvre sept conditions natives et les deux conditions principales dans les vues miroir, palette et combinée. Dans chaque vue, les clics changent sur THER et restent identiques entre les deux conditions sur ZIPP et HANO. Deux vues d’un même jeu peuvent avoir des parcours différents.

## Coût sur les trois admissions

Après le verdict masqué, les trois jeux déjà connus ont été chronométrés en vue native. Le [programme](../../../scripts/unified/transport-cost.mjs) effectue huit passages successifs, chacun dans un nouveau processus et avec un seul travailleur. Le témoin passe le premier dans les paires 1 et 4. L’extension passe la première dans les paires 2 et 3. Chaque passage comprend les 16 niveaux et les 186 gestes depuis le premier niveau. Les 24 parcours reproduisent les empreintes des épisodes de référence de leur édition, y compris les ouvertures, la mémoire, les budgets, les décisions et les retours.

Les temps sont exprimés en millisecondes. Les deux premières colonnes de chiffres donnent les médianes du temps processeur de chaque édition, toutes décisions et retours du pilote compris. Les écarts par paire sont calculés dans le sens extension moins témoin. Un écart négatif indique que l’extension a consommé moins de temps processeur. La dernière colonne donne les médianes du temps écoulé cumulé entre l’arrivée de chaque observation et l’émission de la commande, hors attente de l’environnement.

| Jeu | CPU témoin | CPU extension | Écarts CPU des quatre paires | Médiane des écarts | Décision, témoin → extension |
| --- | ---: | ---: | ---: | ---: | ---: |
| THER | 5 937,0 | 5 062,5 | +141,0 / +125,0 / -437,0 / -1 610,0 | -156,0 | 4 353,3 → 3 803,6 |
| ZIPP | 11 719,5 | 9 648,5 | +501,0 / -3 267,0 / -1 250,0 / -2 361,0 | -1 805,5 | 8 188,5 → 6 870,9 |
| HANO | 7 868,0 | 6 656,0 | -281,0 / -296,0 / -548,0 / -1 876,0 | -422,0 | 5 593,3 → 4 969,3 |
| Les trois jeux | 25 649,5 | 21 727,0 | +361,0 / -3 438,0 / -2 235,0 / -5 847,0 | -2 836,5 | 18 338,6 → 15 652,4 |

Sur HANO, le temps processeur du pilote et les durées de décision diminuent dans les quatre paires. Le même avantage apparaît dans trois paires sur ZIPP et dans deux sur THER. Sur les trois jeux réunis, la médiane des écarts indique une économie de 2 836,5 ms par passage. Les médianes sont calculées après sommation de chaque passage. La médiane des différences peut différer de la différence des médianes. Quatre paires en charge partagée ne permettent pas une extrapolation aux 138 jeux.

Les [relevés](cost-samples.json.gz) contiennent le temps processeur par partie et les durées des 1 488 décisions. Les [résultats](couts.json) sont en microsecondes. Pour vérifier leur calcul, lancer `node scripts/unified/transport-cost.mjs --check`. Pour une nouvelle mesure, lancer `node scripts/unified/transport-cost.mjs --run <dossier-neuf> <copie-propre-de-HT07>`. Les durées varient avec la machine et la charge. Le script vérifie les gestes et les calculs avant de retenir les temps.

## D’où vient le savoir

Les [20 niveaux du professeur](teacher.json.gz) sont rejoués dans l’ordre par le solveur TypeScript FA2, une voie expérimentale, sans appel à Go. Le plafond est de 600 commandes par niveau. Le niveau 17 en consomme 494. [Le journal HID](decisions.json.gz) rattache à chacun des 7 746 gestes une question, des prédictions, trois essais concurrents, leurs observations et une révision. Sur la copie, 15 082 essais exigent une annulation vérifiée et 8 156 laissent l’état inchangé. Ces gestes d’instruction sont comptés à part.

Sur 1 926 poussées, 473 abaissent provisoirement le nombre de cibles occupées. Dans 379 cas, le retour du compte et la réoccupation de la place n’ont pas la même date. Parmi les autres commandes, 1 608 pénuries sont revérifiées avec une exploration indépendante des accès d’une seule charge. Deux sont collectives au sens strict, avec au moins une option pour chaque charge concernée.

**Portée de la traduction.** Les douze [questions de geste](questions.json) et vingt hypothèses relatives aux programmes ont chacune une traduction en relation finie et méthode d’enquête. Les [contrats](contrats.json) déclarent les interventions, les coûts, les limites et les explications concurrentes. Le [registre de filiation](widening.json.gz) conserve les liens vers les gestes ou les programmes. Sur 448 questions d’élargissement, 394 présentent une variation applicable au modèle et les principes distinguent 311 contrastes. Ces chiffres ne mesurent pas des capacités autonomes. **Deux des douze familles de gestes** ont une application nouvelle isolée ici par retrait dans le pilote, la réservation et le retrait suivi d’une reprise. Les vingt hypothèses d’algorithme restent évaluées séparément. La revue et les transpositions ont été conçues par Codex après exposition aux cas de référence.

## Position dans le chantier commun

Le travail part de [U559b](https://github.com/yannick-fontan-1981/sra-playground/commit/aeb94d25333c4e96ceb3046e588be882a14afbe7) sur `feat/gsa-world-models`. [HT07](https://github.com/yannick-fontan-1981/sra-playground/commit/4c58ab4f956d02a8a93cdcd616ce78f1def8b327) fige le pilote et les comparaisons. Après cette révision les ajouts concernent les examens, les essais et les preuves. Le travail est resté isolé sur `codex/hid-transport` jusqu'à HT15. La [fusion U586](https://github.com/yannick-fontan-1981/sra-playground/commit/f856458754670cec1c94281458dddabc7337cd09) l'intègre à `feat/gsa-world-models`. Le [contrôle des quatre configurations](../README.md#transport-u586) distingue les mémoires et conserve U447z par défaut. Le site reste inchangé.

- Dans [le pilote](../../../src/gsa/factors/agent.mjs), l’édition `counted-factoredcontinuityproof` active les interventions. Le témoin utilise `counted-factoredsharedparticipants`. Le [registre des éditions](../../../src/gsa/factors/editions.mjs) permet de retirer les mécanismes séparément. Le banc conserve les identités des jeux hors de la décision.
- Les deux fonctions communes [d’affectation](../../../src/gsa/exclusive-resources.ts) et [de vérification des suites](../../../src/gsa/verified-continuation.ts) sont utilisées par le solveur et le pilote. [Les comptes croisés](../../../src/gsa/incidence-capacity.ts) les spécialisent sans introduire de nom de jeu. Les traductions symboliques utilisent le vocabulaire et les procédures U235 existants en dehors des 207 couples historiques.
- L’accès aux conclusions est limité aux observations des admissions et aux verdicts d’ensemble. Le premier lancement du témoin masqué s’est arrêté pendant l’exécution sans produire de verdict. Deux dépendances du moteur manquaient dans la copie partielle. Les fichiers ont été rétablis depuis HT07, sans modifier les sources. Le diagnostic indépendant du témoin a ensuite rejoué 60 admissions, 400 niveaux et 10 594 gestes.

## Reproduire

Avec Node 24.22.3, les dépendances du dépôt et les fichiers du moteur préparés par `node scripts/prepare-python.mjs`, lancer à la racine les contrôles concernés.

```sh
node scripts/unified/transport-review.mjs --check
node scripts/unified/transport-widening.mjs --check
node scripts/unified/transport-reserve.mjs --check
node scripts/unified/transport-transfer.mjs --check
node scripts/unified/transport-equivalence.mjs --check
node scripts/unified/transport-report.mjs --check
node scripts/unified/transport-cost.mjs --check
node scripts/unified/transport-reader.mjs
```

Le dernier appel écrit le lecteur autonome `dist/hid-transport/preuves.html`. Il ouvre les images natives des trois admissions et les schémas de PicoKosmos, sans réseau. Les onglets et les liens entre jeux donnent accès aux gestes, aux autres commandes et à leurs conséquences. Les notes d’explication accompagnent les faits bruts. Le lecteur ne modifie pas une partie en cours.

Pour refaire les 39 parcours dans un dossier neuf, utiliser `node scripts/unified/transport-transfer.mjs --run <sortie> <copie-propre-de-HT07>`. Le rejeu des traces enregistrées n’exige pas cette seconde copie. Le professeur peut écrire un nouveau témoin à un autre emplacement par `node scripts/unified/transport-teacher.mjs <sortie.json.gz>`. La première mesure fermée utilise exclusivement le banc [graduate-test](../../../scripts/unified/graduate-test.mjs) avec deux processus, identifiants U235hta puis U235htb. Conserver les verdicts d’origine et utiliser d’autres identifiants pour une réplication indépendante.
