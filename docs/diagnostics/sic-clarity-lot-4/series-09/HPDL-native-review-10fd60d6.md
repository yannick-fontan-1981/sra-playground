# HPDL · les sorties de recoloration et le passage au lancement

La source [10fd60d6](https://github.com/yannick-fontan-1981/sra-playground/commit/10fd60d6b8b65ddd8c83035bea7b7991acaba6b0) termine les six niveaux depuis L1 en 54 actions. La [matrice complète](HPDL-native-review-10fd60d6.json.gz) donne les deux textes, les faits, la preuve et les trois verdicts de chaque action. Le [reçu précédent](HPDL-native-review-1bdb9353.md) reste la référence pour les mêmes 54 actions.

| Champ | Ancien blanc/orange | Nouveau blanc/orange | Champs modifiés relus | Nouveaux blancs proposés |
| --- | ---: | ---: | ---: | --- |
| Why | 25/29 | 35/19 | 54 | A3, A9, A16, A23, A25, A34, A35, A36, A49, A54 |
| Check | 33/21 | 38/16 | 48 | A25, A32, A35, A36, A49 |
| Observed | 0/54 | 0/54 | 0 | Aucun |

**3,8/5 sur A1–54.** La [grille du dépôt](../../sic-choice-rationale-109/explainability-rubric.md) donne un poids égal à chaque axe. Le blanc reste une proposition de relecture. Le registre de qualification et l’affichage n’ont pas changé.

| Axe | /5 | Justification |
| --- | ---: | --- |
| Clarté | 3,5 | Les deux positions du récepteur et du champ sont séparées. Les neuf réglages de sortie se distinguent des filtres. Deux noms de couleur restent trompeurs. |
| Fidélité | 3,5 | La prédiction distingue captures et recolorations, chacune comptée par opération. La comparaison avec une possibilité unique disparaît. Les identités des encres 9, 10 et 14 restent fragiles. |
| Enchaînement | 3,5 | A11→13 précise le nombre de clics encore utiles. A35→36 sépare le passage au jaune du violet visé. A54 explique le test avec Space. Les résultats génériques obligent encore à revenir au plateau. |
| Utilité des preuves | 3,5 | Les 48 changements et les six remplissages sont vérifiés sur les retours publics. Le composé ne réutilise pas le détail des mesures après le geste. |
| Couverture décisive | 5 | 19/19 moments complets au sens mécanique du reçu. |

## Actions à ouvrir dans Playground

La lettre A désigne l’action globale. La position locale recommence à un par niveau. Les six plages successives sont A1–3, A4–9, A10–16, A17–23, A24–34 et A35–54.

**L3 A11–13, locales 2–4.** À A11 l’héritage dit « It needs receiver 2 to use capacity 4. » Le composé localise le contrôle inférieur de R2. « Click should change the capacity at pixel (34, 22) from 1 slot to 2 slots. The planned setting requires 2 remaining changes after Click. » Le retour confirme deux places, puis trois et quatre au même point. Why et Check sont proposés blancs. Le compte des pixels dans Observed ne restitue ni la capacité obtenue ni la préservation des autres réglages.

**L5 A32–34, locales 9–11.** La cible finale et le clic présent appellent deux jugements différents. À A32, « The output color should change from cyan to red. » devient « Check whether the planned recoloring at pixel (59, 29) changes from cyan to red. » Le Check est proposé blanc. Le second champ de R6 change bien de 9 à 8 au point (59, 29). Le Why distingue la sortie mais désigne encore l’encre 14 finale par « light gray » au lieu du vert visible. Il reste orange. À A33, la même erreur atteint aussi le Check. A34 teste la configuration complète avec treize pièces.

**L6 A35–36, locales 1–2.** L’héritage dit « It needs receiver 1 to use output color purple. » Le composé explique le premier des deux gestes. « The modeled arrangement requires the selected receiver at pixel (10, 14) to produce purple. Click should change the planned recoloring at pixel (15, 13) from cyan to yellow. » Sur R1, au point (15, 13), le domaine [9, 11, 15] impose le jaune avant le violet. Les nombres de changements encore nécessaires sont 1 puis 0. Why et Check sont proposés blancs aux deux actions.

**L6 A39–40 et A44–45, locales 5–6 et 10–11.** Le filtre de R2 suit [10, 11, 9] et celui de R4 [15, 9, 10]. À A45, le Check « The color filter should change from cyan to cyan. » devient « Check whether the filter at pixel (9, 29) changes from cyan to cyan. » Les douze pixels modifiés à gauche de R4 passent de 9 à 10. La confusion entre les deux nuances persiste dans les deux versions. Les trois champs restent orange sur A45.

**L6 A52–54, locales 18–20.** Le filtre à (25, 45) passe par l’encre 14 avant le jaune. À A54, l’héritage dit « The model covers all 18 units with 6 captures and 2 color changes using the current settings. Launch tests that prediction. » Le composé rétablit le passage explicite au test. « The current settings match the modeled arrangement. The model predicts 6 captures and 2 recolorings for all 18 pieces. The launch with Space tests the prediction. » Why et Check sont proposés blancs. « SIC completed level 6. » perd les dix-huit unités marquées et la bande pleine retrouvées à l’index 236 sur 262 images. Observed reste orange.

## Preuves du changement et limites

Le [rejeu 48550738326](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550738326/job/149166737917) passe TypeScript, les tests ciblés et les quatre comparaisons avec F (trace, effets, préfixes de niveaux, budgets). L’artefact `16408635567` mesure 44 389 919 octets. Le SHA-256 du ZIP recalculé est `3de2b7c94e1c4c1f783b6878adaf24999925d88c80ebe4ee5401df1e3b78e067`.

Le module privé `src/sic/choice-window-coverage-rationale.ts` passe de `98025017069e937785deb0924fa722c39da06d91` à `6c1d460227d2b9d90c48ebf16173beabcef413b2`. L’appelant, la mesure géométrique et le rendu commun gardent les mêmes blobs. Les tests de `tests/sic-window-coverage-clarity.test.ts` opposent le filtre à la sortie de recoloration sur les mêmes valeurs. Ils vérifient également la cible, l’attente immédiate, la comparaison de coût et le rôle de Space.

Sur les 54 lignes, les commandes, les faits, les preuves, les références, les trois textes hérités et les observations publiques complètes sont identiques à 1bdb9353. La comparaison est directe, sans remplacement d’identifiant. Les empreintes des 324 textes et des 108 observations publiques ainsi que les positions et empreintes des lignes natives ont été vérifiées. Les 53 jonctions de retours restent continues. Les six planches de contrôle sont identiques après projection avec la palette publique. Les mesures sont répétées sur les 48 réglages et les six témoins animés. Les index de ces témoins sont 52, 124, 128, 132, 164 et 236, à partir de zéro.

Sur 162 champs, 102 ont changé et ont été relus en ordre. Les 60 autres conservent leur jugement après contrôle d’identité. Les Why orange sont A10, A14, A15, A19, A22, A24, A29, A30, A32, A33, A39, A40, A44, A45, A47, A48, A50, A52, A53. Les Check orange sont A10, A14, A15, A19, A22, A24, A30, A33, A40, A44, A45, A47, A48, A50, A52, A53. Les 54 Observed restent orange.

## Prochaine action commune

1. Distinguer les encres 9 et 10 dans `colorName` à A39–40 et A44–45. Contrôler la teinte verte de 14 sur A29–30, A32–33 et A52–53. Garder un exemple avec une seule nuance bleutée sur le contrôle, par exemple A7.
2. Rendre le récepteur, sa valeur constatée et la préservation des autres champs à partir de `verifiesEdit`. À A32, demander la sortie rouge et refuser une confirmation si un autre champ a bougé.
3. Rattacher le remplissage de la bande au témoin `resolutionCompletion` de A54. Retirer le témoin dans le test et vérifier que la progression officielle seule ne suffit pas pour annoncer la mesure visuelle.
