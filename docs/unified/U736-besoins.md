# U736 · À quel moment une différence devient-elle une question utile ?

[Gel préalable](https://github.com/yannick-fontan-1981/sra-playground/commit/e20e12a0252316ff71a4fac9374eee7004bdfb4a) · [Résultats, gestes et prévisions scellés](evidence/U736b-exposed.json.gz) · [Exercices](../../scripts/unified/exposed-worlds.mjs) · [Vérificateur](../../scripts/unified/exposed-verdict.mjs)

**Le témoin simple gagne 184 essais de placement de plus que K.** Aucun des deux ne réussit toutes les conditions de plus de cinq des 32 structures. Le mécanisme de comparaison devrait donc être jugé à la fois sur les situations où il existe une solution commune et sur celles où le dernier geste irréversible exige une mesure. Trois lacunes apparaissent avant toute extension.

| Problème exposé | Structures | Conditions | Relation reconnue par K à l'ouverture | Besoin formulé | Au moins un geste | Crédits |
|---|---:|---:|---:|---:|---:|---:|
| Contact, signal puis accès | 3 | 12 | 8 | 8 | 8 | 0 |
| Placement et ordre | 32 | 1 536 | 1 536 | 1 536 | 912 | 536 |
| Réserve, dépense et reconstitution | 4 | 36 | 0 | 0 | 0 | 0 |

Seuls les exemples déjà ouverts sont repris dans C. Sur les contacts, l'acteur vise une arrivée mais ne mobilise pas la rivalité entre deux groupes et le changement éventuel du récepteur. Une commande à distance sans trajectoire de mobile échappe à ce repère. Sur la réserve, 28 des 36 réglages admettent une solution physique. Les huit autres restent au dénominateur. L'ancien capteur de contenants et les projections de débit sont disponibles dans le patrimoine, mais absents du graphe de K.

## Même apparence, conventions différentes

Le seul tirage de travail `demo` d'U721c comprend 32 structures. Chaque structure confronte deux ordres, trois indicateurs possibles, une réponse initiale visible ou silencieuse, deux budgets et deux lois de retour après une instruction liée. Les 64 couples d'image et de budget initiaux ne correspondent donc qu'à 32 structures. Le [calcul indépendant](../../scripts/unified/order-ceiling.mjs) donne un plafond cumulé de 1 149 réussites pour une politique publique déterministe dans cette distribution. Une stratégie ne peut connaître la vérité à partir du seul index de l'essai.

| Politique | Crédits /1 536 | Gains et pertes face à K | Sans premier geste | Gestes | Structures entièrement réussies |
|---|---:|---:|---:|---:|---:|
| K | 536 | — | 624 | 12 128 | 5 |
| KD, mêmes opérations directes | 536 | 0 et 0 | 624 | 12 128 | 5 |
| Premier plan vérifié | 720 | 248 et 64 | 384 | 15 552 | 5 |
| Priorité à l'information | 512 | 24 et 48 | 624 | 12 128 | 5 |
| Premier indice | 492 | 4 et 48 | 768 | 9 920 | 5 |
| Orientation ignorée | 480 | 0 et 56 | 624 | 10 560 | 5 |

La première règle simple récupère 120 essais sans premier geste de K. Les deux bras du premier plan et du premier indice terminent chacun deux des douze essais de contact, aucun autre bras n'en termine. Toutes les politiques restent muettes sur les réserves.

- K rencontre plusieurs offres admissibles à 1 104 ouvertures de placement. Il peut conserver une première affectation et se retrouver ensuite devant une décision incompatible sans indice exploitable. 352 essais s'arrêtent pour ambiguïté, dont 240 avant le premier geste.
- Les 384 arrêts de capacité apparaissent aussi chez tous les témoins. Payer séparément une branche par affectation complète dépasse la limite. Plusieurs affectations peuvent pourtant exiger la même condition de poursuite. Il faut contrôler la possibilité de les regrouper avant de les développer.
- 132 autres essais épuisent le budget et 132 perdent l'opérateur disponible. Une tâche correctement déplacée ne donne aucune garantie sur la convention appliquée à la fin. Une référence à une séquence doit-elle reprendre le traitement interrompu ou lui substituer une autre suite ? Une réalisation qui ne dépend pas de cette reprise mérite une épreuve séparée.

## Contrôles

Une instance séparée par épisode reçoit uniquement les pixels, le menu et le solde. Aucun souvenir transmis entre essais. Le vérificateur impose une seule décision, abstention comprise, sur toute histoire publique identique dans une même politique. Les gestes sont rejoués dans un nouvel exemplaire de chaque monde. KD retrouve les trajectoires de K, ses offres comptées, prévisions, retours et coûts logiques contrôlés. Ces données sont exposées. Elles ne démontrent pas un transfert vers une famille inconnue.

9 504 épisodes et 72 764 gestes au total. Pour K, 111 s CPU et 108 s écoulées en comptant aussi les rejeux. Pour KD 103 et 101 s. Sur le placement, les consultations de K demandent 2,73 ms en médiane, 9,81 ms au p95 et 60,76 ms au maximum, perception et recherche comprises, hors retour. 29 branches au plus. Les exécutions se suivent sous charge variable, chaque processus réutilise des modules. Ce relevé n'est pas une comparaison de vitesse. Aucun droit nouveau sur les données natives.

Avec Node 24.22.1, treize tests au gel puis trois contrôles du banc et de l'archive. Utiliser une destination neuve pour recréer les fichiers.

```sh
node scripts/unified/exposed-comparison.mjs ../u-lab/U736a model,direct,first,information,early,uncued
node scripts/unified/exposed-verdict.mjs ../u-lab/U736a ../u-lab/U736b.json.gz
node scripts/unified/exposed-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-exposed.test.mjs tests/unified/order-counterpart.test.mjs tests/unified/common-decision.test.mjs
node --test --test-concurrency=2 tests/unified/common-exposed-record.test.mjs tests/unified/common-exposed.test.mjs
```
