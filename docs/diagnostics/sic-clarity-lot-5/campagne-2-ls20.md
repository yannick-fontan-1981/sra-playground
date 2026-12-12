# LS20 · Le transfert, le détour et le dernier mouvement disponible

Relecture du niveau 7 sur le reçu natif [48645959230](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230), artefact 16457920248, source `79486372`. Les positions sont des pixels (colonne, ligne) comptés à partir de 1. Les propositions ci-dessous comparent le texte antérieur de `fields.json` aux mesures et aux phrases recomposées depuis les retours publics. Le registre de la campagne donne la décision finale après contrôle dans le panneau.

## A294 à A296 · Le départ précède l’entrée

La pièce termine A294 en (35, 21). À A295, le Why appelle à explorer la bande en (40, 21). Le Check demande de mesurer l’arrivée, les nouvelles cases et le motif. Aucun des deux ne dispose encore de l’arrivée.

Le précédent Observed composé confondait l’entrée avec le départ. L’hérité gardait la connexion et une case de sol, mais omettait le départ. Sur les 17 images, la pièce entre en (40, 21) aux images 1 et 2. Sa ligne passe par 22, 25, 31, 37 et 40. L’arrivée en (40, 41) se voit dès l’image 8. Le retour complet montre 18 nouvelles cases, dont du sol en (50, 31), et une sortie rouge possible en (30, 51). Le motif affiché reste identique. La réserve passe de 13 à 12. La position d’A296 est bien (40, 41).

**Observed proposé à A295** — « Frame 1 showed that the piece moved from pixel (35, 21) to the band at pixel (40, 21). The transfer carried the piece to pixel (40, 41). SIC can use this connection on a later route. » La suite précise les cases, la sortie, le motif et la réserve. Le texte exige une pièce unique, un premier déplacement compatible avec la commande et une arrivée sur l’axe du transfert. La mesure du nouveau sol reprend les cases visibles de la carte. Aucun chemin de résolution ne change.

**Champs maintenus en orange à A294 et A296** — Les deux Why candidats réduisent à tort la route à une arrivée choisie et à un nombre de cases. Les Check n’ont pas de composition. Les Observed perdent les cases révélées et la réserve.

## A345 à A364 · Suivre la route sans promettre un rapprochement

À A345, le contact change le vert en rouge. La forme conserve son orientation. A346 se rapproche de la position projetée de la station. À A347, la commande Up augmente au contraire la distance à (55, 36). Le motif exige encore deux contacts si la rotation d’A8 se reproduit. Le choix cite directement ce retour et la cible révélée à A295.

**Why proposé à A347** — « Up should move the piece from pixel (10, 36) to pixel (10, 31). This step follows the route to the predicted position of the moving station at pixel (55, 36). » Le trajet demande 19 mouvements avec 14 disponibles. La recharge en (55, 51) explique la projection de 16 mouvements disponibles à l’arrivée. Le Check et l’Observed déjà blancs gardent leur texte. Le choix de formulation compare les distances rectilignes avant et après le pas prévu.

| Gestes | Why | Check | Observed |
| --- | --- | --- | --- |
| A348–354 | A348 et A353 poursuivent le détour. Les pas à droite réduisent la distance. Le projet passe de 18 à 12 mouvements. | Distinguer les positions de (10, 26) à (35, 21), le motif rouge, la carte et la réserve. | Le motif reste rouge et identique. La réserve passe de 13 à 6 en sept pas. |
| A355 | La connexion d’A295 coïncide avec l’entrée, l’arrivée et la référence conservées. Le geste Right atteint l’entrée. | Vérifier l’arrivée en (40, 41) et le motif, sans présumer la rotation. | Les 17 images répètent le transfert. L’arrivée concorde avec la mesure antérieure. Il reste cinq mouvements. |
| A356–359 | Droite deux fois puis bas deux fois. Les deux derniers pas éloignent de la station pour atteindre le voisinage de la recharge. | Distinguer les quatre destinations et les contrôles du motif, de la carte et de la réserve. | La pièce atteint (50, 51) avec le motif intact et un seul mouvement disponible. |
| A360 | Le dernier mouvement atteint une recharge encore disponible. Six gestes restent prévus, recharge comprise. | Vérifier (55, 51), l’augmentation de la réserve et la disparition de la recharge. | Le compteur monte de 1 à 21. La pièce recouvre la case. Le texte ne conclut pas à la disparition du dessin sous la pièce. |
| A361–364 | Le pas gauche quitte la recharge avant trois pas vers le haut. Le premier éloigne de la station. Les suivants rapprochent. | Chaque position attendue reste distincte de la station projetée. | La pièce arrive en (50, 36) avec 17 mouvements et le même motif. Aucun contact annoncé prématurément. |

Les trois champs d’A348 à A364 sont proposés séparément. Le Why ajoute le geste, la couleur et la prévision de position. Le Check distingue le motif des mesures de position et de réserve, avec un contrôle propre à la recharge. L’Observed donne la variation du compteur et la couleur vérifiées sur le même retour. Cela représente **53 propositions supplémentaires** avec A295 et A347. Les 19 champs déjà blancs sont à préserver. Les deux voisins A294 et A296 et les dix-sept gestes A348–364 élargissent l’échantillon de 7 à 26 décisions sur 393.

## Limite de lecture

Estimation partielle proposée de **4,0/5** si le panneau confirme la série. Le gain vient du lien entre la découverte et son réemploi et de la distinction entre le détour et la rotation. Les rappels du plan répètent encore plusieurs phrases. Aux essais A365 et A366, le motif ne tourne pas malgré la position prévue. La prochaine lecture doit expliciter la révision de cette prévision et distinguer un contact manqué d’une rotation démentie. La lecture détaillée porte toujours sur deux niveaux.

Les neuf tests de `tests/sic-fog-glyph-clarity.test.ts` passent localement. Ils couvrent le détour, une référence absente ou contradictoire, une entrée ambiguë ou tardive, une arrivée incompatible et une recharge déjà utilisée ou sans hausse mesurée.
