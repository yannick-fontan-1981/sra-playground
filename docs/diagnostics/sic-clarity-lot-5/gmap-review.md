# GMAP — producteur propre au lot 5

## État de reprise

- Branche de livraison : `codex/sic-clarity-lot-5` ; travail préparé sur `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- Série : CASC / DICO / GMAP ; ce fichier ne note que GMAP.
- Référence lue avant modification : F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`, trois comparaisons historiques `GMAP:L1:action:1`, `GMAP:L6:action:67`, `GMAP:L6:action:69`.
- Source des textes : corpus et héritage `candidate-f-sampled-quality-*.json.gz`, reçus indexés dans `remaining-inventory.json` et dans la fixture jointe.
- Note historique **2,2/5**, provisoire sur **3 actions relues / 69 actions / 6 niveaux / 3 variantes échantillonnées sur 9**. Elle reste inchangée ; les tests de construction ne remplacent pas la relecture du replay.
- Aucun changement de grammaire, de rendu commun, de registre de qualification ou de stratégie native. Les retours non couverts restent hérités.
- Prochaine action exacte : geler les blobs avec CASC et DICO, rejouer GMAP depuis L1, vérifier les 69 commandes puis ouvrir L1 actions 1–4 et L6 actions 67–69 dans Playground. Consigner le SHA de ce replay et ses preuves dans le fichier de reprise avant de noter le périmètre.

## Défauts et correction

Dès l’action 1, «1034 pixels changed» efface la différence entre une salle qui a changé et une position confirmée. À 67, «1101 pixels changed» efface la réponse à la question posée : la couleur orange vient d’apparaître dans un emplacement de l’inventaire. À 69, la seule mention de victoire efface l’incertitude conservée par le producteur sur l’arrivée physique.

`chart-route-explanation.ts` compose désormais le choix et un Check indépendant à partir des faits utilisés lors de la sélection. La cible et sa couleur sont retenues dans la proposition, et la qualité de la position est capturée avant le geste : initiale, marquée, ou inférée. Le calcul des offres, des routes, des priorités, de la mémoire et des gardes demeure celui de main.

Le record conserve trois preuves typées `sic.chart-route-return.v1` :

- `unlocated_room` : plus grande région modifiée mesurée dans la salle, salles prédites, absence de confirmation de position ; la décision suivante continue donc avec une inférence.
- `slot_gain` : inventaires avant/après, emplacement exact et couleur réellement nouvelle, marque choisie, liens de même couleur ; le gain autorise à tester ces liens. Il ne prouve pas que le passage est déjà ouvert.
- `completion` : compteur officiel avancé de un, cible prédite et origines possibles, éventuelle animation alternant deux vues, arrivée toujours non confirmée. Aucun pixel du plateau suivant ni étiquette WIN ne peut créer une arrivée observée.

Le lecteur refuse une autre paire de références, un ancien gain rejoué comme nouveau, des limites de rectangle invalides, des tableaux mal formés et une arrivée terminale déclarée confirmée. Les mesures abandonnent l’explication enrichie si le raster manque ou si les emplacements ont changé de disposition.

## Comparaisons sur la même action

### GMAP:L1:action:1

**Why hérité**

> Visit the cyan marker before the destination. Its color matches a link and is absent from the visible slots. Right starts the 2-move route to the marker.

**Why composé à partir des faits F**

> The color of the cyan mark at pixel (30, 23) matches the color of the unverified connection. The visible slots do not contain cyan. Right begins the shortest route of 2 moves toward the cyan mark at pixel (30, 23) to test the matching mark before the destination.

**Check hérité**

> Look for a position mark on this step. The planned arrival at the marker should add cyan to a visible slot.

**Check composé**

> Check whether a visible position cue confirms the next room on the map. A visible slot should contain cyan after the planned arrival at the cyan mark at pixel (30, 23).

**Observed F remplacé**

> 1034 pixels changed.

**Observed hérité à préserver tant que la nouvelle lecture n’est pas validée**

> The change spans most of the room view in both directions. The link predicts the room at row 29, column 30 on the chart. This view has no position mark that verifies where the move ended.

