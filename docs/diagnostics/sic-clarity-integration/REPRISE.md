# Intégration commune des cinq lots

Base `966661d1a2537918c5bb9be20f980efafdabd2ef` · fusion `c79c90de5e2708d7490cb26bfda8a51109fcb935` · [sources figées](sources.json). Les conflits de formulation des tests de soumission et de lancement et la preuve autonome KLOT du [premier contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48572233138) ont été repris sur `02783cd2a4764f500afa9dec97526a573060176a`.

Dernier parent `82463b44cf662943fcefe6c7ef7b4debdaca761c`. Le lecteur commun sépare la position essayée, le marqueur actif et le déplacement acquis. Il utilise uniquement les mesures connues au retour du geste. L’admission complémentaire reste vide pour la mesure initiale. À R11L A42, « 25 pixels changed » perd le centre non confirmé et la position toujours occupée. Vérifier la nouvelle proposition contre cette observation et contre l’hérité, séparément des deux autres champs.

## Rejeu commun et retours

[Campagne 48573613590](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5`. Inventaire vérifié, 26 lots depuis le premier niveau et continuité en cours. Les 1 082 tests sur `82463b44cf662943fcefe6c7ef7b4debdaca761c` et le typage passent. La contrainte supplémentaire --require-all échoue sur les deux catalogues déjà absents de la base (root et architecture-b). Le contrôle courant recompile normalement, exige des registres identiques aux fichiers versionnés, puis compare les décisions historiques aux reçus G et F.

Sur les anciens reçus recomposés, 503 champs concordent pour R11L, UPST et CATR, dont 110 nouveaux retours. R11L N4 A42 écarte (20,59), A43 repère le marqueur en (47,53) sans déplacement de la pièce, A44 relie les trajets au centre (25,44). [Comparaisons et preuves](../sic-clarity-integration-109/observed-comparisons.md). Les 770 mutations de preuve sont rejetées.

Prochaine action, lire les 26 reçus et report.json, rapprocher les textes et preuves par champ sur les seuls parcours vérifiés, puis contrôler couleurs, images et liens dans Chromium. Ne pas modifier les notes des jeux non relus.
