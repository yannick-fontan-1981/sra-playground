# GMAP — corrections des liaisons de parcours

## État

Correctif préparé pour `codex/sic-clarity-lot-5`, sur le producteur de `899b8ac5ebb04846ad000d3fe9f085180d71cbe1`. Ce document n’écrase pas la revue des 69 actions au SHA899. Le SHA du nouveau gel doit être ajouté à REPRISE avant son replay.

Lecture préalable : 69 actions dans l’ordre et leurs 207 champs ; 69 hashes bruts vérifiés. Les preuves publiques ont été inspectées, notamment A3, A4, A33 et A67–69. Les changements propres répondent aux premiers liens manquants : consommation d’une couleur, positions restant possibles, alternative d’arrivée immédiate, recalage d’une carte révélée.

## Modification propre

`chart-route-continuation-explanation.ts` ajoute trois retours typés et leurs gardes. Le producteur expose seulement des faits déjà mesurés ou des comparaisons supplémentaires servant l’explication ; il ne modifie pas la mémoire de navigation, les gestes, le classement ou les verdicts natifs.

1. `slot_consumption` — perte mesurée dans les slots stables, compte de pixels de la même couleur avant/après dans la frontière, frames réellement utilisés, lien acquis comme ouvert et référence du pickup antérieur. Les pixels hors de cette frontière dans la zone de salle doivent rester identiques entre les images qui prouvent l’ouverture.
2. `unchanged_room` — zone de salle entièrement identique et union exacte des anciennes positions et des arrivées tentées. Le fait de garder deux origines n’est pas converti en une localisation certaine.
3. `registered_chart` — carte retournée remesurée, origine/pas de grille, correspondances de connexions, une seule position candidate correspondant à la marque observée, liens ouverts et visites réellement conservés. Si la transformation n’identifie pas une origine unique, le helper ne produit aucune affirmation de localisation.

Why A5 décrit maintenant la route de deux gestes depuis une origine et l’arrivée possible dès le geste courant depuis l’autre. Le retour de fin conserve également «1 of 2 possible rooms» et la condition de l’inférence sur l’origine. Check reste séparé et ne change pas sur ce cas.

## Exemples relus sur les faits natifs

### L1 A3

**Observed hérité**

> The cyan mark disappeared from the inventory. The animation shows the same color disappear from part of the right boundary. The earlier test at the marker had added this color to a visible slot.

**Composé899**

> 1219 pixels changed.

**Proposé corrigé, avec les pixels publics du reçu899**

> Cyan disappeared from the slot at pixel (22, 57). The count of the cyan pixels at the rightmost border changed from 66 pixels to 0 pixels. The comparison of frame 1 and frame 23 showed the same change. The earlier test confirmed the appearance of cyan at the slot. The change of the rightmost border supports the opening of the cyan connection. The next route can include the cyan connection between the room at pixel (30, 29) and the room at pixel (36, 29).

Preuve : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `63822145`, `422561` octets, SHA-256 `f3fea1a5dc067b5ae183fd834f04d4574918e716a2399741dedbeebaaf568bff`. Références avant/après et mesures complètes dans le JSON compagnon.

### L1 A4

**Observed hérité**

> The room display stayed the same. SIC keeps 2 possible positions because this view cannot confirm whether the move crossed the chart link.

**Composé899**

> 1 pixel changed.

**Proposé corrigé, avec les pixels publics du reçu899**

> The view of the room remained unchanged. The returned view does not confirm the crossing of the connection. SIC keeps the possible room at pixel (30, 29) and the possible room at pixel (36, 29) for the next route.

Preuve : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `64244706`, `325919` octets, SHA-256 `2347a8fdf30487e53ccfca882522f7355c5fda6661edf3ac1e9a807f3ef25cc0`. Références avant/après et mesures complètes dans le JSON compagnon.

### L1 A5

**Observed hérité**

> The chart predicted that Right would reach the marker matching the start from 1 of the 2 plausible positions. If the marker triggered the advance, SIC was likely in the chart room at row 29, column 36 before the move. The transition animation alternates two views without showing where the move ended. The game recorded another completed level.

**Composé899**

> SIC completed level 1.

**Proposé corrigé, avec les pixels publics du reçu899**

> The map predicted the arrival at the yellow mark at pixel (42, 29) from 1 of 2 possible rooms. The map predicted that Right would reach the yellow mark at pixel (42, 29) from the room at pixel (36, 29). The game recorded the completion of level 1. The official advance suggests that the arrival at the yellow mark at pixel (42, 29) can complete level 1. The official advance supports the inferred origin at the room at pixel (36, 29) if the arrival at the yellow mark at pixel (42, 29) produced the official advance. The returned animation showed 2 alternating views. The return does not confirm the landing at the yellow mark at pixel (42, 29).

**Why corrigé**

> 2 possible rooms agree on Right. Right begins the shortest route of 2 moves from the possible room at pixel (30, 29) toward the yellow mark at pixel (42, 29). The current move can reach the yellow mark at pixel (42, 29) from the possible room at pixel (36, 29). The yellow mark at pixel (42, 29) matches the initial mark.

