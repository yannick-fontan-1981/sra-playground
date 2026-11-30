# Cycle 44 — Réutiliser la charge hors de son axe initial

Le banc précédent portait sur une seule géométrie. Ce cycle ajoute deux terrains connectés inédits de 35 cases chacun. Le premier oblige le contrôleur à pousser la caisse puis à changer d'approche pour la repousser perpendiculairement. Le second oblige le partenaire à suivre un coude entre l'appui sûr et la deuxième porte. Les deux masques restent distincts sous translation, rotation et miroir, et diffèrent des 128 plans archivés. Chaque terrain décline la porte, le piston et la plateforme avec une ou deux charges.

Les deux formes de chaque paire ne changent que la commande de la deuxième barrière. Dans la branche à caisse unique, désactiver la transition du virage supprime toutes les victoires du terrain à virage. Ce même retrait laisse intact le chemin minimal des trois branches à deux caisses. Dans le terrain à détour, interdire le coude du partenaire supprime toutes les victoires. Les graphes vérifient aussi l'ordre du premier passage et la présence de la première charge pendant ce passage. Le [scellement des douze arènes](cycle-44-scellement-reprise-hors-axe.json) contient les minima et les graphes filtrés.

## Reprendre au dernier sous-but confirmé

La validation du premier passage produit le même état de reprise après une porte, une arrivée forcée ou une surface temporaire. Il lie la position sûre du partenaire, le transporteur et l'empreinte de la caisse. Le moteur cherche la prochaine barrière depuis les commandes de déplacement déjà mesurées sur le côté sûr du partenaire. Lorsque la caisse doit tourner, le calcul de déplacement existant conserve les autres charges, puis propose un geste à la fois. Le retour doit confirmer le nouvel emplacement du contrôleur, l'inventaire des charges et la position sûre du partenaire avant de prolonger le trajet.

Les rejeux A/B utilisent exactement les mêmes douze départs, 80 opérations et 70 secondes actives, avec undo et reset disponibles. La référence est `2a0b9988`. Le candidat testé est `b056699d`.

| Obligation avec une caisse | Victoire référence | Victoire candidat | Seconde commande, geste avant → après |
| --- | ---: | ---: | ---: |
| Virage après porte | échec à 80 | 72 | 48 → 38 |
| Virage après piston | échec à 80 | 71 | 47 → 37 |
| Virage après plateforme | échec à 80 | 74 | 61 → 44 |
| Détour après porte | 80 | 70 | 44 → 34 |
| Détour après piston | 79 | 69 | 43 → 33 |
| Détour après plateforme | échec à 80 | 72 | 53 → 40 |

Les six variantes à deux caisses réussissent sous les deux versions. Le score des douze nouveaux départs passe ainsi de **8/12 à 12/12**. Dans ces comparaisons, la référence consomme aussi les premiers passages, puis dépense davantage de gestes entre l'appui sûr et l'activation de la deuxième commande. Le candidat réutilise la caisse à partir du dernier état confirmé, avant de lancer de nouvelles sondes.

## Croiser les deux contraintes

Une fois le code candidat fixé, le virage de caisse et le détour du partenaire sont réunis sur un troisième terrain. Les six départs sont [scellés séparément](cycle-44-scellement-combinaison.json). Le filtre physique retire chaque transition à son tour. Dans les trois cas à caisse unique, chacune des deux suppressions rend la victoire impossible. Les trois cas à deux caisses peuvent encore gagner sans le virage de la charge et exigent toujours le détour du partenaire.

Au même budget, la référence gagne **2/6** et le candidat **5/6**. Les trois victoires supplémentaires à caisse unique prennent 74 gestes à la porte, 73 au piston et 74 à la plateforme. Sur la plateforme à deux caisses, les deux moteurs activent la seconde commande au geste 15, puis ne consomment le premier passage qu'au geste 78. [Reçus des deux bancs et des contrôles](cycle-44-recu-reprise-hors-axe.json)

Sur ce dernier cas, le geste 34 active la plateforme et son reçu existe au geste 35. Le moteur choisit pourtant une offre dont la garde dépend de la porte distante déjà ouverte. Le premier pas engage le partenaire sur la plateforme. La nouvelle observation au geste 36 masque cette porte à la perception et le préfixe se ferme. L'articulation à tester ensuite est la priorité de la première dépendance conditionnelle dans un trajet qui en traverse plusieurs.

Les six départs du banc connecté initial restent gagnants. La porte et le piston à caisse unique passent respectivement de 78 à 68 et de 77 à 67 gestes. Les quatre autres gardent leur trace. TypeScript et sept tests ciblés passent avec les sources exactes du candidat. Aucun niveau officiel SS10–SS25 n'est instancié. La preuve complète des 128 enchaînements reste à établir.

## Reproduction

```sh
node scripts/measure-sic-staged-loads.mjs seal-routed-twins reprise.json
node scripts/measure-sic-staged-loads.mjs seal-combined-twins combinaison.json
node scripts/measure-sic-staged-loads.mjs native cas.json reprise.json turn-shared-platform-same b056699d44978fd3b1b6d9e26f3082c453519907
```
