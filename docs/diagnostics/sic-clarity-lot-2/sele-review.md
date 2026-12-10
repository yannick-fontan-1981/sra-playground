# Lot 2 — SELE : revue native corrigée

## Résultat et périmètre exact

**Source relue : `eac52f907d0e1985727129e0da75be1443ff4f21`. SELE termine six niveaux en 117 actions depuis L1, avec trace et préfixes F conservés.** La sélection réciproque, la portée de l’orientation inconnue, les acquis du clic précédent et les directions spatiales sont corrigés ; le parcours reste inchangé.

Rejeu : [run 48487463707](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707), job `148951761401`, artefact `16373466549`, SHA-256 `ab481c64c16be5644ba07a6d1323d2aaf34de3372d4272389a482e523a207241`. Commandes par niveau : **36, 11, 23, 12, 14, 21** ; fins globales A36, A47, A70, A82, A96, A117. Trace F et trace courante : `6aff4e85b7cebed8180d46dd14bdb1ce481d4afc3887f83b37e8435787f69022`. Zéro raison manquante, choix invalide, preuve future, étrangère ou introuvable. Typecheck et tests ciblés sont passés dans la CI ; aucune exécution locale n’est revendiquée.

La revue intégrale précédente, source `98fad8daecf669d72878416491c0d373c90f23a1`, reste dans [sele-field-review-98fad8da.json](sele-field-review-98fad8da.json), blob `099165f4b273f3c2708bfb082be99f346e7eac85`. Elle couvre **117 actions et 351 champs**. Le présent delta relit **91 champs modifiés**, dans l’ordre des actions, face à l’ancien composé et à l’hérité de la même action. Les **260 champs inchangés** reprennent leur verdict après comparaison exacte des textes, faits, commandes, preuves et hérités ; ce n’est pas une nouvelle lecture personnelle de toutes leurs phrases.

Le [dossier actuel complet](sele-field-review-eac52f90.json), blob `7aba1a6b903acaa554065a7f63160f10385dac89`, contient les 117 lignes, les 91 comparaisons avant/après et leurs raisons, les faits consommés, les références disponibles avant le geste et les offsets du reçu. Les alternatives Observed sont évaluées séparément : elles ne forment pas une phrase concaténée dans Playground.

## Verdicts indépendants

| Champ | Favorable | Hérité orange | Dont candidat absent | Nouveaux favorables |
| --- | ---: | ---: | ---: | ---: |
| Why | **88 / 117** | 29 | 0 | **46** |
| Check | **93 / 117** | 24 | 14 | **6** |
| Observed | **27 / 117** | 90 | 0 | **0** |

Le delta réel est **76 Why + 15 Check**. Outre les 42 Why d’alignement, des essais de sélection et de reconnaissance retrouvent les repères spatiaux. Les six Checks auparavant fautifs sont A44, A49, A50, A74, A77, A79 ; neuf autres Checks déjà favorables nomment aussi l’ancien relais sélectionné.

Les **81 Why et 81 Check propres** sont désormais favorables. Les **81 Observed propres restent orange** : un compteur de pixels ou un appui générique de la prédiction perd le relais identifié, la direction ouverte, reconnue ou projetée, ou le trajet animé. Les 36 explorations communes conservent 7 Why, 12 Check et 27 Observed favorables. Quatre triplets entièrement favorables sont proposés à A12/A13/A16/A19. Aucun registre d’admission commune n’est modifié.

## Exemples avant/après, faits et preuves

### A44 — retrouver la sélection qui change

L2/8 : le premier relais est prêt ; SIC doit identifier le contrôle du suivant.

Ancien composé Check :

> Check whether 1 relay changes its appearance. Identify the selected relay with the changed appearance.

Nouveau :

> Check whether the selection moves from the relay at pixel (19, 29) to a different relay. Identify the selected relay with the changed appearance.

L’hérité disait lui aussi « exactly one relay ». Or l’ancien relais perd la décoration de sélection et le nouveau la prend : **deux changements réciproques** sont visibles sur la preuve A44. Le nouveau texte nomme l’origine connue, garde la destination inconnue et parle de sélection, sans attribuer de déplacement physique aux relais.

Avant clic, `selected=0`, `slot=1`, le contrôle 0 est relié au relais (19,29) et le contrôle 1 reste inconnu. La référence citée est `epoch:2:revision:38:frame:a5234bf6e8852378`. A44 passe du plateau `60fc584af9e2231c…` à `dc735558e8a230b4…` ; empreintes complètes dans le JSON. Les quinze Checks modifiés conservent cette séparation entre destination connue et inconnue.

