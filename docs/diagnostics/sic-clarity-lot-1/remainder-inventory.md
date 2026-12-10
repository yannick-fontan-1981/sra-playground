# Lot 1 — inventaire de reprise des 18 jeux suivants

Base de développement : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main après PR #318). Branche : `codex/sic-clarity-lot-1`.

**Preuves reprises : candidate F, source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.** Ces chiffres et textes ne sont pas attribués au nouveau lot. Les 18 reçus ont été lus : départ L1, un worker, source native propre, raison d'arrêt `target_levels_completed`, 118 niveaux, 3608 commandes et 1 reset. Les notes sont celles des 54 échantillons éditoriaux F existants. Aucun rejeu, aucune admission de champ et aucune note nouvelle dans cet inventaire.

Les points ci-dessous sont les premières cibles utiles repérées dans les **échantillons déjà relus**, sans prétendre localiser le premier défaut de tout le parcours. Une revue chronologique des niveaux concernés reste nécessaire avant correction et qualification.

## Séries proposées dans l'ordre demandé

1. CD82, DC22, ETAG.
2. EVAS, FITE, FUIT.
3. G50T, GIGO, HOLE.
4. ISOS, KEYD, SB26.
5. SP80, SS03, SS04.
6. SWCH, THER, TU93.

## Cibles précises

| Jeu | Note F /5 (échantillons) | Action F à ouvrir | Lien causal à rétablir |
| --- | ---: | --- | --- |
| CD82 | 1.8 (4) | `CD82:L5:action:88` | Outil en bas à droite avant la prochaine marque orange ; le Why composé remplace cette préparation par un classement de scores et un modèle unique. |
| DC22 | 1.9 (3) | `DC22:L6:action:389` | Le test de Left est situé dans quatorze ouvertures candidates sans identifier la pièce à déplacer ni celle déjà reconnue à A1. |
| ETAG | 1.9 (3) | `ETAG:L5:action:131` | La conservation d'un contexte réussi ne dit plus qu'il reste cinq gestes d'approche, quelle ouverture est visée ni quelles cases connues se trouvent au-delà. |
| EVAS | 1.8 (3) | `EVAS:L6:action:86` | Le cycle mesuré de 160 frames est présenté comme une arrivée « over 160 frames » ; l'emplacement d'arrêt et la fenêtre d'arrivée restent implicites. |
| FITE | 2.0 (3) | `FITE:L6:action:64` | Les coûts 0.638533... et 10.507830... cachent le motif physique de Right : le rival le plus proche reste à deux cases plutôt qu'une après Down. |
| FUIT | 1.7 (3) | `FUIT:L6:action:174` | Le jalon pickup devient « next capture » ; le ramassage d'un obstacle dans quatorze commandes, utile à la fermeture des retraites, disparaît. |
| G50T | 2.0 (3) | `G50T:L7:action:301` | Un contact lié à une obstruction remplace la traversée finale enregistrée, ses deux contacts maintenus et sa destination. |
| GIGO | 2.1 (3) | `GIGO:L4:action:27` | L'écart 3→2 pixels et quatre salles emportées ne localisent ni la salle choisie ni l'ouverture actuelle et celle obtenue par la suite. |
| HOLE | 2.1 (3) | `HOLE:L5:action:43` | La région partiellement coupée avec cinq poches et l'exemple correspondant ne sont pas identifiables ; cinq propositions sont accumulées. |
| ISOS | 2.0 (3) | `ISOS:L1:action:2` | L'essai d'extension est raisonnable mais le retour en 89 pixels ne dit pas quelle hauteur a changé ni ce qui est resté fixe. |
| KEYD | 2.0 (2) | `KEYD:L1:action:1` | Le motif qui relie objet et passage est annoncé sans identifier leurs formes ni l'approche de quatre commandes. |
| SB26 | 2.0 (2) | `SB26:L6:action:86` | Sélection du jeton magenta répétée quatre fois, mais case vide numéro 8 perdue. |
| SP80 | 1.9 (3) | `SP80:L6:action:82` | Douze mouvements restent pour la barre ; zéro ouverture sur quatre après ce geste paraît contradictoire si le lecteur ignore que la préparation continue avant émission. |
| SS03 | 2.5 (3) | `SS03:L8:action:343` | Le Why donne les passages ouvert/fermé mais mélange la marche d'approche actuelle et la traction ultérieure ; le retour efface cinq changements physiques. |
| SS04 | 2.4 (4) | `SS04:L8:action:443` | La dernière action parle d'un appui à maintenir alors que les faits indiquent l'arrivée de l'acteur à la sortie. |
| SWCH | 2.1 (3) | `SWCH:L6:action:160` | Le classement abstrait « farthest step » remplace la case sombre, la lumière atteinte en quatre commandes et la réserve de 39 déplacements. |
| THER | 2.5 (3) | `THER:L6:action:47` | La solution unique et le tube à étendre de zéro à quatre cases sont noyés dans une chaîne de comptes sans repère du tube. |
| TU93 | 2.4 (3) | `TU93:L9:action:205` | « avoids the projected position of the guard » ne nomme ni arrivée, ni moment, ni patrouilles/poursuivant distincts. |

