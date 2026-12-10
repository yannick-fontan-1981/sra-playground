# HOLE — De l’exemple au clic de coloriage

Le [run 48474411488](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48474411488) a produit le [reçu](../native-1cbf184b/HOLE-receipt.json) sur `1cbf184b1993db969491a811fd242a7ecadd962f`. Les [six préfixes et la trace](../native-1cbf184b/HOLE-route-comparison.json) correspondent à F. Les 78 commandes se suivent depuis L1 sans récupération.

Le [catalogue](HOLE-editorial-1cbf184b.json) relie les 234 paires exactes à la [preuve native](../native-1cbf184b/HOLE-source-proof.json.gz). **141 champs admis, 93 orange et aucun triplet admis.** Les 78 Observed restent orange.

| Niveau | Actions | Why admis | Check admis | Décision à suivre |
| --- | --- | ---: | ---: | --- |
| 1 | A1–5 | 3 | 5 | A1 sélectionne le bleu. A2 et A3 l’appliquent à deux formes sans espace fermé. A4 prépare le cyan pour la forme à un trou. |
| 2 | A6–11 | 4 | 6 | Le nombre de trous détermine successivement le bleu, le vert et le jaune. |
| 3 | A12–21 | 6 | 10 | Les quatre contours passent avant le fond. Le troisième trou du dernier contour reste visible malgré la coupure à droite. |
| 4 | A22–30 | 7 | 9 | Le rouge est déjà actif. A22 peint directement. Les quatre autres contours exigent chacun un changement de couleur. |
| 5 | A31–51 | 17 | 20 | A31 teste le cadre vert. A32 revient au rouge pour le premier des six contours. Après le fond, A46–51 réutilisent le vert dans les poches. |
| 6 | A52–78 | 27 | 27 | A52 réutilise le rouge. A54–58 appliquent le jaune à cinq formes. A67 et A78 montrent deux effets collectifs. |

## Cas décisifs

**A1–3.** L’hérité associait la région et l’exemple à zéro espace fermé. Le Why ajoute les deux emplacements, la priorité aux trois contours, la couleur rouge actuellement sélectionnée et la nécessité de choisir le bleu. Le **Check admis** explique ce qui doit changer maintenant.

> Check whether the selection border marks the blue swatch at pixel (21, 59). Check whether the field at pixel (7, 1) stays unchanged.

Le cadre blanc passe du rouge au bleu. Les 44 pixels changés sont ceux des deux cadres. Le terrain reste intact. Le candidat Observed perd ces deux faits. À A2 le clic vise (19, 15), membre de la même région que le point (13, 13) d’A1. A3 peint une autre région sans changer de couleur.

**A18–19 et A42–43.** Les quatre Why conservent l’incertitude du contour complet mais l’expression “touches the edge of the field at pixel (7, 1)” risque de faire chercher le contact à l’origine du terrain. La pièce touche en réalité le bord droit au niveau 3 et le bord inférieur au niveau 5. À A43, le contour visible contient cinq espaces fermés. C’est le dernier contour parmi huit régions inachevées. La formulation répétée rend ce lien difficile à repérer. Le Check localise correctement le magenta en (9, 48). La palette native confirme `#E53AA3` pour le magenta, `#1E93FF` pour le bleu et `#88D8F1` pour le cyan.

**A31.** Le clic d’A27 sert de témoin. La bordure passe de la pastille rouge à la verte. Les trois candidats désignent une silhouette par un « pixel » à la ligne 60,5. C’est le centre de la bordure. L’ancienne mention de pièces comparables est elle-même fragile puisque `preview.peers=[]`. Aucun des trois champs ne passe.

**A67 et A78.** Les Check protègent les régions dont l’exemple impose une autre couleur. Cette restriction permet de vérifier un effet collectif sans le prédire. À A67, les 42 pixels de la poche cliquée et les 13 de l’autre poche virent au vert. À A78, cinq régions restent inachevées avant le clic sur (18, 36). Les neuf pixels ciblés et les 68 autres pixels des quatre poches deviennent jaunes dans la première image gagnante. La légende reste intacte. Le candidat “SIC completed level 6.” ne permet pas de comprendre comment cinq régions ont disparu du décompte en un geste.

**Accord à corriger.** A4–5, A10–11, A20–21, A29–30 et A51 disent “1 unfinished region needs the matching colors of their examples.” Il reste une région, une couleur et un exemple. Les neuf Why restent orange.

## Portée des vérifications

Les 156 observations ont été comparées par empreintes et les 77 raccords vérifiés. Les couleurs et bordures des sept pastilles, les coordonnées de clic et les cellules de chaque région ont été contrôlées sur les matrices publiques. Les masques de contours, les espaces fermés ayant une couleur sélectionnable dans la légende et les fonds effectivement visés permettent de retrouver les décomptes de régions et les priorités avant chaque commande de coloriage. Les deux effets collectifs ont été vérifiés par différence des masques. Sur les six premières images gagnantes, les régions ainsi mesurées ont leurs couleurs et la légende est conservée. Le producteur du lot recompose 77 choix. A31 conserve le rendu des clauses capturées. L’installation isolée du catalogue porte sur les données, sans contrôle navigateur.

**3,6/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **3**, les lieux sont précis mais répétitifs. Fidélité **4**, les couleurs, choix et nombres sont justes avec les réserves sur les bords et les centres. Enchaînement **2,5**, les retours n’expliquent ni les cadres ni les diminutions de plusieurs régions. Preuves **3,5**, les coordonnées et les masques sont utiles mais les constats physiques disparaissent. Couverture candidate **5**, soit 18/18 moments mécaniques avec neuf variantes de Why et les bornes, puis 64/64 en ajoutant chaque sélection de couleur et l’action suivante, A67–68 et A78. La note F de 2,1/5 reste historique.

**Suite exacte** — Corriger l’accord du dernier élément puis localiser le bord réellement touché. Reprendre les retours de A1, A31, A67 et A78 pour séparer sélection, déplacement de la bordure, coloriage simple et coloriage collectif.
