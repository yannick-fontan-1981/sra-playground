# KEYD — Pourquoi garder, déposer ou reprendre un objet

Le [run 48550003121](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550003121) a produit le [reçu de 153 commandes](../native-73aa8ed0/KEYD-receipt.json) sur `73aa8ed06f3bfdcf2d64e071d6ae750c8faf2817`. Les [six préfixes, les traces et les limites](../native-73aa8ed0/KEYD-route-comparison.json) concordent avec F, sans récupération.

Le [catalogue](KEYD-editorial-73aa8ed0.json) rattache les 459 comparaisons à la [preuve native](../native-73aa8ed0/KEYD-source-proof.json.gz). **91 champs admis, 368 orange et aucun triplet admis.** Seuls les Why d’A6 et A66 passent. Les 89 Check admis comprennent 81 pas avec position et jauge, ainsi qu’A5, A8, A19, A24, A38, A105, A117 et A118. Les 153 Observed restent orange.

| Niveau | Actions | Why admis | Check admis | Décision à suivre |
| --- | --- | ---: | ---: | --- |
| 1 | A1–34 | 1 | 4 | A4 atteint la forme cyan. Space la fait entrer dans l’inventaire à A5. Le passage la consomme à A8. Après la recharge A19, A24 teste la même commande sur l’objet orange. |
| 2 | A35–40 | 0 | 1 | L’emplacement est masqué. A38 vérifie que l’objet orange mémorisé permet de franchir la porte. A39 et A40 rejoignent la sortie. |
| 3 | A41–70 | 1 | 22 | A54 dépose l’objet cyan pour libérer l’unique place. A60 consomme le jaune, A62 reprend le cyan et A66 ouvre la dernière porte. |
| 4 | A71–96 | 0 | 20 | Deux objets blancs au sol ont des silhouettes distinctes. Dans l’inventaire, le premier devient jaune à A73 et le second orange à A88. |
| 5 | A97–122 | 0 | 22 | A105 conserve le jaune dans la première case. A114 charge l’orange dans la seconde. A117 consomme l’orange. A118 réutilise le jaune. |
| 6 | A123–153 | 0 | 20 | A127 dépose le jaune. À A132 l’orange disparaît contre la prévision. A133–135 permettent de reprendre le jaune. Après A139, A143 libère la place pour le bleu qui permet de passer à A152. |

## Quand le lecteur risque de perdre le fil

**A1–8.** Right puis Down rapprochent la pièce de l’objet cyan en ligne 4, colonne 4. Dans le Why initial, la position de l’objet revient trois fois avant que le lecteur puisse distinguer l’approche du test de prise. Le Check d’A5 précise la forme à retrouver dans l’inventaire. A6 nomme ensuite l’objet effectivement acquis et situe son emploi possible en ligne 2, colonne 5. Les trois mouvements restants sont conservés. A7 en perd le décompte. À A8, le Check distingue l’entrée dans le passage et la disparition de l’objet dans la case centrée sur le pixel (46, 60). Le retour composé se limite à 40 pixels modifiés et à une confirmation générale.

**A19, A51, A81, A107 et A141.** La jauge commence au pixel (17, 63). À A19, on ignore encore la valeur qui suivra le contact. Le Check ajoute à la position du porteur la direction de la variation et sa valeur de départ.

> Check whether the controlled piece reaches row 6, column 4 and the reserve at pixel (17, 63) increases from 3 commands.

Les pixels montrent le passage de 3 à 20. Les autres recharges ont une prévision chiffrée dans `choice.facts.afterEnergy`. Le Check composé perd cette valeur, utile pour comprendre la suite.

| Action | Avant | Prévision | Mesure après | Commandes encore prévues |
| --- | ---: | ---: | ---: | ---: |
| A51 | 4 | 21 | 21 | 19 |
| A81 | 4 | 21 | 19 | 15 |
| A107 | 5 | 22 | 18 | 15 |
| A141 | 3 | 20 | 16 | 12 |

La hausse suffit au contrôle physique de [verifyInventoryReturn](../../../../src/sic/inventory-route-observation.ts). Une différence avec le montant prévu conduit [le moteur](../../../../src/sic/inventory-access.ts) à écarter la suite précalculée. A82, A108 et A142 repartent de 19, 18 et 16. « The return supported the prediction » laisserait croire que le montant prévu a été atteint.