## Producteurs et tests proposés

### CD82

- Producteur : `surface-copy.ts → choice-visual-rationales.ts::surfaceCopyChoice`.
- Périmètre F : 6/6 niveaux, 111 commandes ; 4/111 opérations relues par échantillons.
- Prochaine vérification : Injecter le fait next-pose/next-mark dans Why et Check ; conserver l'absence de peinture pendant un positionnement. Tester swatch, control puis stamp séparément.
- Reçu : [CD82.json](../sic-choice-rationale-109/candidate-f-native-receipts/CD82.json).

### DC22

- Producteur : `cavity-access.ts → choice-motion-rationales.ts::cavityAccessChoice ; branches communes de contrôle/contact`.
- Périmètre F : 6/6 niveaux, 630 commandes ; 3/630 opérations relues par échantillons.
- Prochaine vérification : Rejouer la décision et garder le repère visuel des deux pièces, la réponse réelle et l'ouverture testée ; une absence de mouvement ne doit pas établir le rôle d'une pièce.
- Reçu : [DC22.json](../sic-choice-rationale-109/candidate-f-native-receipts/DC22.json).

### ETAG

- Producteur : `switched-surface.ts → choice-route-rationales.ts::surfaceChoiceRationale`.
- Périmètre F : 6/6 niveaux, 274 commandes ; 3/274 opérations relues par échantillons.
- Prochaine vérification : Lire A130→A131 puis jusqu'au passage ; distinguer marche sur la même surface, entrée et arrivée sur une autre surface, avec preuve du franchissement antérieur.
- Reçu : [ETAG.json](../sic-choice-rationale-109/candidate-f-native-receipts/ETAG.json).

### EVAS

- Producteur : `lit-route.ts → choice-spatial-rationales.ts::lightRouteChoice`.
- Périmètre F : 6/6 niveaux, 86 commandes ; 3/86 opérations relues par échantillons.
- Prochaine vérification : Dissocier période et décalage d'arrivée ; tracer l'exposition aux cases traversées et vérifier que l'exposition est classée avant la distance à A1.
- Reçu : [EVAS.json](../sic-choice-rationale-109/candidate-f-native-receipts/EVAS.json).

### FITE

- Producteur : `observed-survival.ts → choice-progress-rationales.ts::survivalChoiceRationale`.
- Périmètre F : 6/6 niveaux, 64 commandes ; 3/64 opérations relues par échantillons.
- Prochaine vérification : Produire la séparation des rivaux depuis les projections retenues ; vérifier le compteur d'un tour restant et la position survivante. Ne pas arrondir le score en lui inventant une unité physique.
- Reçu : [FITE.json](../sic-choice-rationale-109/candidate-f-native-receipts/FITE.json).

### FUIT

- Producteur : `gripped-pursuit.ts / famille reactive target → choice-motion-rationales.ts::reactiveApproachChoice`.
- Périmètre F : 6/6 niveaux, 190 commandes ; 3/190 opérations relues par échantillons.
- Prochaine vérification : Cas commun à rapprocher : dans reactiveApproachChoice, milestone === 'pickup' est actuellement rendu par noun('capture'). Tester que pickup désigne la prise de l'obstacle et le bénéfice projeté, tandis qu'un contact final conserve son autre sens.
- Reçu : [FUIT.json](../sic-choice-rationale-109/candidate-f-native-receipts/FUIT.json).

### G50T

- Producteur : `replay-access.ts → choice-route-rationales.ts::replayChoiceRationale ; contrôle réutilisé commun`.
- Périmètre F : 7/7 niveaux, 301 commandes ; 3/301 opérations relues par échantillons.
- Prochaine vérification : Reprendre le pas de rejeu 17 dans la preuve native, les deux appuis simultanés et le transfert observé ; distinguer préparation, maintien et traversée.
- Reçu : [G50T.json](../sic-choice-rationale-109/candidate-f-native-receipts/G50T.json).

### GIGO