Preuve : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `64570625`, `233873` octets, SHA-256 `f260c2f968411a28308c7969770d0594cd8483af7ea3af7d2ede4a6488e9f2a5`. Références avant/après et mesures complètes dans le JSON compagnon.

### L4 A33

**Observed hérité**

> Aligning the charts on the starting mark at row 35, column 18 matches 6 visible connections. The position mark confirms the room at row 23, column 30 on the returned chart. This is the room previously projected at row 20, column 39 on the earlier chart.

**Composé899**

> 1127 pixels changed.

**Proposé corrigé, avec les pixels publics du reçu899**

> The alignment of the maps at the initial mark at pixel (18, 35) matches 6 visible connections. The returned position cue confirms the room at pixel (30, 23). The room at pixel (30, 23) matches the projected room at pixel (39, 20) on the earlier map. The next route can begin from the room at pixel (30, 23).

Preuve : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `73913040`, `230262` octets, SHA-256 `7ef18f5b622b48b84b576682edadb49b5457e5b66a05134b97e07f35e3cb983d`. Références avant/après et mesures complètes dans le JSON compagnon.

### L6 A66

**Observed hérité**

> Aligning the charts on the starting mark at row 36, column 13 matches 18 visible connections. The position mark confirms the room at row 21, column 48 on the returned chart. This is the room previously projected at row 20, column 54 on the earlier chart.

**Composé899**

> 1048 pixels changed.

**Proposé corrigé, avec les pixels publics du reçu899**

> The alignment of the maps at the initial mark at pixel (13, 36) matches 18 visible connections. The returned position cue confirms the room at pixel (48, 21). The room at pixel (48, 21) matches the projected room at pixel (54, 20) on the earlier map. SIC keeps 2 open connections for the next route. SIC keeps 2 recorded visits. The next route can begin from the room at pixel (48, 21).

Preuve : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `85593296`, `455325` octets, SHA-256 `048369f15b367bc941808039ff5bb277c3399bdf088f2962a21427a895ec4265`. Références avant/après et mesures complètes dans le JSON compagnon.

### L6 A68

**Observed hérité**

> The orange mark disappeared from the inventory. The animation shows the same color disappear from part of the right boundary. The earlier test at the marker had added this color to a visible slot.

**Composé899**

> 1028 pixels changed.

**Proposé corrigé, avec les pixels publics du reçu899**

> Orange disappeared from the slot at pixel (38, 57). The count of the orange pixels at the rightmost border changed from 61 pixels to 0 pixels. The comparison of frame 1 and frame 23 showed the same change. The earlier test confirmed the appearance of orange at the slot. The change of the rightmost border supports the opening of the orange connection. The next route can include the orange connection between the room at pixel (48, 21) and the room at pixel (53, 21).

Preuve : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `86433375`, `573613` octets, SHA-256 `f042d1ac22b021828695f184510a08a4dde5a9863e610811445166a95263d1b7`. Références avant/après et mesures complètes dans le JSON compagnon.

## Validation et portée exacte

**14/14 tests** ciblés réussissent, exit0. Ils comprennent les tests initiaux et **22 retours publics réexécutés localement** dans le hook record : dix consommations, huit recalages, A4, A5, A67, A69. Les positions, liens ouverts et visites produits sont comparés à la proposition native suivante du reçu899 ; ils restent identiques. Les frames manquants, pixels étrangers à la frontière, gains futurs, changement de niveau, recalages non correspondants, rectangles déplacés et tableaux mal formés refusent les affirmations enrichies. Les tests utilisent les vrais rasters du reçu et sa palette, sans choisir le comportement à partir du nom du jeu.

Ce travail ne constitue **pas** un nouveau rejeu du jeu depuis L1. Le replay complet est le prochain gate du gel. Aucun typecheck global concurrent n’a été lancé ; le pilote valide le typage de la série. `git diff --check` ciblé réussit. La note **2,9/5** reste celle du périmètre69actions sur899 ; aucune nouvelle note, aucun blanc et aucun raccord de renderer commun ne sont accordés par ces tests.

## Reste commun et prochaine action

A13–A16 (`sic_verify_coupled_route`) : conserver les deux sites, leur même apparence et le retour négatif précédent ; rendre Check séparément. A17–A21 (`sic_public_input_exploration`) : conserver la question de forme/position/apparence et l’endroit effectivement changé. Cas à rapprocher avec les autres lots ; aucun changement commun effectué.

Geler ce correctif avec CASC/GLOB après ONDE, consigner le SHA, puis **rejouer GMAP depuis L1**. Vérifier à nouveau les **69 commandes / 6 niveaux**, puis ouvrir **L1 A1–5**, **L4 A33–34**, **L5 A42–49**, **L6 A56–59 et A65–69**. Examiner les trois champs séparément. Pour A3 et A68, ouvrir les frames1/23 de la frontière ; A67 doit garder le slot réellement mesuré **(38,57)**. Valider les correspondances de carte et ce qui reste acquis avant d’admettre les nouveaux retours dans le rendu commun.
