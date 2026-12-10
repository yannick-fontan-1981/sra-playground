# ONDE — revue finale72ce3f1f

Source `72ce3f1fafd481640a036b3a843b289280abccb0`, run[48485082391](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48485082391), job148941852540 ; artefact16372366772, SHA256`cfdcfe1a01c2b5d4d08c85507d1092e47113e0b614dc90f55b9baf5670e8c067`.

Six niveaux,44actions, neuf comparaisonsF vraies ; typage et29tests réussis. Revue chronologique599 des132champs conservée uniquement pour les textes/faits identiques ; les cinq deltas72ce ont été relus séparément.

| Champ | Candidat éditorial | Orange |
|---|---:|---:|
| Why|32|12|
| Check|32|12|
| Observed actif|8|36|
| Observed propre proposé|21|0|

Note du composé actif : **3,4/5**, portée44actions complète. Les21retours proposés restent exclus de la note et non admis automatiquement. Le registre commun et le rendu ne sont pas modifiés.

## A43 — une seule condition pour les trois jauges

Hérité : «If the shifts reverse, the gauges should read 3 of 7, 3 of 2, 8 of 3 pixels, from left to right.»

Ancien composé599 : «The gauge at pixel (12, 60) should show 3 of 7 pixels. The gauge at pixel (34, 60) should show 3 of 2 pixels. The gauge at pixel (55, 60) should show 8 of 3 pixels. Check whether the leftmost button at pixel (48, 4) reverses the measured shifts.»

Composé72ce : «The gauge at pixel (12, 60) should show 3 of 7 pixels and the gauge at pixel (34, 60) should show 3 of 2 pixels and the gauge at pixel (55, 60) should show 8 of 3 pixels if the leftmost button at pixel (48, 4) reverses the measured shifts. Check whether the leftmost button at pixel (48, 4) reverses the measured shifts.»

La condition d'inversion est portée par le groupe des trois prédictions ; elle ne devient pas une certitude avant le test. Le retour mesure ensuite les décalages[-1,-2,-3] et les jauges3/7,3/2,8/3. L'action suivante réutilise cette mesure pour rejoindre7/7,2/2,3/3.

## A26,A32,A38,A44 — image de la fin

Les quatre retours commencent par «Frame1 shows the following return.» Le déplacement, les valeurs des jauges et la sélection proviennent de cette image ; la fin officielle reste énoncée séparément. Tous les autres faits, commandes, références avant/après et métadonnées de preuve sont identiques à599.

Les défauts communs restent visibles : douze Why/Check perdent la question sur les formes ou les huit marques correspondantes ; les retours génériques omettent notamment la zone distante de14pixels(A18), les changements de groupes et l'incertitude de la condition gagnante(A7/A23). La palette commune nomme cyan l'indice9#6BAAFF ; les coordonnées évitent l'ambiguïté ici, mais cette convention reste à revoir avec les collisions relevées dansTRCP.

## Preuves et ouverture Playground

Les13paires publiques599 ont été inspectées, avec les six témoins de fin. Le rapprochement des octets des44proof.before/after72ce est consigné dans proof-recovery-manifest.json. [Planche finale](images/onde-final-72ce3f1f.png) : A24,A25,A26,A41,A43,A44.

Ouvrir **ONDE → SIC → depuisL1**, puis **L3g1–3/A24–26** et **L6g3/A41,g5–6/A43–44**. A24 mesure l'effet commun de la direction ; A25 ne change que la sélection ; A41 accepte une hausse temporaire de l'écart ; A43 teste l'inversion encore conditionnelle.

Prochaine action exacte : raccord commun des21retours typés, reprise des23actions de producteurs communs, puis projection séparée Why/Check/Observed et contrôle du viewer. Aucun nouveau replay ONDE n'est requis pour les textes identiques.
