# RECR — delta natif d693 → eac52f

Date : 2026-12-10. Source actuellement évaluée : **`eac52f907d0e1985727129e0da75be1443ff4f21`**. Base de revue : `d693e56307b373918d39644c2491a4cbe6c23afd`.

## Résultat vérifié

Le rejeu depuis L1 a terminé **6 niveaux / 134 actions**, `[3,29,31,11,15,45]`. Traces et préfixes F sont exacts ; trace `4be4de76c6c24bedf078832d5615149b4a0558ee6783abaa817c8b349eaf6b04`. Les compteurs invalid/future/foreign/untraceable/missingWhy restent à zéro. Typecheck, tests et export ont réussi.

Run [`48487463707`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707), job `148951761401`, artefact `16373466549`, SHA-256 `ab481c64c16be5644ba07a6d1323d2aaf34de3372d4272389a482e523a207241`.

Les **27 Why attendus** sont les seuls textes composés modifiés : A1, A3, A4, A26, A32, A33, A34, A36, A38, A63, A64, A65, A67, A68, A70, A76, A78, A79, A81, A84, A89, A95, A115, A116, A124, A126 et A134. Les 134 commandes, faits capturés, preuves avant/après, textes hérités, Checks et listes d’alternatives Observed sont strictement identiques à d693. Les **375 champs inchangés** reportent leur revue par empreinte.

Le [delta intégral](recr-delta-eac52f.json) garde les 27 textes avant/après, faits et traces, tous les nouveaux offsets natifs et les 134 verdicts courants. Il se combine avec la [revue complète d693](recr-review.md) et son [JSON intégral](recr-actions-review.json). Aucun registre d’admission n’est modifié.

## Ce qui devient compréhensible

Les duels de la rencontre actuelle sont racontés dans l’ordre jusqu’au prochain retour de `duel_cursor` à zéro. Les répétitions ne sont regroupées que si elles gardent la même occurrence gagnante et les mêmes couleurs. Une pièce qui survit au premier duel peut ainsi être explicitement retirée plus loin ; une autre pièce de la même couleur garde sa propre position. Les retraits simultanés nomment les deux camps. Le conditionnel reste visible.

Le prochain renfort est ajouté lorsqu’il est unique dans les plans retenus. Lorsque plusieurs prochains renforts sont à égalité, le texte les présente explicitement comme des options, ce qui rétablit l’alternative de l’hérité.

### A3, L1 / action 3 — le relais du violet

**Ancien composé d693 :**
> The conditional model uses the visible legend and the order of the controlled queue. The current encounter at the room at pixel (43, 21) compares 3 controlled pieces and 2 opposing pieces. The current encounter is the last encounter of the visible route. The complete plan projects 1 remaining piece after the final encounter. The conditional model predicts the orange remaining piece after this comparison when the cyan controlled piece at pixel (41, 16) meets the orange opposing piece at pixel (44, 16) at the front of the queues.

**Composé natif eac52f :**
> The conditional model uses the visible legend and the order of the controlled queue. The current encounter at the room at pixel (43, 21) compares 3 controlled pieces and 2 opposing pieces. The current encounter is the last encounter of the visible route. The complete plan projects 1 remaining piece after the final encounter. The first comparisons would remove 2 cyan controlled pieces while the orange opposing piece at pixel (44, 16) would remain in the opposing queue. The following comparisons would remove 2 orange opposing pieces while the purple controlled piece at pixel (37, 16) would remain in the controlled queue.

`trace=[RIGHT,RIGHT,LEFT,LEFT]`, avec `enemy:0` conservé pendant la disparition des deux cyan, puis `ally:2` conservé pendant la suppression des deux orange. Le Check violette seule ne change pas. Les 20 frames gagnantes déjà relues ont exactement les mêmes empreintes.

### A63, L3 / action 31 — deux bleus différents

Le premier bleu situé au pixel (20,26) disparaît avec l’orange ; le bleu au pixel (18,26) élimine ensuite le jaune. Le nouveau Why ne fusionne pas ces deux occurrences de même couleur. Les références `ally:0`, `ally:1`, les positions initiales et `BOTH` puis `LEFT` proviennent directement des faits capturés.

### A134, L6 / action 45 — le gagnant provisoire disparaît

**Extrait d693 :**
> The conditional model predicts the blue remaining piece after this comparison when the blue controlled piece at pixel (9, 26) meets the yellow opposing piece at pixel (12, 26) at the front of the queues.

**Extrait natif eac52f :**
> The first comparisons would remove 3 yellow opposing pieces while the blue controlled piece at pixel (9, 26) would remain in the controlled queue. The following comparison would remove the blue controlled piece at pixel (9, 26) and the orange opposing piece at pixel (18, 26).

