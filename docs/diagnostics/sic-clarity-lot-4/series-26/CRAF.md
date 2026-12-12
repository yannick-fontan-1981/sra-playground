# CRAF · Du symbole choisi au stock reçu

**4,4/5 sur six niveaux, 106 gestes et 318 champs.** Les 106 Why, 106 Check et 93 Observed sont proposés en blanc. Treize Observed gardent « Prewritten explanation » en orange. Six Why et les 106 Observed ont changé depuis l'extraction intégrée.

## Vérification chronologique

Le [rejeu des cinq lots](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba515` et [son extraction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607263988) fournissent la référence intégrée. Les Why et les Check y étaient déjà blancs pour les 106 actions. Les Observed conservaient « Prewritten explanation ». La [matrice de comparaison](CRAF-review.json.gz) garde chaque phrase héritée, la composition de référence, la nouvelle phrase, le verdict par champ et les repères de preuve. Une proposition de blanc dans cette revue n'active aucune admission.

Le [rejeu de `911c85c96c4fe568056ef66713838afdac33c09f`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615840036/artifacts/16439097277) part de L1 avec un seul worker. Le typage et 34 tests ciblés passent. Les commandes, effets publics, préfixes et budgets correspondent à F. Les 106 paires de plateaux, décisions, retours et textes hérités correspondent à l'extraction intégrée. Les mesures renvoient toutes aux deux observations consécutives du geste. Aucune preuve future, étrangère ou introuvable n'est signalée.

Le [premier essai de la série](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613515330) est conservé pour comparaison. La [première correction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48614323516) s'est arrêtée aux tests avant rejeu. La [correction suivante](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615274911) a réussi ses 34 tests. Le typage a signalé un conflit de nom dans une autre famille. Ces essais intermédiaires ne servent pas aux notes.

Les pixels du texte sont comptés à partir de 1, colonne puis ligne. Les commandes et les faits gardent les indices du plateau à partir de 0. La revue porte sur les textes et images des reçus, sans contrôle du site en ligne.

Le SHA-256 du ZIP est `fa57fc7cab1cc6b10c22832310782ab71d4cad744d99ae5cad9c559beebf7d9b`. Celui de la matrice compressée est `087d79bf541081b8201ea48a45f3d8bb5b39ad8e2da56ba8b394f8f32dc3b129`. Les champs `location` et `measurement` désignent respectivement l'entrée du journal natif et le type de mesure à retrouver dans `CRAF-review.json.gz` de l'archive. Le fichier homonyme lié ci-dessus contient la comparaison, avec les trois jugements séparés.

## Du premier essai à la transformation

Le guide indique une sélection sans dire si le symbole sera livré ou combiné. Le Why de A1 remplace « The test requires a selection. » par « SIC must select this symbol to use it. » A3, A6 et A8 gardent cette distinction. Le premier chargement de chaque couleur reste une hypothèse à A2 et A4.

| Champ de L1 A2, local 2 | Anglais |
|---|---|
| Why hérité | The indicated position needs an input for the operation. A symbol is already selected, so SIC can test placing it there. |
| Why intégré | The slot of the operand at pixel (47, 15) requires the selected yellow symbol at pixel (5, 12) to test the indicated operation. |
| Why révisé | The indicated operation needs an input. The selected yellow symbol at pixel (5, 12) may fill the slot of the operand at pixel (47, 15). |
| Check révisé | Check whether the yellow symbol appears in the slot of the operand at pixel (47, 15). Check whether the selection outline disappears. |
| Observed hérité | The input slot at row 15, column 47 now shows yellow. The selection outline disappeared. |
| Observed révisé | The selected yellow symbol filled the indicated slot at pixel (47, 15). The selection outline disappeared from the stock. |

Le cadre de A1 entoure le jaune en (5, 12). Au clic A2, le centre du récepteur passe de 5 à 11 et le cadre disparaît. La mesure `sic.symbol-return.v1` lie `b09bd34fbd9bad7d` à `d0fa3c0ce9052372`. Le bleu peut ensuite être pris. Sur les six niveaux, le lecteur retrouve 45 prises, 28 chargements, 16 transformations et 17 livraisons.

À **A5**, une seule paire chargée correspond à une seule recette avant l'action. Le retour indique une transition, vérifiée sur la paire jaune et bleue et le nouveau carré vert hors des entrées. L'Observed devient « Both loaded positions changed together. The result of the recipe included 1 green symbol. » La couleur du bouton ne sert pas à nommer le produit. Plusieurs recettes possibles, une couleur absente ou une quantité insuffisante bloquent cette formulation.

À **A48**, l'ancien texte « The input slots cleared. The new symbols included the colors and quantities shown in the recipe. » masquait le passage du rose aux deux bleus. Le retour dit « The loaded slot cleared. The stock received 2 blue symbols from the recipe. » Le vert déjà en stock reste compté. Le stock passe de `[14]` à `[9,9,14]` entre `8c3a4d1f2f7bd959` et `1761c905b0707b08`. Le besoin du bleu pour la recette du magenta figure déjà dans le choix. A53 ne sert pas à reconstruire la raison de A48. À **A60**, les trois bleus déjà présents restent trois et deux jaunes s'ajoutent.

## Retours à conserver en orange

Les treize réserves concernent exclusivement Observed. Chaque proposition dynamique reste consultable dans la matrice pour l'examen des preuves.

- **L1 A5, local 5.** Le produit vert est attesté. « Both loaded positions changed together » laisse encore à deviner si les cases se sont vidées et si le vert est bien apparu dans le stock de gauche, les deux questions du Check. Le comparateur de diagrammes ne donne pas à lui seul une localisation de stock.
- **L1 A9, local 9.** L'héritage précise « The board at submission shows the selected symbol alongside its matching request. » La composition « The selected cyan symbol matched the request at pixel (51, 51). The game accepted the delivery. SIC completed level 1. » omet l'instant du constat. Elle laisse aussi ouverte la question du contour ajoutée au Check. Le reçu a `frameIndex: null`. Ne pas déduire le remplissage physique de l'acceptation.
- **Onze livraisons intermédiaires.** Le texte situe la demande remplie et le retrait du contour, puis s'arrête. Le Check demandait aussi si le jeu avançait. La progression officielle reste inchangée. Son absence dans le texte laisse le lecteur deviner pourquoi une autre demande suit. Ouvrir L1 A7 local 7, L2 A11 et A13 locaux 2 et 4, L3 A22 et A34 locaux 2 et 14, L4 A38 et A40 locaux 2 et 4, L5 A57 et A67 locaux 2 et 12 et L6 A81 et A86 locaux 2 et 7.

## Parcours dans Playground

| Niveau | Global | Local | Où regarder |
|---|---|---|---|
| L1 | A1–5, A9 | 1–5, 9 | Le contour du stock à gauche, les deux entrées en haut à droite, puis le vert apparu. A9 atteste l'acceptation de la livraison cyan. Son reçu n'attribue pas le remplissage à une image. |
| L2 | A14, A16, A18, A20 | 5, 7, 9, 11 | La demande verte explique les deux prises. Suivre le vert de la recette au récepteur. |
| L3 | A23, A27, A32 | 3, 7, 12 | Le rose sert à fabriquer un vert et un magenta. |
| L4 | A46, A48, A53, A55 | 10, 12, 17, 19 | Après la prise du rose, retrouver deux bleus, puis la fabrication et la livraison du magenta. |
| L5 | A58, A60, A65, A72, A77 | 3, 5, 10, 17, 22 | Comparer le double jaune au double bleu précédent. Suivre le second vert vers la recette du magenta. |
| L6 | A84, A91, A94, A99, A104, A106 | 5, 12, 15, 20, 25, 27 | Deux verts servent à A104. À A106, l'image 5 montre le magenta en (48, 45) et la disparition du contour. |

## Appréciation et suite

[Barème](../../sic-choice-rationale-109/explainability-rubric.md) à poids égaux. Clarté 4 pour les couleurs et les quantités, avec « slot of the operand » encore technique. Fidélité 4,5 pour la prudence du premier chargement et la portée limitée de A9. Enchaînement 4 pour le lien entre entrée, stock et utilisation suivante, encore incomplet lors des livraisons intermédiaires. Preuves 4,5 pour les comptes par couleur et les images de fin, avec le rectangle de la recette encore absent. Couverture décisive 5 pour 33/33 moments. La [lecture précédente](../series-11/CRAF-full-6568ecba.md) donnait 4,2.

Reprendre d'abord L1 A9 local 9 avec l'intégration commune. Dater le constat initial et chercher un témoin séparé de disparition du contour. Revoir L1 A7 local 7 avec la progression inchangée, puis L4 A48 local 12. Vérifier si le lecteur de diagrammes peut conserver le rectangle réellement choisi lorsque deux lignes ont les mêmes produits. Le clic de l'opération ne localise pas la ligne du dessin.