- Producteur : `nested-passage.ts → choice-spatial-rationales.ts::nestedPassageChoice`.
- Périmètre F : 6/6 niveaux, 70 commandes ; 3/70 opérations relues par échantillons.
- Prochaine vérification : Comparer emplacement immédiat et arrangement final ; attacher dimensions/ouverture/source/sortie aux faits géométriques retenus et vérifier la ligne finale à A70.
- Reçu : [GIGO.json](../sic-choice-rationale-109/candidate-f-native-receipts/GIGO.json).

### HOLE

- Producteur : `legend-recolor.ts → choice-visual-rationales.ts::legendRecolorChoice`.
- Périmètre F : 6/6 niveaux, 78 commandes ; 3/78 opérations relues par échantillons.
- Prochaine vérification : Nommer un repère unique de région et d'exemple ; distinguer sélection de la couleur, coloration et conservation de la légende. Tester particulièrement le contour tronqué.
- Reçu : [HOLE.json](../sic-choice-rationale-109/candidate-f-native-receipts/HOLE.json).

### ISOS

- Producteur : `facet-growth.ts → choice-structure-rationales.ts::facetGrowthRationale`.
- Périmètre F : 6/6 niveaux, 33 commandes ; 3/33 opérations relues par échantillons.
- Prochaine vérification : Relire A1→A2 ; Check doit cibler sommet/faces/bases et Observed doit rendre la hauteur mesurée avant réemploi. À A33 identifier la dernière face au lieu de « 1 remaining piece ».
- Reçu : [ISOS.json](../sic-choice-rationale-109/candidate-f-native-receipts/ISOS.json).

### KEYD

- Producteur : `inventory-access.ts → choice-access-rationales.ts::inventoryAccessChoice`.
- Périmètre F : 6/6 niveaux, 153 commandes ; 2/153 opérations relues par échantillons.
- Prochaine vérification : Distinguer marche préparatoire, contact de prise et transfert confirmé ; l'inventaire opaque ne doit pas devenir une acquisition certaine avant son retour.
- Reçu : [KEYD.json](../sic-choice-rationale-109/candidate-f-native-receipts/KEYD.json).

### SB26

- Producteur : `slot-transfer.ts → choice-structure-rationales.ts::slotTransferRationale`.
- Périmètre F : 8/8 niveaux, 124 commandes ; 2/124 opérations relues par échantillons.
- Prochaine vérification : Exposer la case cible et sa référence ; Check de sélection conserve les contenus de cases, puis Check de placement les distingue. A124 garde les huit correspondances avant soumission.
- Reçu : [SB26.json](../sic-choice-rationale-109/candidate-f-native-receipts/SB26.json).

### SP80

- Producteur : `branch-alignment.ts → choice-motion-rationales.ts::branchAlignmentChoice`.
- Périmètre F : 6/6 niveaux, 110 commandes ; 3/110 opérations relues par échantillons.
- Prochaine vérification : Identifier barre droite, position prévue, deux branches déviées et accès gardé pour deux pièces ; séparer le prochain mouvement du lancement A110.
- Reçu : [SP80.json](../sic-choice-rationale-109/candidate-f-native-receipts/SP80.json).

### SS03

- Producteur : `pull-circuit famille → choice-transport-rationales.ts::pullCircuitChoice`.
- Périmètre F : 8/8 niveaux, 491 commandes ; 3/491 opérations relues par échantillons.
- Prochaine vérification : Lire la séquence d'approche jusqu'à libération ; Check et Observed doivent conserver position de l'acteur, charge, appui relâché, passage ouvert et passage fermé.
- Reçu : [SS03.json](../sic-choice-rationale-109/candidate-f-native-receipts/SS03.json).

### SS04

- Producteur : `bound-exchange famille → choice-transport-rationales.ts::boundExchangeChoice`.
- Périmètre F : 8/8 niveaux, 443 commandes + 1 reset ; 4/444 opérations relues par échantillons.
- Prochaine vérification : Tester la priorité explicative du but terminal et la conservation réelle de l'appui ; à A364 relier le nouvel appui/passage à l'expérience, sans confondre prévision et retour.
- Reçu : [SS04.json](../sic-choice-rationale-109/candidate-f-native-receipts/SS04.json).

### SWCH

- Producteur : `framed-contact.ts → choice-route-rationales.ts::framedChoiceRationale`.
- Périmètre F : 6/6 niveaux, 198 commandes ; 3/198 opérations relues par échantillons.
- Prochaine vérification : Avant : identifier case sombre, lumière et accès ouvert ; après : dire que cette nouvelle case est traversable si le retour l'établit. A198 conserve le test d'entrée après échec de simple contact.
- Reçu : [SWCH.json](../sic-choice-rationale-109/candidate-f-native-receipts/SWCH.json).

### THER

