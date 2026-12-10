# TRIA — prochain atterrissage, destination et fin observée

## Reprise et périmètre

Branche `codex/sic-clarity-lot-5`, base de travail `966661d1a2537918c5bb9be20f980efafdabd2ef`. Le SHA final est celui du gel atomique consigné dans REPRISE par le pilote. Source historique F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648` : 6 niveaux / 119 actions. Les reçus et notes ont été lus avant ce travail.

Les cinq échantillons de faits lus sont A1, A2, A88, A97 et A119 (5 variantes sur 19 observées). L’ancien texte est apparié pour A1, A97 et A119 seulement. La note historique **2,0/5** reste celle de ces trois actions. Pas de nouvelle note globale, ni admission en blanc, ni nouvelle affirmation de parcours : le rejeu natif depuis le niveau 1 reste à effectuer sur le SHA gelé.

Le premier lien chronologique connu qui manque est à **A1**, dans le producteur partagé de réparation : le résultat multicolore et le changement hors motif disparaissent derrière «39 pixels changed». Ce cas est consigné sans modifier le producteur commun. A2 relève aussi du commun. La présente correction active porte seulement sur `observed-actuator-arrangement.ts`.

## Modification propre

Why nomme le clic et les cases du panneau, puis l’atterrissage attendu pour ce seul clic. Il distingue ensuite la destination du trajet calculé et le nombre de clics de ce trajet. Le coût comparé de l’arrangement entier vient ensuite. Check est un champ séparé : atterrissage précis et autres pièces qui gardent leurs positions. Les coordonnées de panneau et de plateau sont des cases indexées à partir de 1 ; les coordonnées du clic sont les pixels natifs plus 1.

Le retour `sic.observed-actuator-return.v1` contient les références avant/après, les pièces réellement mesurées, le marqueur du panneau, les positions préservées et la relation visible avec l’exemple. Il remesure le plateau public avec les mêmes règles géométriques que le producteur natif et vérifie structurellement le plateau, l’exemple et les panneaux. Il ne compare pas des sérialisations JSON. Une autre pièce déplacée bloque l’identité de l’atterrissage et la phrase autorisant la suite du trajet.

Sur un déplacement conforme, le résultat peut dire où la pièce a atterri, quelles autres pièces restent en place, et combien de clics du trajet restent prévus. Il ne confond pas le prochain atterrissage avec la destination finale. Au passage de niveau, seule une image compatible de l’ancien plateau où les positions relatives correspondent à l’exemple peut confirmer cette relation. Le compteur officiel est rapporté séparément. Sans image suffisante, l’atterrissage et la correspondance restent explicitement non confirmés. L’indice de frame conserve son ordinal dans le paquet original.

Le planificateur, les effets appris, les gardes, les actions et l’acquisition native sont conservés. Le raccord au rendu partagé reste à rapprocher ; le helper/lecteur/compositeur n’accorde aucun blanc automatiquement.

## Comparaisons sur la même action

### TRIA L6 / action 97

**Why hérité**

> The arrangement needs this piece at row 7, column 11. SIC found a route there in 2 clicks using measured controls. Of the reachable arrangements compared, this one uses the fewest clicks in total (15). Equal totals are ordered by the first differing piece position and then its destination, using row and column order. Moving the control mark from row 3, column 3 to row 3, column 1 in its panel should put the selected piece at row 12, column 11.

**Why composé F**

> The route of 2 clicks can reach the destination at row 7, column 11 with the measured effects and the selected arrangement minimizes the count of 15 clicks among the compared arrangements and the selected arrangement ranks first with the order of the row and the column and the measured effect can move the selected piece to row 12, column 11.

**Why candidat, composé depuis les faits F**

> Click at pixel (4, 58) should move the mark of the control from the cell of the panel at row 3, column 3 to the cell of the panel at row 3, column 1. The measured effects predict the next landing at row 12, column 11. The route of 2 clicks can reach the planned destination at row 7, column 11 with the measured effects. The selected arrangement minimizes the count of 15 clicks among the compared arrangements. The order of the row and the column compares the position of each piece before the destination of each piece. The first mismatch of the placements resolves the tie of the cost.

**Check hérité**

> The selected piece lands at row 12, column 11 and the other pieces keep their positions.

**Check composé F**

> (absent)

**Check candidat, composé depuis les faits F**

> Check whether the selected piece reaches the next landing at row 12, column 11. Check whether 8 other pieces keep the positions.

**Observed hérité**

> The selected piece reached row 12, column 11 while the other pieces kept their positions.

**Observed composé F**

> 58 pixels changed. The return supported the prediction after Click.

**Observed candidat** : pas de citation présentée comme résultat réel de F. Le helper est validé sur les transitions publiques synthétiques explicites des tests ; les images du rejeu natif restent nécessaires.

**Preuve** : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:97:frame:a86e4e1455831dae`. Détail `candidate.jsonl.audit.jsonl`, offset `104179127`, `288014` octets, SHA-256 `c3a707b9597644b36b0d6418a07b1634967e0512c9ca8ac0f0b24b4862504a3c`. Retour `candidate.jsonl.audit-events.jsonl`, offset `175665757`, `94428` octets, SHA-256 `99d2d0b45e7be225d07e854df3107c9c1bcedb0a526ac0c8477bde7ee5467b1a`. Archive `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `2703967d499175048e4131863070bc6af737b6beb0a31ba856a022376c68e55f`.

### TRIA L6 / action 119

**Why hérité**

> The arrangement needs this piece at row 6, column 10. SIC found a route there in 1 click using measured controls. Of the reachable arrangements compared, this one uses the fewest clicks in total (1). Moving the control mark from row 2, column 1 to row 3, column 3 in its panel should put the selected piece at row 6, column 10.

**Why composé F**

> The route of 1 click can reach the destination at row 6, column 10 with the measured effects and the selected arrangement minimizes the count of 1 click among the compared arrangements and the measured effect can move the selected piece to row 6, column 10.

**Why candidat, composé depuis les faits F**

> Click at pixel (40, 58) should move the mark of the control from the cell of the panel at row 2, column 1 to the cell of the panel at row 3, column 3. The measured effects predict the next landing at row 6, column 10. The route of 1 click can reach the planned destination at row 6, column 10 with the measured effects. The next landing matches the planned destination. The selected arrangement minimizes the count of 1 click among the compared arrangements.

**Check hérité**

> The selected piece lands at row 6, column 10 and the other pieces keep their positions.

**Check composé F**

> (absent)

**Check candidat, composé depuis les faits F**

> Check whether the selected piece reaches the next landing at row 6, column 10. Check whether 8 other pieces keep the positions.

**Observed hérité**

> The winning animation shows the pieces in the relative positions displayed by the example. The game recorded another completed level.

**Observed composé F**

> SIC completed level 6.

**Observed candidat** : pas de citation présentée comme résultat réel de F. Le helper est validé sur les transitions publiques synthétiques explicites des tests ; les images du rejeu natif restent nécessaires.

**Preuve** : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:119:frame:fb3efb1d36c1e9b3`. Détail `candidate.jsonl.audit.jsonl`, offset `113618170`, `887010` octets, SHA-256 `95a3197038bdca7bcdd8a707b85dde95c6d887fe949e33848e9123c6f458749a`. Retour `candidate.jsonl.audit-events.jsonl`, offset `185522415`, `98934` octets, SHA-256 `e245891b6ea45d053284d44a86e08847a83c05cf5b66c04363a8f2cc61cc4e4d`. Archive `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `2703967d499175048e4131863070bc6af737b6beb0a31ba856a022376c68e55f`.

## Champs conservés en orange et intégration commune

A97 Why conserve les faits utiles : coût de 15 clics, trajet de 2 clics, panneau ligne 3 colonne 3 vers ligne 3 colonne 1, atterrissage ligne 12 colonne 11, destination ligne 7 colonne 11. La nouvelle phrase de départage par position puis destination reste plus abstraite que la formule héritée : vérifier sa lisibilité en contexte aux actions 96–98 avant admission. A97 Check est une amélioration candidate indépendante ; Observed attend le vrai retour natif. A119 ne peut être qualifiée sur le seul compteur de fin.

Cas commun A1 : préserver «multicolored», absence du noir attendu, reste du motif intact et changement hors motif dans quatre assertions séparées. Test proposé : une cellule multicolore ne devient jamais un remplissage noir confirmé. Cas commun A2 : rattacher la recherche d’ouverture au retour qui a réfuté la réparation, en nommant l’effet de l’entrée testée. Aucun de ces producteurs partagés n’a été édité.

## Vérification et prochaine action

Commande ciblée : `node --test tests/sic-observed-actuator-explanation.test.ts` — **9/9**, sortie 0. Le fichier de fixture distingue les faits F réels des transitions synthétiques du corpus public de référence `786dcf51ca57773d8e3a8948ce9ea3655e7baf8e` ; il ne représente pas un parcours TRIA réel. Les tests couvrent le départage des deux destinations, la sélection, le déplacement mesuré, une autre pièce déplacée, la relation visible avec l’exemple, le compteur sans image, un petit raster, un nouvel exemple et des faits contradictoires. Le hook natif `record` est exercé. Pas de typecheck global concurrent : contrôle à effectuer au gel commun. `git diff --check` ciblé : sortie 0.

**Prochaine action exacte** : geler TRIA avec VC33/VOIS puis rejouer TRIA depuis le niveau 1 sur ce SHA. Comparer aux 6 niveaux / 119 actions de F. Dans Playground ouvrir d’abord **TRIA L1, actions 1–3**, puis **L6, action 88**, **actions 96–98** et **actions 118–119**. Vérifier Why, Check et Observed séparément, avec les images avant/après et le frame d’animation de la fin. Sauvegarder le SHA, le parcours vérifié et les verdicts de champs dans REPRISE avant de passer au jeu suivant.