### A45–46 — borner l’inconnu au relais courant

Ancien Why A45 :

> The current appearance of the control at pixel (44, 53) does not match the recorded orientation.

Nouveau :

> The current orientation of the relay at pixel (45, 29) remains unknown.

Les faits retiennent déjà `phaseDirections[phase]=2` à A45 et `=1` à A46, mais `currentDirection=null` et `direction=null` pour la branche courante. Une phase en mémoire ne suffit pas à attribuer cette orientation au relais courant. Left reste un essai pouvant retrouver une orientation utilisable. Le Check distingue changement d’apparence et reconnaissance. À A46, Observed demeure orange : l’hérité dit que la reconnaissance a réussi et autorise la suite, détail perdu par le compteur de pixels.

### A49–50 — pourquoi poursuivre après une identification réussie

A48 a identifié un contrôle, mais celui-ci commande le dernier relais de la chaîne. A49 identifie ensuite le relais intermédiaire ; le premier relais requis reste non identifié.

L’ancien composé A49 passait directement à :

> The connection of the control at pixel (33, 53) remains unknown.

Le nouveau ajoute :

> Action 48 identified the control at pixel (13, 53) and the relay at pixel (26, 14). The relay at pixel (26, 14) belongs to the later stage of the planned route.

Il conserve ensuite le premier contrôle encore non mappé, l’incertitude sur sa destination et le but de préparer le relais (53,11). A50 cite **Action 49**, le contrôle (33,53) et le relais (26,38), avant d’essayer (53,53).

Les références sont déjà acquises avant ces nouveaux clics : `bindingRefs[0]` à A49 pointe vers `epoch:3:revision:49:frame:e865a29459e9edc1`, retour acquis d’A48 ; `bindingRefs[1]` à A50 vers `revision:50:frame:54a231b5a95c9a2e`, retour acquis d’A49. Ces références sont citées. Les indices des maillons acquis sont 2 puis 1, alors que le premier maillon inachevé reste 0. Le novice comprend pourquoi une identification réussie ne suffit pas encore.

### A68 — où regarder et pourquoi un seul appui maintenant

L’hérité précisait « below and to the right », perdu par l’ancien composé qui donnait seulement les deux pixels. Le nouveau rétablit :

> The relay at pixel (26, 14) must redirect the signal to the receiver at pixel (47, 35) below and to the right of this relay.

Il conserve **Left : 2 tours ; Right : 14 tours**, puis indique que cet appui n’avance que d’un tour. Le Check conserve le tour supplémentaire nécessaire. Les positions retenues [25,13] et [46,34] donnent l’écart [21,21] ; le texte en tire une direction qualitative, pas un nombre de cases.

Les **76 repères spatiaux**, **42 comparaisons de tours**, **15 identités de sélection**, **14 portées d’orientation inconnue** et **2 références au clic précédent** concordent avec les faits. A108 garde correctement **0 → 15**, un tour Left contre quinze Right, vers le relais en haut à gauche.

## Observed : limites toujours ouvertes

A82, L4/12, prépare quatre maillons. L’hérité distingue **deux maillons observés sur quatre prévus**, changement du récepteur et niveau officiellement enregistré. Le composé dit seulement « SIC completed level 4. » La réussite officielle ne prouve pas que les quatre maillons ont été visuellement suivis. La comparaison A82 est inspectée ; son animation complète ne l’est pas. Le constat borné à deux maillons reste conservé en orange.

A117, L6/21, prépare cinq maillons puis lance Space. Why nomme l’ordre réel des relais ; Check distingue propagation, arrivée, changement du récepteur et fin officielle. Les **44 frames** ont été vues : le récepteur est jaune à F35, devient vert à **F36**, puis la bordure officielle verte apparaît à **F37**. Le composé « SIC completed level 6. » perd cette succession physique et reste orange.

Aux sélections et rotations, les alternatives de pixels ou d’appui générique de prédiction restent également orange : elles ne disent pas quel relais a été identifié ni quelle direction est utilisable. Leur répétition dans l’audit n’est pas un doublon de phrase affichée et ne pénalise pas la note.

## Inspection visuelle réellement effectuée

Export sans rejeu depuis les reçus acquis : [run 48489912881](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48489912881), job `148957994418`, source native `eac52f90`.

**Quinze comparaisons** plateau avant/après et preuve avant/après : A10, A14, A36, A37, A38, A40, A44, A47, A48, A68, A70, A82, A96, A97, A117. Les quatre feuilles conservent les empreintes de la revue précédente ; leurs métadonnées sont liées au nouveau reçu.

