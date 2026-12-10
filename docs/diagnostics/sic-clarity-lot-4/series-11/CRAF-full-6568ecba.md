# CRAF • Ce que prépare chaque recette

Source `6568ecba126890753873a2e692d428cbcb946483`, [rejeu 48553431672](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553431672/job/149176195524), artefact `16409736225`. SHA-256 du ZIP vérifié `ade0338e24ad4fc6e30bd4fae7af844046b9c9f74becc76a8d881e9d7f59883a`. La [matrice complète](CRAF-full-6568ecba.json.gz) conserve les 318 jugements, textes hérités et composés, preuves, positions, empreintes et comparaisons avec le [reçu antérieur relu intégralement](CRAF-full-78666b51.md).

## Résultat vérifié

Rejeu natif de L1 à L6, 106 actions et zéro récupération. Trace, effets, préfixes et budgets correspondent à F. Les 106 commandes, références de décision, critères, états publics avant et après et textes hérités correspondent aussi à la source `78666b51`. Les 106 entrées du journal et les six empreintes textuelles par geste ont été vérifiées. Les comparaisons visuelles utilisent les trames publiques du reçu, sans visite du site.

**4,2/5 sur 106 actions**, contre 3,6 à périmètre identique. Clarté 4, fidélité 4,5, enchaînement 4, preuves 3,5, couverture mécanique 5. La liste mécanique passe de 24/24 à 33/33 et reste distincte de l’appréciation des phrases. Le lecteur peut suivre le produit nécessaire jusqu’au prochain diagramme, mais le retour composé perd les effets sur les symboles.

| Champ | Modifications | Blanc proposé | Orange |
| --- | ---: | ---: | ---: |
| Why | 42 | 106 | 0 |
| Check | 1 | 106 | 0 |
| Observed | 0 | 0 | 106 |

Sur 42 Why révisés, 35 lèvent une réserve. Les sept autres précisent une demande ou un usage. Le seul Check révisé est A5. Les couleurs sont des propositions de revue. Aucune qualification publique n’a été activée.

## Avant et après au même geste

- **A5, première transformation guidée.** L’héritage demandait « Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. » Le Check devient « Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol appears in the stock. » Les cases chargées portent les valeurs 11 et 9. Une seule recette concorde et donne 14. La valeur 15 du bouton ne détermine pas le produit. Le Why dit « may produce » tant que l’opération reste à tester.
- **A48, rôle du double bleu.** L’héritage disait « A later recipe needs the symbol this operation can produce. » La composition précédente concluait « 2 blue symbols do not match the open requests. » La nouvelle conclut « A later recipe needs 1 green symbol and 1 blue symbol to produce 1 magenta symbol. » Le choix de A46, trame `686cf31a97d445b7`, porte le besoin de bleu, sans autre copie disponible pour cette recette. A53 permet de vérifier l’enchaînement. Le Check distingue le vidage de la case et l’apparition des deux bleus. « 80 pixels changed. The return supported the prediction after Click. » perd les deux effets attendus et reste orange.
- **A84 et A94, même recette, usages différents.** À A84, la demande bleue en (54, 45) et le besoin ultérieur du mélange jaune et bleu sont tous deux attestés. À A94, cette demande est déjà servie. « 2 blue symbols do not match the open requests. » devient « A later recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. » Le plan de A92 atteste le besoin d’un bleu et zéro autre exemplaire disponible pour ce mélange. Aucun usage supplémentaire du double produit n’est inventé.
- **A91 et A99, deux fabrications nécessaires.** « 1 green symbol does not match the open requests. » devient « A later recipe needs 2 green symbols to produce 1 magenta symbol. » Les références de A87 et A95, trames `285f26d917b126eb` et `3241be5ff608bba7`, sont présentes dans les deux choix respectifs. À chaque fois, la recette demande deux verts et au plus une autre copie peut la servir. À A104, le lecteur voit enfin les deux verts chargés puis la demande magenta en (48, 45).

## Preuve et coût de la recherche

La recherche conserve un lien vers le parent des états explorés. La clé de déduplication, l’ordre, les commandes et le plafond de 256 états ne changent pas. Seul le chemin retenu est remonté. Le calcul retranche prudemment les consommations intermédiaires aux quantités dont l’origine est garantie. Un lien est retenu si le besoin de la recette dépasse le nombre maximal de copies interchangeables disponibles ailleurs. Il est omis si ces autres copies suffisent ou si sa référence de choix manque. L’exécution future ne sert jamais à reconstruire le Why. Une demande ouverte directement assortie au produit est identifiée séparément.

Le typage et les 101 tests ciblés du rejeu passent. Un contrôle local distinct sur 1 500 configurations synthétiques, dont 498 avec solution, retrouve les mêmes premiers choix et les mêmes absences de solution. Les 97 commandes du chemin transféré ont aussi été comparées sur les états du reçu antérieur.

## Actions à ouvrir dans Playground

Choisir CRAF dans le reçu `48553431672`. Les coordonnées affichées sont données en colonne puis ligne, à partir de 1.

| Niveau | Global | Local | Point à suivre |
| --- | --- | --- | --- |
| 1 | A5→9 | 5→9 | Jaune et bleu, vert attendu, puis fin guidée avec retour animé. |
| 2 | A14→16→18 | 5→7→9 | La demande verte en (54, 45) justifie les deux sélections. |
| 3 | A23→27→32 | 3→7→12 | Le rose préparé avec du jaune et du bleu sert au double produit vert et magenta. |
| 4 | A41→45→46→48→53→55 | 5→9→10→12→17→19 | Vert puis deux bleus, fabrication puis livraison du magenta. |
| 5 | A58→60→65→67→72→77→79 | 3→5→10→12→17→22→24 | Deux jaunes, premier vert livré, second vert transformé. |
| 6 | A82→84→86→91→94→99→104→106 | 3→5→7→12→15→20→25→27 | Les deux usages du bleu, la paire verte, la demande finale. |

## Prochaine action commune

Dans le lecteur de retour, comparer A48 et A60 pour distinguer les deux bleus des deux jaunes, avec les cases vidées et les quantités réellement apparues en stock. Distinguer aussi A9, où le remplissage apparaît dans les trames publiques 4 et 5 sans attestation animée dans le retour guidé, et A106, où elle est retenue. Exiger un témoin référencé avant toute assertion physique de fin de niveau. Conserver les 106 Observed en orange jusque-là.

Pour améliorer encore le repérage, le lecteur partagé de diagrammes doit conserver le rectangle mesuré. Tester deux diagrammes de même recette à des endroits différents. Sans preuve du rectangle sélectionné, ne pas attribuer arbitrairement un emplacement à la recette. Le pixel de commande reste distinct du dessin.