- Producteur : `observed-prefix-quotas.ts → choice-structure-rationales.ts::prefixQuotaRationale`.
- Périmètre F : 6/6 niveaux, 47 commandes ; 3/47 opérations relues par échantillons.
- Prochaine vérification : Commencer par l'unique longueur compatible avec les quotas, localiser le tube et relier l'édition à son effet déjà observé ; vérifier tous les comptes, pas seulement la complétion.
- Reçu : [THER.json](../sic-choice-rationale-109/candidate-f-native-receipts/THER.json).

### TU93

- Producteur : `material-route.ts → choice-motion-rationales.ts::connectedMaterialChoice`.
- Périmètre F : 9/9 niveaux, 205 commandes ; 3/205 opérations relues par échantillons.
- Prochaine vérification : Conserver les positions temporelles projetées des menaces et le repère de destination ; Check doit distinguer arrivée sûre et observations qui invalident la prévision.
- Reçu : [TU93.json](../sic-choice-rationale-109/candidate-f-native-receipts/TU93.json).

## Comparaison existante qui donne le critère de réussite

**CD82 L5, action 88 — Why.**

Ancien : “The next orange mark needs the tool at the lower right. This command sets that position.”

Candidat F : “The return of action 87 supported the prediction. The search ranks the selected control first among 5 available controls with the projected fit and the remaining distance and 1 selected score exceeds 0 other scores and 1 of 1 models agrees on the projected effect.”

La perte est précise : le lecteur connaît un classement, mais ignore que Right prépare la position inférieure droite de l'outil avant la marque orange. La correction doit conserver ce fait physique, son état attendu et la preuve qui lie cette pose à la prochaine marque. Le score ne suffit pas à l'admettre en blanc.

Sources : `candidate-f-sampled-quality-review.json`, entrée CD82, exemple `CD82:L5:action:88` ; `candidate-f-sampled-quality-legacy.json.gz` ; `candidate-f-sampled-quality-corpus.json.gz`. Les références natives exactes, hash des choix et offsets d'artefacts sont copiés dans [remainder-inventory.json](remainder-inventory.json), sans nouvelle interprétation de provenance.

## Cas à rapprocher pour l'intégration commune

- **FUIT:L6:action:174** — `src/sic/choice-motion-rationales.ts::reactiveApproachChoice` : pickup milestone is rendered as capture Test proposé : Given retained milestone='pickup', show the preparatory acquisition of the obstacle and its projected use; do not relabel it as capture of a target.
- **DC22:L6:action:389; FITE:L2:action:15; THER:L1:action:1** — `src/sic/choice-motion-rationales.ts::cavityAccessChoice and src/sic/choice-input-rationale.ts` : Common exploratory constructors lack the unique visible moving piece and expected physical contrast. Test proposé : Two matched candidate shapes and an unchanged response must remain distinguishable; a negative response must not promote an unconfirmed controlled-piece identity.
- **All reviewed terminal samples except scoped inherited details** — `src/sic/resolution-language-en.ts::resultClauses and upstream native observation producers` : Common result assembly retains completion or pixel count without the domain observation needed to understand the next step. Test proposé : A terminal result keeps physical arrival/held-contact/shape-count evidence in addition to completion; missing evidence must not invent it. Review Why/Check/Observed independently.

Les fichiers `choice-*-rationales.ts` rassemblent plusieurs constructeurs. Une modification ciblée d'une famille ne doit pas emporter les autres fonctions du fichier. Grammaire, rendu, sélection générique des contrôles et composition commune des retours sont des dossiers d'intégration communs. Chaque Why, Check et Observed reste jugé séparément face au texte hérité ; une information manquante ne se répare pas par la seule victoire officielle.

## Prochaine action exacte

After the priority trio is verified and saved, begin series CD82/DC22/ETAG: read retained action contexts chronologically around CD82 L5 A88, DC22 L6 A389, ETAG L5 A131, trace selecting facts, then edit only their owned producers. Native cases modified must replay from L1 before white admission or new ratings.

État de sauvegarde : contenu préparé sans exécution locale supplémentaire ; l'environnement de travail est passé hors ligne pendant l'inventaire. Les deux blobs sont destinés au commit coordonné du lot 1. Aucune intégration sur main et aucune publication de site ne sont faites par ce document.

## Correction de la cartographie SWCH

La source de SWCH A160 est `seated-contact.ts::seatedAccessChoice`, désormais extraite dans `choice-seated-contact-rationale.ts`. L’ancienne attribution à `framedChoiceRationale` dans l’inventaire était incorrecte. Le reçu natif à venir vérifiera les nouveaux faits de carreau, lumière et ouverture.