**A20–24 et A35–40.** A20–23 préparent la prise. La phrase candidate attribue le transfert précédent à la commande sélectionnée, alors que les gestes sont Right, Right, Down et Down. C’est Space à A24 qui reprend la commande d’A5. À l’entrée du niveau suivant, le contenu de la case est caché par une zone violette. Le Check d’A38 désigne l’orange comme un souvenir et localise la case à surveiller. L’entrée en ligne 7, colonne 8 et le retour de la case vide confirment le passage. A39 et A40 continuent pourtant à présenter cette porte comme fermée dans le Why.

**A60 et A66.** Le même raisonnement apparent a deux portées différentes. A60 ouvre une porte avec le jaune. Pour poursuivre jusqu’à la sortie, il faut encore redescendre, reprendre le cyan déposé à A54 et revenir vers la porte du haut. L’hérité se limite utilement à la prochaine partie du trajet. À A66, le cyan figure dans la case depuis A62. Son emploi en ligne 2, colonne 6 peut ouvrir le reste de la route. Le Why admis indique la bonne porte, le bon objet et le coût de 7 à 6 unités. Le Check reste orange car il répète la position dans une longue phrase qui rend la disparition de l’objet plus difficile à suivre.

**A79, A95 et A105–118.** A79 et A95 demandent de chercher du blanc dans l’inventaire. Les cases montrent respectivement du jaune et de l’orange. À A105, A117 et A118, la distinction visuelle est juste et décisive. Les Check situent le jaune dans la première case au pixel (46, 61) et l’orange dans la seconde en (53, 61). L’orange disparaît à A117, le jaune reste disponible pour A118. Le Why d’A118 devrait rappeler le maintien observé à A105. « The earlier return supported the retained object » laisse au lecteur le soin de retrouver cet événement.

**A126–151.** Huit contrôles natifs sont négatifs. À A126, A131, A134, A137, A147, A149 et A151, la pièce arrive pourtant à la case prévue, la réserve a la valeur attendue et les pixels de l’emplacement restent identiques. Le Check de chaque pas est vérifiable. Le candidat Observed évoque une contradiction sans isoler le désaccord. Ces preuves ne permettent pas d’attribuer ces sept verdicts à un échec du mouvement.

À **A132**, le porteur atteint la ligne 4, colonne 6 avec 11 unités. La prévision conserve l’objet orange, mais la zone violette disparaît. Le reçu donne `inventory_key_consumed_after_unlock`. Le prochain jalon prévu était un dépôt. La case déjà libre permet de viser directement le jaune, laissé en ligne 6, colonne 6 à A127. A133 engage ce retour. Dire seulement que la route a besoin de l’objet suivant efface la raison du changement de plan.

## Vérifications et note

Les 306 empreintes des observations publiques et les 152 raccords concordent. Les positions du porteur, les segments de la jauge et les états des cases ont été confrontés aux matrices. Aux six sorties, la première image de l’animation montre le porteur sur la case visée. Les 153 choix se recomposent depuis les faits conservés. Ces vérifications portent sur les reçus natifs.

**2,7/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **2** pour les phrases qui répètent les coordonnées et mêlent constat et instruction. Fidélité **2,5** pour les bonnes prévisions de déplacement, limitées par la confusion entre approche et transfert, les teintes et les montants de recharge. Enchaînement **1,5** car la conservation et la perte d’un objet restent difficiles à relier au choix suivant. Preuves **2,5** pour les ancrages utiles de la jauge et des cases, peu exploités après chaque commande. Couverture candidate **5**, soit 41/41 moments distincts après réunion des bornes des six niveaux, des premières occurrences de 28 variantes de Why et des huit désaccords. Le contrôle s’étend à 86/86 en incluant les prises, dépôts, franchissements et recharges ainsi que le geste suivant lorsqu’il existe. La note F de 2,0/5 reste liée à ses deux échantillons historiques.

**Suite exacte** — Reprendre A132–133 pour relier la place libérée au dépôt devenu inutile. Distinguer ensuite à A81, A107 et A141 la hausse attendue, le montant projeté et la mesure qui sert au nouveau plan. Vérifier séparément le motif des sept désaccords de marche avant de les présenter comme des contradictions physiques.
