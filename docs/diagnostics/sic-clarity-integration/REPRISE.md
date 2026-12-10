# Intégration commune des cinq lots

Base `966661d1a2537918c5bb9be20f980efafdabd2ef` · fusion `c79c90de5e2708d7490cb26bfda8a51109fcb935` · [sources figées](sources.json). Les conflits de formulation des tests de soumission et de lancement et la preuve autonome KLOT du [premier contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48572233138) ont été repris sur `02783cd2a4764f500afa9dec97526a573060176a`.

Dernier parent `82463b44cf662943fcefe6c7ef7b4debdaca761c`. Le lecteur commun sépare la position essayée, le marqueur actif et le déplacement acquis. Il utilise uniquement les mesures connues au retour du geste. L’admission complémentaire reste vide pour la mesure initiale. À R11L A42, « 25 pixels changed » perd le centre non confirmé et la position toujours occupée. Vérifier la nouvelle proposition contre cette observation et contre l’hérité, séparément des deux autres champs.

## Rejeu commun et retours

[Campagne 48573613590](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5`. Inventaire vérifié, 26 lots depuis le premier niveau et continuité en cours. Les 1 082 tests sur `82463b44cf662943fcefe6c7ef7b4debdaca761c` et le typage passent. La contrainte supplémentaire --require-all échoue sur les deux catalogues déjà absents de la base (root et architecture-b). Le contrôle courant recompile normalement, exige des registres identiques aux fichiers versionnés, puis compare les décisions historiques aux reçus G et F.

Sur les anciens reçus recomposés, 503 champs concordent pour R11L, UPST et CATR, dont 110 nouveaux retours. R11L N4 A42 écarte (20,59), A43 repère le marqueur en (47,53) sans déplacement de la pièce, A44 relie les trajets au centre (25,44). [Comparaisons et preuves](../sic-clarity-integration-109/observed-comparisons.md). Les 770 mutations de preuve sont rejetées.

[Contrôle commun](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48575318440) sur `519218374e543c05ce24fa2958628598591538a0`, typage et 1 088 tests réussis. Les 942 champs de FT09, SPOR et ESCT conservent exactement 758 blancs et 184 orange, les 15 champs de reprise conservent 11 blancs. Sur le rejeu commun, VOIS N1 A1 explique comment tester le mouvement après la sélection de la pièce en ligne 6, colonne 4. Les 11 écarts de texte détectés sur VC33 restent orange.

Prochaine action, comparer la projection provisoire du navigateur au rapport officiel sur les 109 parcours. Vérifier l’identité des empreintes avant toute admission, les trois champs, images et liens dans le récapitulatif ainsi que R11L en direct. Aucun changement sur main ou sur le site à cette étape.