**Lien causal relu.** `input=ACTION4`, route `[23,28] → [29,28] → [29,22]`, cible cyan `10`, créneaux sans cyan. Le déplacement est le premier des deux gestes prévus ; il ne promet pas encore le gain de cyan. Le retour doit localiser la région changée et conserver `[29,28]` comme salle prédite non confirmée. La mesure du rectangle exact attend le replay réel : le test de rectangle est explicitement synthétique.

**Preuves exactes**

- Décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:2bcae799f4729d87`.
- Détail : `candidate.jsonl.audit.jsonl`, offset `186250212`, longueur `91844`, SHA-256 `5c9f65d0156dbce684e1e90e9d3720f82da7f700443804822dd869038f2ae7c4`.
- Retour acquis : `candidate.jsonl.audit-events.jsonl`, offset `365502928`, longueur `8812`, SHA-256 `3acefc87b8ae55f908ebd402b36ad08ee079a1aea7d992c66a8b1ba1078068b5`.
- Archive : `choice-rationale-lot-14-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `58672acba3c4df584d3e764104d0ba82b0587103ac472495cda33f3e4a8f5e0b`.

### GMAP:L6:action:67

**Why hérité**

> Visit the orange marker before the destination. Its color matches a link and is absent from the visible slots. Up starts the one-move route to the marker.

**Why composé à partir des faits F**

> The color of the orange mark at pixel (48, 16) matches the color of the unverified connection. The visible slots do not contain orange. Up begins the shortest route of 1 move toward the orange mark at pixel (48, 16) to test the matching mark before the destination.

**Check hérité**

> Check whether this direction really leads through the suggested connection.

**Check composé**

> Check whether Up crosses the unconfirmed connection. Check whether orange appears in a visible slot.

**Observed F remplacé**

> 1101 pixels changed. The return supported the prediction after Up.

**Observed hérité à préserver tant que la nouvelle lecture n’est pas validée**

> A visible slot gained orange, the color predicted from the chosen marker.

**Lien causal relu.** `input=ACTION1`, `distance=1`, `prerequisite=true`, `provisional=true`, cible `[47,15]`, couleur `12`, inventaire vide. Les deux arcs orange conservés sont les deux sens du **même lien physique** `[47,20] ↔ [52,20]`. L’orange nouvellement visible répond donc à la question du pickup et permet de tester ce passage vers le marqueur jaune. Le retour suivant doit encore apporter sa propre preuve de passage ; 67 ne permet pas d’affirmer que le lien est ouvert.

**Exemple de composition vérifié sur la géométrie F et un raster de test synthétique** — le centre de l’emplacement ci-dessous ne doit pas être présenté comme la mesure réelle de F67 avant replay.

> Orange appeared in the slot at pixel (22, 57). The appearance of orange supports the predicted arrival at the orange mark at pixel (48, 16). SIC can test the orange connection between the room at pixel (48, 21) and the room at pixel (53, 21). The return does not confirm that the orange connection is open.

**Preuves exactes**

- Décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`.
- Détail : `candidate.jsonl.audit.jsonl`, offset `208290632`, longueur `381030`, SHA-256 `e9bb20b5a4869fc38fea05132fc4015b874b774a0e5e1a56ee7540b438c13133`.
- Retour acquis : `candidate.jsonl.audit-events.jsonl`, offset `386493989`, longueur `89869`, SHA-256 `f5395e5cf592ca0ecdf2c64d24e5751d0c1cf7bcc81d12a9b401de4bca6486c6`.
- Archive : `choice-rationale-lot-14-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `58672acba3c4df584d3e764104d0ba82b0587103ac472495cda33f3e4a8f5e0b`.

### GMAP:L6:action:69

**Why hérité**

> Right leads to the yellow marker matching the start on the chart from the room marked at row 21, column 48 on the returned chart.

**Why composé à partir des faits F**

> The map predicts that Right would reach the yellow mark at pixel (53, 21) from the marked room at pixel (48, 21). The yellow mark at pixel (53, 21) matches the initial mark.

**Check hérité**

> Check whether this last connection advances the game, and look for a position mark that confirms the landing.

**Check composé**

> Check whether the game records level completion. Check whether a visible position cue confirms the landing at the yellow mark at pixel (53, 21).

**Observed F remplacé**

> SIC completed level 6.

**Observed hérité à préserver tant que la nouvelle lecture n’est pas validée**

> The chart predicted that Right would reach the marker matching the start from every plausible position. The advance supports the hypothesis that reaching this marker completes the level. The transition animation alternates two views without showing where the move ended. The game recorded another completed level.

