# SELE et RECR · Relecture des retours

[Rejeu 530ad61c depuis le premier niveau](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/job/149479305616) · [Reçus et comparaisons](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453166094) · [Contre-exemples](common-integration/route-observation.test.mjs)

Les deux parcours respectent les budgets des six niveaux. La comparaison porte sur les 138 champs signalés par le rejeu, dont sept à réapprouver après modification. Les nombres ci-dessous concernent ce lot de relecture. Le registre de campagne donne le bilan final.

| Jeu | Admissibles sur cette version | Texte identique ou absent à conserver en orange | Fins de niveau à compléter |
|---|---|---|---|
| [SELE](../sele-field-review-eac52f90.json) | 79 Observed | A1 Why et Check | A47, 70, 82, 96, 117 |
| [RECR](../recr-actions-review.json) | 36 Observed et 4 Check | A12 les trois champs, A73, 83, 86, 88 Why | A3, 32, 63, 89, 134 |

## SELE

A20, A23 et A31 situent les trois pixels voisins qui changent sans conclure au déplacement d’une forme. De A37 à A117, j’ai comparé la position de chaque relais avec sa commande et sa direction avec le destinataire prévu. A43 donne une direction projetée. A44 transfère la sélection de (19, 29) à (45, 29). A45 modifie l’aspect. A46 retrouve une direction mesurée vers le récepteur en (45, 9). À A49 le relais sélectionné est celui en (26, 38). A50 passe à celui en (53, 11), dont la direction reste inconnue. À A68 le relais en (26, 14) ne vise pas encore le récepteur en (47, 35). À A69 il le vise.

Les cinq lancements situent le changement du récepteur aux images 17, 22, 18, 27 et 37. Les nombres de tronçons visibles sont respectivement 2/2, 3/3, **2/4**, 5/5 et 5/5. La réussite à A82 ne permet pas de déclarer les deux tronçons manquants visibles.

## RECR

Les 38 retours de rencontre gardent les couleurs, les répétitions et l’ordre des deux files. À A1 il reste deux pièces cyan et un renfort disponible. A2 ajoute le violet derrière les deux cyan, face à deux pièces orange. À A34 il reste une place. A35 ouvre la salle suivante. A80 affiche six pièces de chaque côté. Les images 12, 6, 6, 6 et 12 des cinq rencontres finales donnent l’ordre attendu. A89 conserve notamment le cyan suivi de trois violets.

Les attentes A73, A83, A86 et A88 distinguent deux sites. Trois retours confirment le changement intermédiaire. A86 conserve sa réfutation antérieure vérifiée par empreinte. Le site en (33, 55) reste blanc et celui en (26, 47) devient gris foncé. Les quatre Why généralisent encore le trajet le plus court au-delà de la recherche menée. A12 omet les six formes comparables.

## Limite commune

Sur 530ad61c, les dix retours gagnants situent le témoin dans l’animation et omettent la confirmation officielle du niveau présente auparavant. Conserver le texte antérieur jusqu’à vérification d’un rendu réunissant ces deux informations. La comparaison des champs textuels ne vérifie pas à elle seule le rendu du navigateur.

## Relecture après correction

Le [rejeu sur 5ac1cee0](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639498092/artifacts/16451449081) présente dix différences de texte parmi 138 comparaisons. Le constat de réussite du niveau est maintenant joint aux faits mesurés pour [SELE](reviews/SELE.json) A47, A70, A82, A96 et A117, ainsi que [RECR](reviews/RECR.json) A3, A32, A63, A89 et A134. À SELE A82, la progression officielle ne transforme pas les deux tronçons visibles en quatre. Le contrôle de la file de RECR conserve les doublons et l’ordre des survivants. Les neuf autres formulations écartées sur 530ad61c restent en orange.