`trace=[LEFT,LEFT,LEFT,BOTH]`, `own=[1,0,2]`, `enemy=[2,2,2,1]` et `clarity.finalTypes=[0,2]`. La phrase explique désormais pourquoi le Check violet → cyan exclut le bleu. L’Observed composé reste orange : la simple fin officielle du niveau ne conserve pas cet ordre visible.

## Verdicts séparés

| Champ | Blanc proposé eac52f | Hérité conservé orange | Changement depuis d693 |
| --- | ---: | ---: | --- |
| Why | 107 | 27 | +21 : vingt engagements désormais reliés au résultat, et A116 avec ses prochaines options explicites. |
| Check | 121 | 13 | Aucun texte ni verdict changé. |
| Observed | 61 | 73 | Aucune alternative ni verdict changé. |

56 triplets sont proposés entièrement blancs. Les 38 Why du producteur propre sont maintenant admissibles sur les actions réellement relues. Ses 38 Observed restent orange. Les producteurs communs conservent leurs limites documentées : cession du plan vers l’exploration, pairs de formes, flashes localisés, lien au témoin Space, portée du modèle combiné et préparation A93 sans Check.

## Preuves visuelles reportées

Le run d’export [`48489912881`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48489912881), job `148957994418`, fournit les nouveaux offsets et empreintes. Les quatre contacts PNG des 16 mêmes actions et les dix planches d’animation A3/A74/A134 sont **identiques octet pour octet** aux PNG de d693 d’après leurs SHA-256. Les preuves avant/après des 134 actions sont également identiques. Les deux frames A5, déjà relues sur d693, n’ont pas été réexportées dans ce complément.

Les images restent sous [recr-visuals/RECR-A1-4.png](recr-visuals/RECR-A1-4.png), [RECR-A5-34.png](recr-visuals/RECR-A5-34.png), [RECR-A56-74.png](recr-visuals/RECR-A56-74.png) et [RECR-A75-134.png](recr-visuals/RECR-A75-134.png). Aucune nouvelle inspection visuelle de tous les plateaux n’est revendiquée.

## Note de ce périmètre, source eac52f

| Axe | /5 | Justification du delta |
| --- | ---: | --- |
| Clarté | 3,5 | Duels, occurrences et prochains renforts explicites ; les longues rencontres et retours génériques restent lourds. |
| Fidélité | 3,5 | Valeurs et incertitude préservées ; les réserves encore perdues concernent les producteurs communs inchangés. |
| Enchaînement | 3,0 | Le premier duel est relié aux survivants ; les replis et plusieurs retours restent à expliquer. |
| Preuves | 3,5 | La trace des duels sert directement la phrase ; les constats abstraits limitent encore la vérification du résultat. |
| Couverture décisive | 4,9 | 36/37 moments mécaniques + trois moments éditoriaux, soit 39/40 ; A93 reste sans Check. |

**Note dynamique eac52f : 3,7/5**, moyenne 3,68, pour les 134 actions relues. La note historique d693 reste 3,3/5. Les clauses ont maintenant 32 formes, contre 20 : ce changement ajoute des premières variantes et fait passer le dénominateur mécanique de 28 à 37. Il n’ajoute ni action jouée ni admission sémantique. Les moments éditoriaux A24/A91/A133 restent comptés.

Le score suit le [barème commun](../sic-choice-rationale-109/explainability-rubric.md). Il n’est pas appliqué aux autres jeux ni au candidat isolé SS07.

## Reprise et actions à ouvrir

Cette série RECR est terminée et vérifiée ; aucun nouveau rejeu n’est requis pour ces textes. Pour comparer les chaînes corrigées dans Playground, ouvrir la session RECR eac52f :

| A globale | Niveau / action du niveau | Point à vérifier |
| ---: | --- | --- |
| 3 | L1 / 3 | Les deux cyan tombent avant la victoire du violet. |
| 26 | L2 / 23 | Alternance des vainqueurs jusqu’au dernier violet. |
| 33 | L3 / 1 | Deux retraits simultanés des deux bleus et deux orange. |
| 63 | L3 / 31 | Deux occurrences bleues distinctes, dont la première disparaît. |
| 67 | L4 / 4 | Occurrences de même couleur distinguées par leur site. |
| 81 | L5 / 7 | Retraits et relais conduisant aux trois survivants immédiats. |
| 116 | L6 / 27 | Violet ou bleu comme prochain renfort, après le choix actuel. |
| 134 | L6 / 45 | Trois jaunes supprimés, puis bleu et orange retirés ensemble. |

**Prochaine action exacte :** rapprocher avec les autres lots les cas communs et tests de la revue d693, en conservant leurs champs orange ; poursuivre la revue native SS07 source a738. Le rapprochement des cinq lots précède toute admission commune, intégration main, campagne complète et publication.
