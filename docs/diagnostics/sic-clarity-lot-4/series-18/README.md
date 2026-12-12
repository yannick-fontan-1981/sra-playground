# GRIL · le bouton, la comparaison puis le choix

[Rejeu du niveau 1 au niveau 6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613939492) sur `19e5f6027a9b03c64af0a0fa9bb3dd959be4add1`. 74 gestes. La [matrice](GRIL-review.json.gz) conserve les trois formulations par champ, les empreintes des deux plateaux et les preuves de chaque choix. Les [décisions](GRIL-decisions.json) proposent 55 Why, 60 Check et 57 Observed. 50 champs gardent « Prewritten explanation ». Aucune admission activée. Note de lecture 4,2/5 sur ces 74 gestes, axes 3,5 / 4 / 4 / 4,5 / 5.

## Changer de couleur ou essayer une relation

Les coordonnées affichées commencent à 1. Pour lire les témoins, suivre les liens depuis les trois essais de L6 vers les trois retours de L5. Chaque témoin est déjà dans les preuves du choix au moment du clic.

| Témoin, global/local | Essai, global/local | Bouton | Ancienne position | Position testée |
|---|---|---|---|---|
| L5 A29/3 | L6 A40/1 | bleu | (27, 5) | (22, 5) |
| L5 A32/6 | L6 A41/2 | jaune | (37, 5) | (32, 5) |
| L5 A35/9 | L6 A42/3 | violet | (47, 5) | (42, 5) |

À L5, la rangée supérieure a quatre boutons et la rangée inférieure cinq cartes. À L6, il y a cinq boutons et six cartes. Le témoin a gardé la couleur et la fonction du bouton. La commande native de A29 vise (26, 4), celle de A40 vise (21, 4). Le texte hérité de A40 attribuait au clic historique la nouvelle position.

- **Why A40** · “The earlier click at pixel (27, 5) moved the white outline onto the blue button. SIC tests the same rule with the blue button at pixel (22, 5).”
- **Check A40** · “Check whether the white outline moves from the red button at pixel (12, 5) to the blue button at pixel (22, 5) while the central field stays unchanged.”
- **Observed A40** · “The white outline moved from the red button to the blue button at pixel (22, 5). All 6 lower cards became blue. The central field stayed unchanged.”

A41 et A42 répètent le test à partir de leurs propres témoins. À L6 A43/4, la décision change de famille. Les cartes rouges restent à examiner pour comparer les dispositions. “SIC did not compare the red cards. The red button at pixel (12, 5) can open the red cards to compare the possible arrangements of the visible shapes.” Le retour montre le passage du violet au rouge. Il n’établit encore aucune élimination.

## Ne pas annoncer la distinction avant le retour

| Niveau | Global/local | Ce que la mesure autorise |
|---|---|---|
| L6 | A57/18 → A58/19 | Le cyan se décale de deux pixels. Toutes les dispositions restent possibles après A57. Un déplacement manque encore. A58 en élimine une pour le bleu et une pour le jaune. |
| L6 | A60/21 → A61/22 | A60 laisse encore les deux cartes jaunes en lice. A61 élimine la cinquième. Les indices internes passent de [4, 5] à [5]. |
| L6 | A63/24 → A64/25 → A65/26 | Le bleu est repéré par une partie visible en (18, 25), puis en (23, 30). Ces repères ne mesurent pas le déplacement. Deux décalages restent à faire, puis un. A65 écarte une disposition. |
| L6 | A72/33 → A61/22 | Avant la soumission, le Why cite l’exclusion antérieure. Après la soumission, le retour constate seulement que la carte a été marquée. |

A72 disait “Only card 6 from the left remains for this shape after comparing the collected views.” La raison proposée donne le fait discriminant. “The earlier comparison excluded the fifth yellow card from the left. The sixth yellow card from the left at pixel (57, 54) remains the unique match for the yellow shape at pixel (42, 13).” La question ouverte est résolue au niveau éditorial.

## Limites maintenues

Sur A37, « 2 purple cards fit the new view » perd la vérification du fond. A47 détaille trois exclusions rouges, une bleue et cinq cyan sans restituer le total de neuf. A74 constate la réussite sans montrer la dernière soumission. Ces trois retours restent orange. Les quatorze Check des soumissions des cinq premiers niveaux perdent l’éventualité d’une nouvelle forme à identifier. Les Why qui alourdissent le choix du bouton ou ne distinguent pas assez le gain attendu du gain observé restent en retrait.

Les [huit liens historiques du premier gel de cette passe](links.json) portent sur `a6c98319`. Les mesures de ce document proviennent du rejeu cité en tête.
