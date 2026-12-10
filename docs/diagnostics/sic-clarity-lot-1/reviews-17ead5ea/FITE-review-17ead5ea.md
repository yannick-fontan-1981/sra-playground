# FITE — survivre jusqu’à la dernière marque

[Catalogue des 192 comparaisons](FITE-editorial-17ead5ea.json) sur les 64 actions du [run 48473060324](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48473060324), source `17ead5ea26d49f15c37a1e45d2ae9bf143feacda`. **46 champs passent, 146 restent orange.** Chaque verdict concerne les textes exacts du même geste.

| Niveau | Actions | Why admis | Check admis | Observed admis |
| --- | --- | ---: | ---: | ---: |
| L1 | A1–A12 | 0 | 2 | 0 |
| L2 | A13–A32 | 0 | 0 | 0 |
| L3 | A33–A38 | 2 | 6 | 0 |
| L4 | A39–A47 | 4 | 9 | 0 |
| L5 | A48–A57 | 3 | 10 | 0 |
| L6 | A58–A64 | 3 | 7 | 0 |
| **Total** | **64** | **12** | **34** | **0** |

## Lecture chronologique

**L1.** Les essais A1–A4 cherchent quelle forme bouge. Le candidat privilégie l’ordre des entrées. Le premier déplacement en rapproche deux. Les Checks A5–A6 situent séparément les deux arrivées et demandent de vérifier quatre puis deux pas d’écart. Les Why perdent la raison de répéter Right, les Observed ne suivent qu’un motif. À A9–A11, « 1 test equals 1 test » omet les deux directions comparées. La conclusion de A12 omet le déplacement et le dernier marqueur.

**L2.** A13–A32 évoquent huit ouvertures possibles. Répéter trois fois les mêmes termes allonge Check et rend plus difficile le suivi d’une pièce. Les égalités de compte laissent souvent la direction concurrente anonyme. À A28, le chevauchement dans l’animation ne suffit pas à établir le rôle de l’ouverture. À A32, la progression officielle ne dit plus où regarder.

**L3.** A33 écarte le rival le plus proche de trois pas avec Down, contre un avec Left, dans la projection à positions adverses fixes. À A34, la case immédiatement moins exposée mène à une impasse. La formule « compares 4 moves » perd la limite « up to » et le lecteur ignore ce qui rend Right préférable. Le même défaut apparaît à A43 et A61.

**L4.** Les contrôles A44–A46 sont des attentes fidèles, leurs retours les contredisent. Les coordonnées suivantes commencent à 1.

| Action | Case attendue (ligne, colonne) | Case mesurée | Tours restants confirmés |
| --- | --- | --- | ---: |
| A44 | (3, 3) | (3, 4) | 3 |
| A45 | (3, 5) | (3, 6) | 2 |
| A46 | (4, 6) | (5, 6) | 1 |

Chaque position mesurée devient le départ réel du geste suivant. « The return contradicted the prediction » ne permet pas de comprendre ce qui a échoué et ce qui tient encore. A47 termine officiellement. À l’image 69 du retour, la dernière marque est achevée, mais la pièce se trouve en (5, 4), une colonne au-delà de (5, 5). La victoire ne valide donc pas cette prévision.

**L5.** A50 et A52 laissent le rival le plus proche à trois pas dans les deux options. La différence d’exposition tient aux autres adversaires. A51 accepte une case initialement plus exposée pour la suite. Les Why ne rendent pas ces différences lisibles. Les trois dernières cases sont imposées par le voisinage disponible.

**L6.** A60 et A61 laissent encore une égalité de distance à expliquer. A64 précise enfin le choix du dernier tour. En gardant les positions rivales actuelles, Right conduit en (6, 5), à deux pas de (6, 7). Down conduirait en (7, 4), à un pas de (7, 3). Le Check situe départ, arrivée et dernière marque. À l’image 64 du retour, la pièce et le marqueur sont tous deux confirmés. Le résultat composé ne conserve que la fin du niveau.

## Contrôles et note

Les [preuves](../native-17ead5ea/FITE-source-proof.json.gz) permettent de vérifier les 128 empreintes publiques et les 63 jonctions ainsi que les 192 empreintes de textes. La recomposition native porte sur 56 choix. Les huit essais génériques A1–A4 et A9–A12 sont des clauses capturées. Les coûts immédiats et leurs continuations ont été recalculés pour les 70 options de A33–A64 avec les positions, cases libres, limites de profondeur et pénalités retenues. Les marqueurs et positions ont été lus dans les pixels publics. Les images sont numérotées à partir de 1. Ce contrôle ne couvre pas visuellement toutes les animations.

**Note dynamique de 3,2/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté 2,5 pour les contrôles localisés et les répétitions des deux premiers niveaux. Fidélité 3 pour les projections physiques et la limite de profondeur mal exprimée. Enchaînement 2 pour les changements de mécanisme et les refus opaques. Preuves 3,5 pour les calculs vérifiables et les retours insuffisamment exploités. Couverture candidate 5 sur 29 moments mécaniques et 27 compléments de lecture. Aucun triplet intégralement admis. La note F de 2,0 sur trois exemples reste intacte.

**Suite exacte.** Ouvrir A5, A28, A44–A47 et A64 dans le viewer. Au prochain passage sur les producteurs, distinguer les deux contrôles indépendants après un déplacement et situer les impasses avant de comparer les distances.