**Toutes les 85 frames** de trois animations : A14 F0–15 ; A47 F0–24 ; A117 F0–43, dans douze pages. A14 montre la propagation temporaire, le récepteur manqué, le flash rouge F14 et le retour stabilisé F15 ; plateau final identique ne signifie donc pas aucune animation. À A47, le récepteur devient vert F16, la fin officielle apparaît F17, puis le niveau suivant F24.

Les 16 PNG et empreintes sont conservés par [sele-delta-eac52f90-manifest.json](sele-delta-eac52f90-manifest.json). Le recadrage A10 omet le relais changé ; celui d’A36 ne montre que le dernier segment. Les plateaux complets et les animations apportent le contexte manquant. Aucune inspection de toutes les images du parcours n’est revendiquée.

## Note actuelle : 3,8 / 5

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté, vocabulaire compris | **4,0** | Objets, directions, sens de rotation et portée d’un appui explicites. L’exploration commune garde comparaisons opaques et attentes absentes. |
| Fidélité | **4,0** | Sélection réciproque, destination inconnue, orientation courante et acquis antérieurs concordent avec les faits. Les constats physiques restent insuffisamment exprimés. |
| Enchaînement | **3,0** | A49–50 explique le choix suivant ; les 81 Observed propres perdent encore les acquis qui relient sélection, reconnaissance, rotation et lancement. |
| Utilité des preuves | **3,5** | Références/offsets exacts, 15 comparaisons et 85 frames vues. Certains recadrages et résultats composés ne désignent pas le fait décisif. |
| Couverture décisive | **4,6** | **49/53** moments avec triplet candidat, faits retenus et preuves antérieures liées. |

Calcul : **(4 + 4 + 3 + 3,5 + 4,6) / 5 = 3,82**, arrondi à **3,8**. La note de la source 98 demeure **3,5** ; la note historique F ne change pas. Aucun texte hérité ni candidat commun isolé ne gagne de points.

Le sélecteur actuel donne **35 moments / 33 triplets**, **30 variantes**. A49, auparavant ajouté par la lecture humaine, est désormais aussi mécanique ; seuls **18** ajouts humains distincts sont donc conservés. L’union reste **53 moments / 49 triplets** ; Checks absents à A1/A2/A6/A10. Présence de candidats et admission sémantique demeurent distinctes.

Barème : [explainability-rubric.md](../sic-choice-rationale-109/explainability-rubric.md), blob `66cab3708f9a0d1b17eeb8a39517089c6029d61b`. Le JSON conserve les moments actuels et raisons des ajouts.

## Reprise et actions exactes à ouvrir

Producteur actif corrigé : blob `100061046522f93d9287a768d78a4797bf624c09`. Onze tests ciblés (sept existants, quatre ajoutés) : `dc3b5df25bb251c4007f939cdcf5191b3d241583`. Aucun correctif de code ni nouveau rejeu n’est demandé par ce delta documentaire.

**Prochaine action :** sauvegarder cette revue sur `codex/sic-clarity-lot-2`, puis rapprocher les propositions des autres lots. Les cinq dossiers communs antérieurs restent ouverts : Checks exploratoires absents ; comparaisons nommant leurs deux commandes et l’ordre des ex æquo ; animation temporaire et plateau final ; Observed distinguant direction ouverte/reconnue/projetée ; trajet/récepteur séparés de la fin officielle. Le garde A82 doit rester **2 maillons observés / 4 prévus**, même avec réussite officielle inchangée.

Dans Playground, reprendre SELE depuis L1 de la source relue :

| Action globale | Niveau / geste local | Vérification |
| --- | --- | --- |
| **A44** | **L2 / 8** | Deux décorations réciproques lors du changement de sélection. |
| **A45–46** | **L2 / 9–10** | Inconnu borné au relais courant ; reconnaissance d’A46 toujours conservée en orange. |
| **A48–50** | **L3 / 1–3** | Acquis sur des maillons ultérieurs, puis raison d’essayer le prochain contrôle. |
| **A68–69** | **L3 / 21–22** | Récepteur en bas à droite ; deux tours Left puis un. |
| **A82** | **L4 / 12** | Deux maillons observés sur quatre préparés ; fin officielle distincte. |
| **A108** | **L6 / 12** | Passage 0 → 15, un tour Left vers le relais en haut à gauche. |
| **A117** | **L6 / 21** | Cinq maillons, récepteur vert F36, résultat officiel F37 ; Observed orange. |

Aucune intégration sur main, publication, campagne complète ou admission commune n’est incluse.
