# Correctif E — but explicite et ordre exploratoire du contrôle de portée

Ce correctif répond à la revue du premier lot scope (`48838508`) : sa première formulation composée avait perdu le but général, pourtant clair dans l’hérité. Elle pouvait laisser le lecteur prendre la densité graphique pour une propriété qui prouverait le bon effet du contrôle. Cette perte de clarté empêche une admission.

## Changement précis

Les deux producteurs déclarent maintenant le but source `find_global_response_member` et la prémisse `one_member_causes_global_response`. Cette prémisse correspond au filtrage conditionnel des cellules possibles à partir des réponses locales et globales. Elle n’est pas transformée en loi universelle. Le compositeur refuse un autre but ou une autre prémisse au lieu de réutiliser cette explication.

Pour `scope.dense_probe`, le texte principal donne successivement :

1. l’hypothèse d’une cellule qui peut produire une réponse de toute la grille ;
2. le but de trouver cette cellule ;
3. le contrôle coloré, sa position et les cellules encore possibles dans son groupe ;
4. le fait que l’effet du contrôle est encore inconnu ;
5. la densité comme **règle d’ordre des essais**, avec le nombre réel de contrôles comparés et le départage stable s’il y a égalité.

Les quantités détaillées de pixels et de colonnes restent dans `selected.markPixels`, `selected.markColumns`, `selected.density` et dans les offres comparées. Elles ne forment plus un inventaire supplémentaire dans le paragraphe principal. Aucun texte ne prétend que la densité prouve un succès, une navigation ou un test de groupe déjà acquis.

L’attente garde séparément le changement de vue, la réponse locale et la réponse globale. Elle dit comment chacune conserve ou réduit les possibilités, sous l’hypothèse annoncée. Le résultat de la commande n’entre pas dans la raison capturée avant son exécution.

## Comparaisons exactes

Les textes hérités servent seulement à comparer la compréhension. Les raisons proviennent des faits source et des reçus antérieurs, jamais de ces textes. Les deux exemples et leurs faits sont conservés dans [`candidate-e-scope-dense-review.json`](candidate-e-scope-dense-review.json).

### DICO — action globale 1

**Hérité C**

> SIC is looking for the cell that could trigger a response across the board. The mark at row 4, column 17 is linked by color to a group containing 4 of 8 possible answers. SIC tries this mark first because it has the most filled pixels per column among the untested marks linked to groups that divide the possibilities.

**Premier composé E, rejeté pour clarté insuffisante**

> The selected cyan control at pixel (17, 4) shares the same color with a group containing 4 of 8 possible answer cells. SIC tests the unmeasured control first because the selected mark has the highest number of filled pixels per column among 6 untested controls. The selected mark has 22 filled pixels over 6 columns. The current test order resolves the tie.

**Composé corrigé**

> The current hypothesis is that 1 cell can produce a response from all 8 cells. SIC must find this cell. The selected cyan control at pixel (17, 4) shares the same color with a group containing 4 of 8 possible answer cells. The effect of this control is unknown. The current test order ranks this control first because its mark has the highest number of filled pixels per column among 6 untested controls. The current test order resolves the tie.

**Attente conservée**

> Check whether the click changes the visible group or the selected group responds. SIC keeps all 8 possible answer cells when the click changes the view. SIC keeps 4 possible answer cells within the selected group when the response reaches all 8 cells. SIC keeps 4 possible answer cells outside the selected group when the response stays within the selected group.

### LP85 — action globale 143

**Hérité C**

> SIC tries the control at column 7, row 7. This control’s visible group contains 2 of the 12 remaining candidates. Among untested controls tied to groups that could divide the candidates, this one has the most filled pixels per column. If it tests the group, either scope of response would leave at most 10 candidates.

**Premier composé E, rejeté pour clarté insuffisante**

> The selected blue control at pixel (7, 7) shares the same color with a group containing 2 of 12 possible answer cells. SIC tests the unmeasured control first because the selected mark has the highest number of filled pixels per column among 23 untested controls. The selected mark has 4 filled pixels over 2 columns. The current test order resolves the tie.

**Composé corrigé**

> The current hypothesis is that 1 cell can produce a response from all 12 cells. SIC must find this cell. The selected blue control at pixel (7, 7) shares the same color with a group containing 2 of 12 possible answer cells. The effect of this control is unknown. The current test order ranks this control first because its mark has the highest number of filled pixels per column among 23 untested controls. The current test order resolves the tie.

**Attente conservée**

> Check whether the click changes the visible group or the selected group responds. SIC keeps all 12 possible answer cells when the click changes the view. SIC keeps 2 possible answer cells within the selected group when the response reaches all 12 cells. SIC keeps 10 possible answer cells outside the selected group when the response stays within the selected group.

## Validation et limites

- Les 141 observations publiques du lot scope retrouvent les mêmes commandes et choix natifs.
- Les huit tests source passent avec la grammaire E. Ils couvrent notamment le pixel qui change réellement le choix par densité, la suppression d’un reçu appris, une prémisse différente refusée, un reçu futur refusé et les transferts de position/couleur.
- Un nouveau test protège la présence du but conditionnel dans le texte principal et le statut inconnu du contrôle pour les deux producteurs. Il ne constitue pas une qualification par format.
- La grammaire E `be/content`, articles `this/its`, temps `must` et état `unknown` est requise. Ce patch **ne modifie pas `reasoning-english.ts`** et n’écrase donc pas la grammaire FT09 finale.
- Les raisons, attentes et résultats restent à admettre séparément après revue native E. Aucun registre de qualification n’est modifié ; l’orange reste un repli tant que cette revue manque.

Cette correction améliore la compréhension de la question posée, de la région visée et de l’ordre des essais. Elle ne termine pas à elle seule la qualification des 48 mesures par densité du corpus scope (25 dans le premier producteur, 23 dans le second), ni celle des 141 décisions de ce lot.

Fichiers source modifiés : `choice-scope-rationale.ts`, `subset-experiment.ts`, `learn-scope-effects.ts`. Vérification : `sic-scope-choice-rationale.test.ts`. Les deux documents de ce correctif complètent le rapport de premier lot, qui reste conservé comme point d’étape historique.

Révision lors de l’intégration : les conséquences conditionnelles ont SIC pour sujet (« SIC keeps… »), car c’est le moteur qui conserve les possibilités sous l’hypothèse annoncée. Les faits et les choix restent inchangés. Le JSON précise la source combinée modifiée ; ce document reste une proposition avant gel et rejeu natif.
