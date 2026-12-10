# SNAR · Pourquoi tourner après avoir attendu ?

**4,1/5 sur les six niveaux de `8216c070312c77c6eb4ed8a8881638178767f7b7`.** Parmi les 489 champs comparés à [65c45cd3](snar-review-65c45cd3.md), seul le Why de A105 change. Il explique pourquoi SIC part à droite après avoir attendu devant la case du haut. Toutes les commandes restent identiques à F.

[Delta par action, preuves, anglais et avis distincts](snar-delta-8216c070.json) · [Comparaisons antérieures réutilisées à texte identique](snar-field-review-65c45cd3.json) · [Rejeu depuis L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768/job/149160137432) · [Reçu 16408142183](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768/artifacts/16408142183)

## Ouvrir SNAR dans Playground

A désigne l’action globale. Le numéro entre parenthèses repart de 1 dans le niveau.

| Niveau 5 | Geste | Où regarder et ce qui change |
| --- | --- | --- |
| A103 (4) | Up | La pièce reste ligne 8, colonne 6. Un autre motif bouge. Le contrôle de l’entrée juste au-dessus échoue. |
| A104 (5) | Space | L’obstacle occupe toujours la ligne 7, colonne 6. La pièce reste sur place et le passage à sa droite s’ouvre. La réserve passe de 3 à 2. Le contrôle de l’attente reste indéterminé. |
| A105 (6) | Right | Le trajet recalculé commence par le passage ouvert, ligne 8, colonne 7. Il reste 15 déplacements, dont 7 cases à vérifier. Le retour confirme l’arrivée de la pièce. |
| A106 (7) | Right | La pièce gagne la colonne 8. La mention de l’ouverture après Space a expiré. |
| A113–A115 (14–16) | Space, Space, Down | À la seconde attente de cet extrait, l’obstacle quitte la ligne 7, colonne 12. La cible reste la même pour Down. Aucune nouvelle porte n’est annoncée. |
| A123 (24) | Left | Ici une patrouille occupe réellement l’autre option, ligne 7, colonne 14. Le détour commence ligne 8, colonne 13. |

En niveau 6, **A149 (15), Down** fournit le second témoin de détour. Un obstacle est relevé et projeté sur l’autre passage, ligne 7, colonne 10. L’entrée choisie est ligne 9, colonne 10.

## A105, champ par champ

**Why · avis favorable.** L’hérité disait « The known opening at row 8, column 7 brings the piece closer to the exit. » La composition précédente commençait par « No observed obstacle occupies the next crossing at row 8, column 7. » Le lecteur devait retrouver seul le rapport avec Space. Deux phrases précèdent désormais ce même contrôle.

> The earlier crossing at row 7, column 6 remains occupied, but the passage at row 8, column 7 opened after Space. The route with the lowest cost begins with Right.

La première phrase s’appuie sur les deux références de `facts.waitOpening` et les mesures disponibles **avant** Right. L’origine [5,7] ne bouge pas. La case [5,6] est occupée aux deux lectures. Sur la grille de 15 colonnes, la porte 111, soit [6,7], sort de `last.closedDoors`. Dans les deux lignes de pixels y=40 et 41, ses bords x=26 et 29 passent de 4 à 12. La mémoire de terrain seule indiquait déjà `free` avant l’ouverture.

La seconde phrase suit le calcul de `route` sur la nouvelle carte, puis le premier pas conservé par `chooseTimed`. Le coût inclut l’état des portes et l’incertitude des cases. Les coûts 30 et 25 appartiennent à deux cartes successives. Rien ne prouve que la porte explique seule le classement. À A105, `obstacleGate.checked` contient uniquement [6,7] et `avoidedGate` est nul. Aucun rejet direct de Up n’est attribué à ce contrôle.

**Check · avis favorable inchangé.** « Check that the piece reaches row 8, column 7 and the next part of the route stays open. » devient « Check whether the controlled piece reaches the cell at row 8, column 7. Check whether the following cells of the route remain open. Compare the following cells of the route with the recorded map. » Les deux vérifications sont conservées et la carte donne le point de comparaison.

**Observed · garder l’hérité orange.** « The piece reached the projected tile. » conserve le constat physique. Les deux candidats « 654 pixels changed. » et l’autre possibilité « The return supported the prediction after Right. » ne l’expriment pas. Chaque candidat est évalué seul. Le retour `observed_grid_step` et le départ de A106 confirment l’arrivée [6,7].

## Étendue de la vérification

- Typage réussi et 297 tests réussis. Rejeu depuis L1, 163 actions réparties en 16, 24, 23, 36, 35 et 29. Trace F `40b06f85374db265048d2038dc306694100f2092255abc2059fea4e09f79169b`.
- Les 163 choix correspondent aux choix conservés avant exécution, avec leurs preuves déjà connues. Les 163 paires publiques, les cadrages conservés et les 2 276 images de retour sont identiques à 65c45cd3. Huit paires ont été revues directement ici. Les revues antérieures portent le total distinct à 89 paires dont 84 moments décisifs, 62 automatiques et 22 éditoriaux. Cette vérification porte sur les reçus et les images extraites.
- 163 Why et 163 Check proposés au blanc. 163 Observed hérités restent orange. Aucun changement de registre. La qualification commune des 163 actions reste ouverte.
- [Barème](../sic-choice-rationale-109/explainability-rubric.md). Clarté 3,5, fidélité 4,5, continuité 3,5, preuves 4, couverture 5. La fidélité et la continuité progressent chacune de 0,5 grâce à la transition retrouvée. La répétition des coordonnées et les constats génériques limitent encore la lecture.

**Prochaine action commune.** Tester Observed en L5 A103 à A106 contre le retour acquis de chaque geste, puis A114 et A115 sans changement de cible. Préserver la pièce immobile, la réserve, la porte qui s’ouvre et l’arrivée selon l’action. Pour la grammaire, tester un seul ancrage des trois contrôles en A105 et A115 tout en gardant distinctes les deux cases de A123. Rejouer depuis L1 après modification.
