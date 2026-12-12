# MIND · De la palette à la prochaine comparaison

**4,5/5 sur six niveaux, 93 gestes et 279 champs.** Les 93 Why, 93 Check et 93 Observed sont proposés en blanc. Les 75 saisies changent de Why et de Check. Les 18 soumissions gardent ces deux champs. Les 93 Observed sont renouvelés.

## Vérification chronologique

Le [rejeu des cinq lots](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba515` et [son extraction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607263988) fournissent la référence intégrée. Les Why et les Check y étaient déjà blancs pour les 93 actions. Les Observed conservaient « Prewritten explanation ». La [matrice de comparaison](MIND-review.json.gz) garde chaque phrase héritée, la composition de référence, la nouvelle phrase, le verdict par champ et les repères de preuve. Une proposition de blanc dans cette revue n'active aucune admission.

Le [rejeu de `911c85c96c4fe568056ef66713838afdac33c09f`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615840036/artifacts/16439097277) part de L1 avec un seul worker. Le typage et 34 tests ciblés passent. Les commandes, effets publics, préfixes et budgets correspondent à F. Les 93 paires de plateaux, décisions, retours et textes hérités correspondent à l'extraction intégrée. Les mesures renvoient toutes aux deux observations consécutives du geste. Aucune preuve future, étrangère ou introuvable n'est signalée.

Le [premier essai de la série](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613515330) est conservé pour comparaison. La [première correction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48614323516) s'est arrêtée aux tests avant rejeu. La [correction suivante](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615274911) a réussi ses 34 tests. Le typage a signalé un conflit de nom dans une autre famille. Ces essais intermédiaires ne servent pas aux notes.

Les pixels du texte sont comptés à partir de 1, colonne puis ligne. Les commandes et les faits gardent les indices du plateau à partir de 0. La revue porte sur les textes et images des reçus, sans contrôle du site en ligne.

Le SHA-256 du ZIP est `fa57fc7cab1cc6b10c22832310782ab71d4cad744d99ae5cad9c559beebf7d9b`. Celui de la matrice compressée est `81a17c9a34f00f961f31a4dfc4dea0510e67daa1678b92ba6781b994fc33419b`. Les champs `location` et `measurement` désignent respectivement l'entrée du journal natif et le type de mesure à retrouver dans `MIND-review.json.gz` de l'archive. Le fichier homonyme lié ci-dessus contient la comparaison, avec les trois jugements séparés.

## Ce qu'apprend le clic

À L1 A1, local 1, la tuile rouge en (5, 55) a un contour différent. Le Check laisse ouvertes deux rangées. Le retour tranche « The red tile filled the first slot at pixel (5, 47). The red tile disappeared from the palette. » Le vert peut alors occuper le même point de clic. Après trois saisies, A4 teste la soumission par Space. Les trois marques et la rangée vidée servent au calcul de A5. Le lecteur ne doit pas prendre une marque pour une indication de position correcte avant que le modèle ait comparé les règles.

Le changement de palette est décisif. Sur les 75 saisies, les 24 premières retirent la couleur, les 51 suivantes la conservent. L4 A39 garde l'orange accessible après l'entrée en (17, 47). A40 remplit la dernière case en (23, 47) avec le second orange. Lorsque la rangée est pleine, le texte ne propose plus d'ajout. A41 soumet les quatre valeurs. La mesure `sic.feedback-return.v1` vérifie les tuiles déjà placées, la suivante et l'évolution de la palette.

| Champ de L6 A72, local 3 | Anglais |
|---|---|
| Why intégré, extrait | The prefix of the red tile at pixel (4, 46) and the green tile at pixel (10, 46) matches the selected trial. |
| Why révisé, extrait | The selected trial begins with the red tile at pixel (5, 47) and the green tile at pixel (11, 47). |
| Check hérité | The tile appears in slot 3, with previously entered tiles preserved. |
| Check révisé | Check whether the blue tile appears in the next slot at pixel (17, 47). Check whether the red tile at pixel (5, 47) and the green tile at pixel (11, 47) stay in place. |
| Observed hérité | The tile appeared in slot 3, with earlier entries preserved. |
| Observed révisé | The blue tile filled the slot at pixel (17, 47). 2 earlier tiles stayed in place. The palette kept the blue tile for an additional selection. 3 of 5 slots are filled. |

À A72, 155 est une borne conditionnelle pour l'essai **complet** sous la règle alors modélisée. Le nouveau bleu ne réduit pas à lui seul les 7 776 réponses. A75 soumet les cinq couleurs. Avant, « The submitted trial appeared in a feedback row with 5 marks. The entry row cleared for the next trial. » Après, « The new row at pixel (5, 15) showed the sequence of red, green, blue, magenta, and orange with 5 marks. The row at pixel (5, 47) cleared for the next trial. » La ligne rendue lie `4d41c7f3bfb8f32e` à `6772fc8a2a0c7f7d`. A76 peut alors compter 104 réponses distinctes compatibles avec quatre règles.

Les douze soumissions avec marques ont un verdict immédiat nul. Seule la concordance de la séquence, d'une ligne mesurée de marques et de la saisie vidée autorise le retour. Pour les six acceptations, la séquence provient du plateau **avant** envoi. À A93, le code rose, rouge, rose, bleu, orange est déjà saisi sur `ee1f1005651f1cf7`. L'acceptation arrive avec `10f2c0fa369359e2`. Une victoire isolée ne fournit aucune couleur.

## Ce que Space a déjà démontré

Les 17 réemplois de Space ont été vérifiés en reliant les deux références de `submissionEvidence` au reçu antérieur, puis en comparant commande, suite de valeurs et nature du résultat. À **L4 A36, local 5**, le Why hérité dit « Every slot is filled and this command produced positional feedback for an earlier trial. » Le témoin effectivement retenu est **L3 A31, local 15**, avec les couleurs bleu, rouge, magenta et vert, entre `b91d2d2dcc5522ed` et `c547be9f72787f97`. Le jeu accepte cet essai. Le Why « All 4 tiles occupy all 4 slots. Space completed the earlier level with the earlier trial. » est donc le plus fidèle. Les quatre marques n'arrivent qu'après la décision de A36, puis justifient la mention du retour positionnel dans le Why de A41, local 10.

Cinq réemplois suivent un essai accepté, A12 après A8, A21 après A16, A36 après A31, A57 après A51 et A75 après A69. Les douze autres gardent la preuve du retour positionnel dans le Why. Le Check conserve dans tous les cas les deux issues possibles, validation ou retour de marques.

## Parcours dans Playground

| Niveau | Global | Local | Point de lecture |
|---|---|---|---|
| L1 | A1–5, A8 | 1–5, 8 | Identifier la rangée du bas, puis les trois marques de la première soumission et la première acceptation. |
| L2 | A9, A12, A13, A16 | 1, 4, 5, 8 | La borne de cinq dépend d'une règle. A13 réunit 16 réponses compatibles avec dix règles après les marques de A12. |
| L3 | A21–22, A26–27, A31 | 5–6, 10–11, 15 | La seconde ligne de marques permet de retenir une seule réponse malgré deux règles possibles. |
| L4 | A32, A35–37, A39–41 | 1, 4–6, 8–10 | La palette est stable. Après quatre marques, douze règles donnent 62 réponses distinctes. Suivre ensuite le double orange. |
| L5 | A57–58, A63–64, A69 | 6–7, 12–13, 18 | Cinq marques, puis une réponse unique. La validation de A69 servira de témoin à A75. |
| L6 | A70–72, A75–76, A81–82, A87–88, A93 | 1–3, 6–7, 12–13, 18–19, 24 | Comparer les lignes qui commencent en (5, 15), (5, 23), (5, 31). Vérifier le code accepté à partir des cinq cases de saisie. |

## Appréciation et suite

[Barème](../../sic-choice-rationale-109/explainability-rubric.md) à poids égaux. Clarté 4 pour les couleurs et l'ordre explicites, les textes de minimisation restent longs. Fidélité 4,5 pour les bornes conditionnelles et la séparation des preuves de soumission. Enchaînement 4,5 pour le changement de palette et le passage des marques aux règles. Preuves 4,5 pour les rangées localisées et la séquence antérieure, avec les styles de marques encore difficiles à relier à l'écran. Couverture décisive 5 pour 36/36 moments. La [lecture précédente](../series-10/MIND-full-a60842f2.md) donnait 4,2.

Prochaine lecture avec l'intégration commune à L2 A12–13, locaux 4–5. Distinguer les styles visibles des trois marques sans leur attribuer une signification tant que plusieurs règles concordent. L'ancienne preuve sans coordonnées reste couverte par un test de couleur sans position inventée.
