# HANO · Une sélection, puis un transfert

**4,6/5 sur quatre niveaux, 60 gestes et 180 champs.** Les 60 Why, 60 Check et 60 Observed sont proposés en blanc. Tous les repères de support concordent désormais avec les coordonnées du plan.

## Vérification chronologique

Le [rejeu des cinq lots](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba515` et [son extraction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607263988) fournissent la référence intégrée. Les Why et les Check y étaient déjà blancs pour les 60 actions. Les Observed conservaient « Prewritten explanation ». La [matrice de comparaison](HANO-review.json.gz) garde chaque phrase héritée, la composition de référence, la nouvelle phrase, le verdict par champ et les repères de preuve. Une proposition de blanc dans cette revue n'active aucune admission.

Le [rejeu de `911c85c96c4fe568056ef66713838afdac33c09f`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615840036/artifacts/16439097277) part de L1 avec un seul worker. Le typage et 34 tests ciblés passent. Les commandes, effets publics, préfixes et budgets correspondent à F. Les 60 paires de plateaux, décisions, retours et textes hérités correspondent à l'extraction intégrée. Les mesures renvoient toutes aux deux observations consécutives du geste. Aucune preuve future, étrangère ou introuvable n'est signalée.

Le [premier essai de la série](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613515330) est conservé pour comparaison. La [première correction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48614323516) s'est arrêtée aux tests avant rejeu. La [correction suivante](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615274911) a réussi ses 34 tests. Le typage a signalé un conflit de nom dans une autre famille. Ces essais intermédiaires ne servent pas aux notes.

Les pixels du texte sont comptés à partir de 1, colonne puis ligne. Les commandes et les faits gardent les indices du plateau à partir de 0. La revue porte sur les textes et images des reçus, sans contrôle du site en ligne.

Le SHA-256 du ZIP est `fa57fc7cab1cc6b10c22832310782ab71d4cad744d99ae5cad9c559beebf7d9b`. Celui de la matrice compressée est `a53f669941b885e3d1a635c013f5359ccfd94b6071f9d4e8216adf7da4168daa`. Les champs `location` et `measurement` désignent respectivement l'entrée du journal natif et le type de mesure à retrouver dans `HANO-review.json.gz` de l'archive. Le fichier homonyme lié ci-dessus contient la comparaison, avec les trois jugements séparés.

## Ce que prouve chacun des deux clics

À L1 A1, local 1, le clic sur le support de gauche modifie la pièce verte exposée et son contour. La garde reconnaît la bande de 7 pixels, contrôle sa couleur et limite les changements alentour au cadre centré. L'ancien texte disait « The click selected the expected exposed member. » Le nouveau dit « The click selected the green top piece with a width of 7 pixels on the leftmost support. » Seule la sélection est confirmée. La première tentative de la série attendait la fermeture de la paire pour enregistrer la preuve et manquait ainsi les 30 sélections. La mesure sort maintenant de la garde immédiate avant toute autorisation du second clic.

À L1 A2, local 2, le témoin de sélection porte la même référence que la vue courante. Le Check prévoit le déplacement, la pièce découverte à gauche et le maintien des autres pièces. Le retour mesure toutes les piles. « The resulting support configuration matched the transfer predicted by SRA. » devient « The green piece with a width of 7 pixels moved from the leftmost support to the central support. This move exposed the piece with a width of 11 pixels. The arrangement of all stacks matched the forecast. » La jaune est désormais accessible à A3.

Le second clic produit 26 placements ordinaires et quatre fins attestées par une image. Le test altère aussi une pile éloignée et retire l'image de fin. Ces deux contre-épreuves interdisent la confirmation correspondante. La vérification conserve les conditions du solveur, y compris le refus d'un premier clic sans changement.

## Où regarder dans Playground

| Niveau | Global | Local | Point de lecture |
|---|---|---|---|
| L1 | A1–6 | 1–6 | La petite verte passe au centre pour libérer la jaune. L'image de victoire montre deux pièces à droite. |
| L2 | A8, A10, A13–16 | 2, 4, 7–10 | Les deux supports centraux se distinguent par leur rang. Prendre la jaune à droite de la paire, puis la verte à gauche. |
| L3 | A17–24 | 1–8 | La cible sert temporairement à la verte. La jaune au centre la reçoit, puis l'orange peut rejoindre la cible vide. |
| L4 | A37–42 | 7–12 | L'orange au centre doit recevoir la jaune. Il faut d'abord déplacer la verte qui la recouvre. |
| L4 | A49–54 | 19–24 | La jaune à gauche peut accueillir la verte. A52 expose la rouge de 19 pixels à droite, qui peut recevoir l'orange. |
| L4 | A59–60 | 29–30 | Distinguer la sélection de la verte au centre et la pile complète dans l'image 1. |

À **A13**, la commande conserve l'indice brut (39, 50). Le plan affichait (40, 51), alors que Why et Check donnaient (39, 50). La lecture utilise désormais (40, 51) partout. Le retour entre `0dab6a1b22bed804` et `25b172b5ff090fbc` vérifie la jaune de 11 pixels. À **A15**, la verte de 7 pixels est sur l'autre support central, en (26, 51). Le test déplace les supports et vérifie aussi le premier pixel (1, 1).

À **A52**, le retour entre `7ed8812c081db401` et `c3eecca256d0b87c` laisse les largeurs `[[11,7],[15],[19]]`. Cette disposition justifie la prise de l'orange au centre. À **A60**, la première image du retour montre les quatre largeurs `[19,15,11,7]` sur la cible marquée. « Frame 1 showed a stack of all 4 pieces on the marked support at pixel (50, 50). The stack narrowed from 19 pixels to 7 pixels. SIC completed level 4. » La pile provient de la mesure `sic.support-return.v1`, la fin du niveau de la progression officielle.

## Appréciation et suite

[Barème](../../sic-choice-rationale-109/explainability-rubric.md) à poids égaux. Clarté 4 pour la couleur et la position, avec des Why parfois longs. Fidélité 5 pour la distinction entre sélection, placement et vérification de la cible et la concordance des positions. Enchaînement 4,5 pour les pièces dégagées et les étapes temporaires. Preuves 4,5 pour le contrôle des piles et les images identifiées, avec un repère de sélection encore exprimé par le support. Couverture décisive 5 pour 44/44 moments. La [lecture précédente](../series-10/HANO-review-a60842f2.md) donnait 4,0.

Prochain contrôle commun à L2 A13 local 7, puis A15 local 9. Vérifier que le surlignage de Playground distingue bien la pièce sélectionnée du point de clic sur son support.
