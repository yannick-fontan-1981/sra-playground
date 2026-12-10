# SELE et RECR · L’ordre visible après une action

La [revue de campagne 2](../campaign-2/restant.md) signalait que les nombres de pixels ne permettaient de reconnaître ni le relais sélectionné ni la file qui venait de changer. Les [tests](common-integration/route-observation.test.mjs) confrontent les décisions archivées à des retours synthétiques et à des contre-exemples. Le registre de campagne décide des admissions après relecture des retours natifs.

## SELE

[Décisions et chronologie](../sele-field-review-eac52f90.json) · [Référence native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420245596)

Sur 117 actions, le lecteur traite les décisions de configuration A37–117. Il distingue 20 sélections, 14 recherches de direction, 42 réglages et 5 lancements. Le point du relais vient de la liaison confirmée avec la commande. Prendre systématiquement le prochain relais de la route conduirait à décrire une autre pièce, notamment à A49–50.

| Actions | Critère de lecture du retour |
|---|---|
| A43 | La rotation mesurée sert à prévoir un alignement. L’aspect obtenu ne suffit pas pour écrire que la direction a été reconnue. |
| A44–46 | A44 déplace la sélection de (19, 29) à (45, 29). La direction reste ouverte. A45 change l’aspect sans lever ce doute. A46 retrouve une apparence mesurée qui correspond à la direction du récepteur en (45, 9). |
| A49–50 | La sélection du relais en (26, 38) fournit une orientation connue. Celle du relais en (53, 11) laisse la direction inconnue. |
| A68–69, A108 | À A68, le relais en (26, 14) doit encore tourner pour viser (47, 35). A69 retrouve la direction attendue. A108 retrouve celle du relais suivant en (46, 9). |
| A47, A70, A82, A96, A117 | Le récepteur doit changer après le signal et garder son nouvel aspect pendant deux images du même plateau. Les trajets visibles couvrent respectivement 2/2, 3/3, **2/4**, 5/5 et 5/5 tronçons. A82 laisse deux tronçons sans preuve, même avec le niveau validé. |

A1–36 restent hors de ce lecteur. A14 demande toujours une localisation du bref changement de l’animation si une autre mesure ne la fournit pas. Une commande différente, une autre révision du plateau, un réglage sans changement d’aspect ou une sélection qui contredit les liaisons antérieures rendent le certificat irrecevable.

## RECR

[Décisions et chronologie](../recr-actions-review.json) · [Référence native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419626606)

Les 38 décisions de rencontre se divisent en 16 résultats intermédiaires, 17 ajouts de renfort et 5 fins de niveau. La file se lit de l’avant vers l’arrière. La légende du plateau donne une couleur propre à chaque camp. Une permutation, un changement de couleur ou une différence de quota invalide le rapprochement avec la prévision.

- **A1–3.** A1 conserve deux pièces cyan et autorise un renfort. À A2 la pièce violette apparaît derrière elles, face à deux pièces orange. L’image gagnante à A3 montre une file opposée vide et une seule pièce violette du côté contrôlé.
- **A4, A25–26, A34–35.** A4 laisse violet puis bleu avec deux places disponibles. A25 présente quatre pièces face à cinq. A26 laisse une pièce violette et une place. À A34 il reste une place après le premier clic. A35 remplit la dernière et ouvre la salle suivante. Une place disponible et une file opposée visible appellent des retours différents.
- **A3, A32, A63, A89, A134.** Vérifier dans l’animation les survivants respectifs violet, violet puis bleu, bleu puis cyan, cyan puis trois violets, violet puis cyan. Le certificat identifie l’image et la salle. La seule validation officielle ne renseigne pas leur ordre.

Les 96 autres décisions dépendent d’autres lecteurs. A5 suppose un motif de retour à l’exploration capturé avant l’essai. A10 exige une comparaison des six autres formes. Les vérifications intermédiaires A73, A83 et A88 relèvent de la [préparation de configurations](motifs.md). A86 réfute la prévision, ce qui exclut le retour de confirmation.