**Lien causal relu.** L’unique branche retenue va de `[47,20]` à la cible `[52,20]`. Why conserve la position marquée et le marqueur qui correspond au départ. Check sépare l’avance officielle de la confirmation de l’arrivée. Le compteur prouve la première, pas la seconde.

**Composition vérifiée pour les faits de prédiction / compteur et l’alternance attestée par l’héritage** — une relecture des images du replay reste requise.

> The map predicted that Right would reach the yellow mark at pixel (53, 21) from the room at pixel (48, 21). The game recorded the completion of level 6. The official advance suggests that the arrival at the yellow mark at pixel (53, 21) can complete level 6. The returned animation showed 2 alternating views. The return does not confirm the landing at the yellow mark at pixel (53, 21).

**Preuves exactes**

- Décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:69:frame:b3b89cc4f3fe1c2d`.
- Détail : `candidate.jsonl.audit.jsonl`, offset `209240269`, longueur `540505`, SHA-256 `c390a0ea03cc516f4edb1a9977254cef394b49fb69195b7ce20eb470ed6c414d`.
- Retour acquis : `candidate.jsonl.audit-events.jsonl`, offset `387554713`, longueur `87897`, SHA-256 `e01c8c65685208df085d3dd0efb7db6b345889cbe57bb46f9b40cf798581ea5d`.
- Archive : `choice-rationale-lot-14-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `58672acba3c4df584d3e764104d0ba82b0587103ac472495cda33f3e4a8f5e0b`.

## Validation séparée et limites

| Canal | Vérification faite ici | Admission / suite |
|---|---|---|
| Why | Grammaire et références temporelles des 3 faits F ; direction, longueur et cible conservées ; destination terminale explicitement prédite. | Attendre la relecture sur le SHA figé. Les autres variantes ne sont pas qualifiées par ces trois exemples. |
| Check | Trois Checks auparavant absents ; seuil de gain de couleur et position sont distingués ; dernier geste sépare compteur et arrivée. | Attendre la preuve de replay de la question effectivement vérifiée. |
| Observed | Tests indépendants des mesures et du lecteur ; gain absent/présent, rectangle de salle, compteur sans frame et contre-exemples de faux pickup / fausse arrivée. | Raster synthétique identifié comme tel ; garder orange avant une lecture des vrais retours. |

Tests locaux : `node --test tests/sic-chart-route.test.ts tests/sic-chart-route-explanation.test.ts` — **8/8**. La fixture contient uniquement les faits de choix F et leurs références, jamais un succès inventé. Les rasters de slot et de rectangle sont synthétiques et nommés comme tels. Typage local `tsc --noEmit` : **code de sortie 0** (exécution terminée), avec les dépendances et répertoires non modifiés de la copie complète du coordinateur montés en lecture. Le coordinateur refait son typage final avant le commit.

Les tests couvrent aussi le contrat natif historique : traverser une salle ayant déjà révélé la carte, aligner une carte compacte, distinguer gain de couleur et ouverture observée de frontière, garder l’incertitude du dernier geste. La preuve de conservation du parcours GMAP complet doit être ajoutée après le replay depuis L1.

## Cas pour l’intégration commune

1. Raccorder le lecteur/compositeur typé au comparateur sans reconnaître un jeu par son identifiant ; n’admettre Observed que si les deux références concordent et que la preuve est valide. Test proposé : même action / mêmes textes hérités, retirer le raster de pickup ou déplacer l’emplacement et vérifier le maintien orange.
2. Qualifier Why, Check et Observed séparément : la présence d’un nouveau Check ne doit pas blanchir un retour qui ne nomme encore que des pixels modifiés. Test proposé : 1 et 67 avec Check valide mais retour absent.
3. Le présent producteur laisse volontairement les ouvertures de frontière, recalages de cartes et vues inchangées à leur héritage. Aucun score global ni admission de ces variantes ne découle des trois branches traitées. Revoir notamment 68 dans l’ordre avant de qualifier la chaîne 67–69.
4. La grammaire actuelle peut encore produire «route of 2 moves» et «mark … before the destination». Le cas est conservé pour une éventuelle amélioration commune ; aucun nouveau prédicat ni forme libre ne contourne sa validation.
