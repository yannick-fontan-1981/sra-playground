# Lot 2 — CATL : revue chronologique et delta des groupes

## Reprise courante — source dcbcd84b

- Branche : `codex/sic-clarity-lot-2`.
- Source native vérifiée : **`dcbcd84b121e55a51857781de9980ca40c570c91`**.
- Run [48475070372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475070372), artefact `16368360781` ; rejeu depuis L1.
- **CATL : 48 actions, six niveaux de huit gestes, mêmes commandes, mêmes frontières et même trace F** : `af1f95da9d4c8f1b78b2fd1124321b7dddf89c7e5296a10ccb11a94e49f17bd4`.
- Le résultat ci-dessus concerne CATL. Dans le même run, AR25 et BP35 se sont arrêtés pendant L5 et restent à corriger ; cette note n’annonce pas la réussite de toute la série.
- **Prochaine action exacte :** conserver ce reçu CATL pour l’intégration commune, ouvrir L5 A1→A8 (global 33→40), puis traiter la grammaire des comptes exacts A17–24/A41–48 et les retours physiques Observed. Aucune intégration sur main ni publication de site dans ce lot.

Le [delta champ par champ dcbcd84b](catl-field-delta-dcbcd84b.json) compare chaque nouveau texte au même geste sur874 et à son héritage. **Seuls les huit Why A33–40 changent.** Les 40 autres Why, les 48 Check, les 48 ensembles d’alternatives Observed, tous les faits et tous les héritages sont égaux au précédent reçu. Les 48 plateaux de décision et les 48 objets de preuve natifs sont également strictement identiques. Leur revue antérieure reste donc réutilisable sans prétendre une nouvelle lecture intégrale.

La nouvelle lecture suit A33→A40. Les huit plateaux et les huit couples de preuve avant/après ont été inspectés dans ce nouvel artefact. Cela porte à 16 les actions ayant une inspection visuelle, en comptant les 11 images antérieures identiques. Le crop de retour fait 23 pixels sur 2 : il montre le compteur et sa nouvelle couleur ; il ne montre pas la nouvelle requête. Ce défaut de liaison dans Observed reste ouvert.

## Delta éditorial vérifié

Avant, A33 disait : « A compatible rule selects the purple label when the sequence has no separate groups with the same color. The sequence has no separate groups with the same color. »

Sur le nouveau reçu : **« A compatible rule selects the purple label when the symbols of each color occupy consecutive positions. The symbols of each color occupy consecutive positions. »** Le prédicat `ONE_CONTIGUOUS_RUN_PER_TYPE` et son booléen mesuré ne changent pas. La phrase décrit un agencement immobile et retrouve le sens de l’héritage « each color appears in one continuous group ». Elle évite la double négation sans transformer une règle compatible en règle certaine.

| Action globale / L5 | Requête réellement mesurée | Propriété / label | Vérification particulière |
| --- | --- | --- | --- |
| 33 / 1 | `[11,9,9,8,8]` | vraie → violet | Un groupe par couleur ; position consécutive affirmative, bouton (44,53). |
| 34 / 2 | `[9,8,11,8,11]` | fausse → orange | Rouge et jaune sont séparés ; la couleur 9 seule n’est pas déclarée dispersée. |
| 35 / 3 | `[11,9,8,9,8]` | fausse → orange | Couleur9 et rouge sont séparés ; jaune reste seul. |
| 36 / 4 | `[9,8,8,11,11]` | vraie → violet | Trois groupes continus ; même propriété, nouveau contenu. |
| 37 / 5 | `[8]` | vraie → violet | Un seul symbole satisfait la propriété ; aucune exigence inventée de plusieurs couleurs. |
| 38 / 6 | `[11]` | vraie → violet | Même cas limite avec jaune ; aucune dépendance implicite à rouge. |
| 39 / 7 | `[8,11,8]` | fausse → orange | Une seule couleur séparée suffit. Le faux reste existentiel. |
| 40 / 8 | `[9,8,9]` | fausse → orange | Couleur9 seule séparée ; huitième repère orange et témoin de fin indépendants du Why. |

À A39, le candidat conserve **« The sequence has separate groups with the same color. »** L’héritage disait « a color appears in more than one separate group ». Les positions de contre-exemple sont `[[0,0],[2,2]]` et seule la couleur 8 se répète. Le texte n’affirme pas que chaque couleur est dispersée. Cette distinction est aussi protégée par le test où une couleur se sépare alors que deux autres restent groupées.

**Why : huit verdicts deviennent favorables**, sous réserve de l’admission commune. Les réponses, les labels, les deux règles compatibles, la correspondance vrai/faux et les coordonnées du bouton restent traçables aux mêmes faits.

**Check : huit relectures favorables, textes inchangés.** A33 demande le nouveau contexte ou la fin du niveau ; A34→A39 suivent le compteur 1/8→7/8 et la couleur attendue ; A40 distingue le huitième repère et la fin officielle. Les preuves inspectées montrent ces nouvelles couleurs dans l’ordre : violet, orange, orange, violet, violet, violet, orange, orange.

**Observed : héritage orange conservé aux huit gestes**, comme aux 40 autres. Chaque alternative générique perd encore le repère coloré, le compte obtenu ou la séquence suivante. A40 dit seulement « SIC completed level 5. » dans les candidats, alors que l’héritage conserve le dernier repère orange et 8/8 dans l’animation. Les alternatives restent exclusives dans le viewer.

| Champ, cumul sur 48 actions | Texte favorable | Héritage conservé |
| --- | ---: | ---: |
| Why | 32 | 16 : A17–24 et A41–48 |
| Check | 48 | 0 |
| Observed | 0 | 48 |

Le registre commun reste inchangé. Aucun champ n’est blanchi automatiquement par cette note.

## Note locale liée au source dcbcd84b

**3,9/5 provisoire sur les 48 actions vérifiées par revue initiale et delta.** La note précédente 3,8 reste attachée au source 874, dans l’archive ci-dessous.

| Axe | Note /5 | Justification du delta |
| --- | ---: | --- |
| Clarté | 4 | Huit Why de continuité des couleurs deviennent directs, y compris les séquences d’un symbole. Les 16 Why de comptes exacts restent moins clairs que l’héritage. |
| Fidélité | 4 | Prédicats, booléens, labels et consensus inchangés ; les Observed perdent toujours des faits physiques. |
| Continuité | 3 | Les Check ferment le lien condition→soumission, mais les retours génériques n’explicitent toujours pas la nouvelle séquence et le compteur. |
| Preuves | 3,5 | Identité de 48 faits/plateaux/preuves ; 16 actions visuellement inspectées au total. Le crop du compteur ne suffit pas à illustrer la séquence suivante. |
| Couverture décisive | 5 | 29/29 moments ont les trois candidats, les faits et l’ancrage préalable ; 0/29 admissions sémantiques communes. |

Calcul : `(4+4+3+3,5+5)/5=3,9`. Les 25 moments du sélecteur existant sont inchangés ; les quatre moments chronologiques ajoutés restent A22, A23, A37 et A39. La couverture est une mesure de présence du contenu, sans transformer les 48 Observed en résultats qualifiés.

## Empreintes et actions à ouvrir

- Archive native dcb : `65d393c14a974a49091deede43a746fce01b1b2f3753f19534fd73e58cd4100e`.
- Archive native décompressée : `30466e1d8a0567067d4da41339da4017a568a6810007d0d248a48097b3472c2a`.
- Ensemble des 48 textes comparés : `9953d4923667579b3cb80cfa78f5fa7f6f7b4301007022a9b61db62acc9d4a86`.
- JSON de delta : `c91155e4a79544fdaa09696f1434a93368fbb2a59db7b976b46086438de62dca`.
- A33, ligne native 33, SHA : `3c78acd7166dae6d547888b2320016056b0479d1f7555d82d440c53a65b48548` ; faits : `e23cd0c686c60e21cd8e79955ca1af79b3e5f9cf9c44493ad864839c39a69c0e`.
- A39, faits : `6bdd6b5b723d56e3fb971910be4623488897035e137967b5cba17633df80a74f`.
- A40, ligne native 40, SHA : `4cdf232d9d5477872121283534be6801cc456ff95d1b37995dae6a40d6e50e7e`.

Dans Playground de ce SHA : **CATL → SIC → niveau 1**, ouvrir Resolution Summary puis **L5 A1→A8 / global 33→40** dans l’ordre. Pour les cas les plus instructifs : **global 33** (groupes), **global 37** (un symbole), **global 39** (une seule couleur séparée), **global 40** (huitième repère). Pour l’intégration commune ensuite : **L3 A1/global 17** et **L6 A1/global 41** pour les comptes exacts ; **L6 A8/global 48** pour le retour de victoire.

## Archive de la revue initiale — source 874aeb06

Les sections suivantes décrivent l’état relu avant le correctif des groupes. Les demandes de rejeu qu’elles contiennent sont historiques ; le rejeu et le delta ci-dessus les ont satisfaites.


### Reprise vérifiée

- Branche : `codex/sic-clarity-lot-2`.
- Source effectivement rejouée et relue : **`874aeb063c4f63bbbe7b9abf35fe207809b4cccb`**.
- Base main : `966661d1a2537918c5bb9be20f980efafdabd2ef`, incluant la PR #318.
- Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648` ; [reçu F CATL](../sic-choice-rationale-109/candidate-f-native-receipts/CATL.json).
- Rejeu depuis L1 : run [48468246045](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468246045), job `148885648545`, artefact `16365410739`.
- Résultat : **48 actions, six niveaux de huit actions, même trace et mêmes frontières que F**. Trace : `af1f95da9d4c8f1b78b2fd1124321b7dddf89c7e5296a10ccb11a94e49f17bd4`.
- Audit : aucun Why manquant ; aucun choix invalide ni preuve future, étrangère ou non traçable. Les 48 décisions restent non admises dans le registre commun.
- **Prochaine action exacte :** rejouer CATL depuis L1 sur le commit contenant le correctif « consecutive positions », comparer les 48 commandes et les six frontières à F, puis relire Why aux actions 33–40. Les verdicts Check et Observed restent indépendants.

La [revue champ par champ](catl-field-review-874aeb06.json) conserve chaque texte hérité, chaque candidat composé, les faits, leurs empreintes, les références et la position du reçu dans `CATL/native.jsonl.audit.jsonl.gz`. Les 48 actions ont été relues **dans l'ordre**, et les 144 champs ont un verdict motivé. Les plateaux de décision et les preuves natives des actions **1, 2, 17, 25, 33, 34, 39, 41, 42, 47, 48** ont aussi été inspectés. Il ne s'agit pas d'une inspection visuelle des 48 actions.

### Résultat éditorial indépendant par champ

| Champ | Texte favorable à une admission ultérieure | Héritage orange maintenu | Absent |
| --- | ---: | ---: | ---: |
| Why | 24 : L1, L2, L4 | 24 : L3, L5, L6 | 0 |
| Check | 48 | 0 | 0 |
| Observed | 0 | 48 | 0 |

Un verdict favorable porte sur le texte comparé à l'héritage de la **même action**. Il ne change pas la couleur du viewer, ne modifie pas le registre commun et ne vaut pas qualification de toutes les preuves visuelles. Les tableaux `composed.observed` contiennent des **alternatives exclusives** : le viewer en choisit une. Leur présence répétée dans l'ancien runner de revue n'est pas un doublon de rendu et ne pénalise pas cette note.

Le défaut initial était visible dès A1 : « deux règles s'accordent » ne permettait pas de comprendre que la présence d'un symbole rouge sélectionnait violet. Le producteur conserve maintenant le prédicat réellement calculé, la valeur courante, le vrai/faux, la correspondance avec le label, le bouton choisi et le consensus des autres règles compatibles. A2 montre explicitement pourquoi l'absence du rouge inverse le label. Il n'est plus nécessaire de reconstruire cette liaison à partir des exemples seul.

### Lecture des six niveaux

| Actions globales | Propriété retenue par SIC | Ce que la lecture dans l'ordre vérifie | Lacune restante |
| --- | --- | --- | --- |
| 1–8 | Présence de rouge | A1 : rouge présent → violet ; A2 : zéro rouge → orange ; A4 : le rouge réapparaît. Les exemples sont réutilisés, pas le label. | Observed ne nomme ni la nouvelle séquence, ni le repère coloré, ni le compte obtenu. |
| 9–16 | Même couleur aux deux extrémités | A9 différent → orange ; A10 égal → violet ; A11 différent → orange. La nouvelle propriété est explicite dès l'entrée du niveau. | Même perte dans Observed. |
| 17–24 | Exactement deux cyan | A17–18 : deux ; A19 : trois ; A22 : un ; A23 : zéro. La règle d'égalité et chacune des mesures sont conservées. | « count … equals 2 symbols » est moins naturel que l'héritage « exactly 2 cyan symbols ». |
| 25–32 | Chaque paire adjacente possède deux couleurs différentes | A25–26 : un contre-exemple suffit ; A27 : toutes les paires passent. La propriété universelle et son contre-exemple existentiel restent distincts. | Observed ne ferme pas le Check physique. |
| 33–40 | Chaque couleur présente forme un seul groupe continu | A33 vrai ; A34 deux couleurs séparées ; A37 un seul symbole ; A39 seule une couleur se répète en deux groupes. | « no separate groups with the same color » impose une négation inutile pour expliquer la condition positive. |
| 41–48 | Extrémités égales ET exactement un jaune | A41 : faux/vrai ; A42 : vrai/vrai ; A44 : faux/faux ; A47 : vrai/faux. La conjonction ne se réduit jamais à une seule condition. | Compte exact maladroit ; Observed final perd le dernier repère orange et 8/8. |

Les six premières soumissions utilisent un Check prudent « prochaine séquence ou fin officielle » : le compteur spécifique n'est pas encore confirmé dans cette branche. Les 42 suivantes utilisent le compteur réellement mesuré, sa couleur suivante et son dénominateur huit. Le texte ne prend pas l'attente pour une acceptation déjà acquise.

### Comparaisons sur les mêmes actions

#### Action globale 1 — L1, geste 1

**Why, héritage :**

> All 2 tested rules that fit the 20 examples place this sequence in the purple group. One of those rules checks whether the sequence contains at least one red symbol. In this sequence, there is 1 red symbol. The condition holds, which gives the predicted group under that rule.

**Why, composé natif :**

> 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the sequence contains a red symbol. This sequence contains 1 red symbol. This condition holds, so this rule selects the purple label at pixel (44, 53). Both rules agree on the purple label.

La propriété calculée est vraie et sélectionne violet au pixel (44, 53). Les 2 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. Le compte réel de rouge (1) est conservé. La correspondance condition vraie → violet / condition fausse → orange devient explicite, alors que l'héritage disait seulement « predicted group under that rule ».

**Check, héritage :**

> Submit the purple label. Check whether the game accepts it and shows the next sequence or completes the level.

**Check, composé natif :**

> Select the purple label at pixel (44, 53). Check whether the game shows the next sequence or the game completes this level.

Le bouton violet est identifié par ses coordonnées. La première soumission du niveau demande une nouvelle séquence ou la fin officielle, sans annoncer une acceptation acquise ni inventer le compteur encore non confirmé. Les deux retours attendus de l'héritage sont conservés.

**Observed, héritage :**

> The board displayed the next sequence and filled the next progress mark with purple. 1 of 8 marks in that sequence counter are now filled.

**Observed, candidats exclusifs :**

> 52 pixels changed. / The return supported the prediction after Click.

Le changement de pixels ou le soutien générique à la prédiction ne répond pas au Check physique. L'héritage montre la nouvelle séquence, le prochain repère violet et le compteur 1/8. Chaque candidat perd ces trois faits utiles ; Observed demeure orange indépendamment de Why et Check. Les chaînes sont des alternatives exclusives.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:645b3c0a4e06f244` ; `queryValues=[8, 9, 9, 9]`, COUNT:8=1, `ruleWitness.result=true`, label `15` ; faits SHA256 `09183c22a7aa3c55df0d9628bd0d7c6eb9d79121eebe3b40031da303bcc596f3`. Reçu natif ligne **1** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

#### Action globale 2 — L1, geste 2

**Why, héritage :**

> The visible examples match the preceding round. All 2 tested rules that fit the 20 examples place this sequence in the orange group. One of those rules checks whether the sequence contains at least one red symbol. In this sequence, there are 0 red symbols. The condition does not hold, which gives the predicted group under that rule.

**Why, composé natif :**

> The examples stay unchanged. 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the sequence contains a red symbol. This sequence contains 0 red symbols. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

La propriété calculée est fausse et sélectionne orange au pixel (57, 53). Les 2 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. Le compte réel de rouge (0) est conservé. La correspondance condition vraie → violet / condition fausse → orange devient explicite, alors que l'héritage disait seulement « predicted group under that rule ».

**Check, héritage :**

> Check for the next sequence and the next mark filled with orange, bringing the counter to 2 of 8.

**Check, composé natif :**

> The counter has 1 of 8 filled marks. Check whether the next mark becomes orange. 2 of 8 marks should be filled. Check whether the game shows the next sequence.

Le compteur mesuré 1/8 motive l'attente 2/8. La couleur orange du prochain repère et la nouvelle séquence sont conservées. Le présent mesuré, le futur attendu et le résultat à constater restent distincts.

**Observed, héritage :**

> The board displayed the next sequence and filled the next progress mark with orange. 2 of 8 marks in that sequence counter are now filled.

**Observed, candidats exclusifs :**

> 36 pixels changed. / The return supported the prediction after Click.

Le changement de pixels ou le soutien générique à la prédiction ne répond pas au Check physique. L'héritage montre la nouvelle séquence, le prochain repère orange et le compteur 2/8. Chaque candidat perd ces trois faits utiles ; Observed demeure orange indépendamment de Why et Check. Les chaînes sont des alternatives exclusives.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:2:frame:4d5124c4ee289523` ; `queryValues=[9, 11, 9, 9, 11]`, COUNT:8=0, `ruleWitness.result=false`, label `12` ; faits SHA256 `4a962eda89155b3af80b64c10cfa2a2b2f31e67becc86b04a7fc7260a6c5b4b9`. Reçu natif ligne **2** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

#### Action globale 17 — L3, geste 1

**Why, héritage :**

> One tested rule fits all 20 examples and places this sequence in the purple group. This rule checks whether the sequence contains exactly 2 cyan symbols. In this sequence, there are 2 cyan symbols. The condition holds, which gives the predicted group under that rule.

**Why, composé natif :**

> 1 compatible rule fits all 20 examples. A compatible rule selects the purple label when the count of the cyan symbols equals 2 symbols. This sequence contains 2 cyan symbols. This condition holds, so this rule selects the purple label at pixel (44, 53).

La propriété calculée est vraie et sélectionne violet au pixel (44, 53). Les 1 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. La mesure de 2 cyan et l'égalité exacte avec deux sont fidèles, mais « the count of the cyan symbols equals 2 symbols » mélange le compte et les objets. L'héritage « contains exactly 2 cyan symbols » reste plus direct. Blocage grammatical commun, sans admission.

**Check, héritage :**

> Submit the purple label. Check whether the game accepts it and shows the next sequence or completes the level.

**Check, composé natif :**

> Select the purple label at pixel (44, 53). Check whether the game shows the next sequence or the game completes this level.

Le bouton violet est identifié par ses coordonnées. La première soumission du niveau demande une nouvelle séquence ou la fin officielle, sans annoncer une acceptation acquise ni inventer le compteur encore non confirmé. Les deux retours attendus de l'héritage sont conservés.

**Observed, héritage :**

> The board displayed the next sequence and filled the next progress mark with purple. 1 of 8 marks in that sequence counter are now filled.

**Observed, candidats exclusifs :**

> 36 pixels changed. / The return supported the prediction after Click.

Le changement de pixels ou le soutien générique à la prédiction ne répond pas au Check physique. L'héritage montre la nouvelle séquence, le prochain repère violet et le compteur 1/8. Chaque candidat perd ces trois faits utiles ; Observed demeure orange indépendamment de Why et Check. Les chaînes sont des alternatives exclusives.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:17:frame:56b919b4600f72a2` ; `queryValues=[8, 8, 8, 9, 9]`, COUNT:9=2, `ruleWitness.result=true`, label `15` ; faits SHA256 `4e809bf176e993f7b9af8483ef28da0a3dbe0dc0ab39bdff5821afa1361921dd`. Reçu natif ligne **17** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

#### Action globale 33 — L5, geste 1

**Why, héritage :**

> All 2 tested rules that fit the 20 examples place this sequence in the purple group. One of those rules checks whether each color appears in one continuous group. In this sequence, each color appears in one continuous group. The condition holds, which gives the predicted group under that rule.

**Why, composé natif :**

> 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the sequence has no separate groups with the same color. The sequence has no separate groups with the same color. This condition holds, so this rule selects the purple label at pixel (44, 53). Both rules agree on the purple label.

La propriété calculée est vraie et sélectionne violet au pixel (44, 53). Les 2 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. ONE_CONTIGUOUS_RUN_PER_TYPE=true est fidèle à [11, 9, 9, 8, 8]. La formulation négative « no separate groups with the same color » est moins directe que l'héritage « each color appears in one continuous group ». Correctif propre préparé : « the symbols of each color occupy consecutive positions » ; le cas faux doit rester existentiel. Cette correction ultérieure n'est pas créditée au SHA relu.

**Check, héritage :**

> Submit the purple label. Check whether the game accepts it and shows the next sequence or completes the level.

**Check, composé natif :**

> Select the purple label at pixel (44, 53). Check whether the game shows the next sequence or the game completes this level.

Le bouton violet est identifié par ses coordonnées. La première soumission du niveau demande une nouvelle séquence ou la fin officielle, sans annoncer une acceptation acquise ni inventer le compteur encore non confirmé. Les deux retours attendus de l'héritage sont conservés.

**Observed, héritage :**

> The board displayed the next sequence and filled the next progress mark with purple. 1 of 8 marks in that sequence counter are now filled.

**Observed, candidats exclusifs :**

> 68 pixels changed. / The return supported the prediction after Click.

Le changement de pixels ou le soutien générique à la prédiction ne répond pas au Check physique. L'héritage montre la nouvelle séquence, le prochain repère violet et le compteur 1/8. Chaque candidat perd ces trois faits utiles ; Observed demeure orange indépendamment de Why et Check. Les chaînes sont des alternatives exclusives.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:33:frame:132d37e8385833f9` ; `queryValues=[11, 9, 9, 8, 8]`, ONE_CONTIGUOUS_RUN_PER_TYPE=true, `ruleWitness.result=true`, label `15` ; faits SHA256 `e23cd0c686c60e21cd8e79955ca1af79b3e5f9cf9c44493ad864839c39a69c0e`. Reçu natif ligne **33** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

#### Action globale 39 — L5, geste 7

**Why, héritage :**

> The visible examples match the preceding round. All 2 tested rules that fit the 20 examples place this sequence in the orange group. One of those rules checks whether each color appears in one continuous group. In this sequence, a color appears in more than one separate group. The condition does not hold, which gives the predicted group under that rule.

**Why, composé natif :**

> The examples stay unchanged. 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the sequence has no separate groups with the same color. The sequence has separate groups with the same color. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

La propriété calculée est fausse et sélectionne orange au pixel (57, 53). Les 2 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. ONE_CONTIGUOUS_RUN_PER_TYPE=false est fidèle à [8, 11, 8]. La formulation négative « no separate groups with the same color » est moins directe que l'héritage « each color appears in one continuous group ». Correctif propre préparé : « the symbols of each color occupy consecutive positions » ; le cas faux doit rester existentiel. Cette correction ultérieure n'est pas créditée au SHA relu.

**Check, héritage :**

> Check for the next sequence and the next mark filled with orange, bringing the counter to 7 of 8.

**Check, composé natif :**

> The counter has 6 of 8 filled marks. Check whether the next mark becomes orange. 7 of 8 marks should be filled. Check whether the game shows the next sequence.

Le compteur mesuré 6/8 motive l'attente 7/8. La couleur orange du prochain repère et la nouvelle séquence sont conservées. Le présent mesuré, le futur attendu et le résultat à constater restent distincts.

**Observed, héritage :**

> The board displayed the next sequence and filled the next progress mark with orange. 7 of 8 marks in that sequence counter are now filled.

**Observed, candidats exclusifs :**

> 52 pixels changed. / The return supported the prediction after Click.

Le changement de pixels ou le soutien générique à la prédiction ne répond pas au Check physique. L'héritage montre la nouvelle séquence, le prochain repère orange et le compteur 7/8. Chaque candidat perd ces trois faits utiles ; Observed demeure orange indépendamment de Why et Check. Les chaînes sont des alternatives exclusives.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:39:frame:ffc6d6ebd7c76986` ; `queryValues=[8, 11, 8]`, ONE_CONTIGUOUS_RUN_PER_TYPE=false, `ruleWitness.result=false`, label `12` ; faits SHA256 `6bdd6b5b723d56e3fb971910be4623488897035e137967b5cba17633df80a74f`. Reçu natif ligne **39** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

#### Action globale 41 — L6, geste 1

**Why, héritage :**

> All 2 tested rules that fit the 20 examples place this sequence in the orange group. One of those rules checks whether (the first and last symbols have the same color) and (the sequence contains exactly 1 yellow symbol). In this sequence, the first and last symbols have different colors and there is 1 yellow symbol. The condition does not hold, which gives the predicted group under that rule.

**Why, composé natif :**

> 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the first symbol and the last symbol have the same color and the count of the yellow symbols equals 1 symbol. The first symbol and the last symbol have different colors. This sequence contains 1 yellow symbol. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

La propriété calculée est fausse et sélectionne orange au pixel (57, 53). Les 2 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. Les deux caractéristiques sont conservées séparément : ENDPOINT_EQUAL=false, COUNT:11=1. La conjonction donne bien fausse. Le lien condition/label progresse, mais « count ... equals 1 symbol » reste moins clair que le « exactly 1 yellow symbol » hérité ; blocage grammatical commun.

**Check, héritage :**

> Submit the orange label. Check whether the game accepts it and shows the next sequence or completes the level.

**Check, composé natif :**

> Select the orange label at pixel (57, 53). Check whether the game shows the next sequence or the game completes this level.

Le bouton orange est identifié par ses coordonnées. La première soumission du niveau demande une nouvelle séquence ou la fin officielle, sans annoncer une acceptation acquise ni inventer le compteur encore non confirmé. Les deux retours attendus de l'héritage sont conservés.

**Observed, héritage :**

> The board displayed the next sequence and filled the next progress mark with orange. 1 of 8 marks in that sequence counter are now filled.

**Observed, candidats exclusifs :**

> 68 pixels changed. / The return supported the prediction after Click.

Le changement de pixels ou le soutien générique à la prédiction ne répond pas au Check physique. L'héritage montre la nouvelle séquence, le prochain repère orange et le compteur 1/8. Chaque candidat perd ces trois faits utiles ; Observed demeure orange indépendamment de Why et Check. Les chaînes sont des alternatives exclusives.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:41:frame:552aa8d3e9469d09` ; `queryValues=[9, 11, 8]`, ENDPOINT_EQUAL=false, COUNT:11=1, `ruleWitness.result=false`, label `12` ; faits SHA256 `7774d3b0249017804a0ee665ea35aea5fef25e3cfdc4a1e570e915471b9bd8cf`. Reçu natif ligne **41** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

#### Action globale 47 — L6, geste 7

**Why, héritage :**

> The visible examples match the preceding round. All 2 tested rules that fit the 20 examples place this sequence in the orange group. One of those rules checks whether (the first and last symbols have the same color) and (the sequence contains exactly 1 yellow symbol). In this sequence, the first and last symbols have the same color and there are 0 yellow symbols. The condition does not hold, which gives the predicted group under that rule.

**Why, composé natif :**

> The examples stay unchanged. 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the first symbol and the last symbol have the same color and the count of the yellow symbols equals 1 symbol. The first symbol and the last symbol have the same color. This sequence contains 0 yellow symbols. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

La propriété calculée est fausse et sélectionne orange au pixel (57, 53). Les 2 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. Les deux caractéristiques sont conservées séparément : ENDPOINT_EQUAL=true, COUNT:11=0. La conjonction donne bien fausse. Le lien condition/label progresse, mais « count ... equals 1 symbol » reste moins clair que le « exactly 1 yellow symbol » hérité ; blocage grammatical commun.

**Check, héritage :**

> Check for the next sequence and the next mark filled with orange, bringing the counter to 7 of 8.

**Check, composé natif :**

> The counter has 6 of 8 filled marks. Check whether the next mark becomes orange. 7 of 8 marks should be filled. Check whether the game shows the next sequence.

Le compteur mesuré 6/8 motive l'attente 7/8. La couleur orange du prochain repère et la nouvelle séquence sont conservées. Le présent mesuré, le futur attendu et le résultat à constater restent distincts.

**Observed, héritage :**

> The board displayed the next sequence and filled the next progress mark with orange. 7 of 8 marks in that sequence counter are now filled.

**Observed, candidats exclusifs :**

> 20 pixels changed. / The return supported the prediction after Click.

Le changement de pixels ou le soutien générique à la prédiction ne répond pas au Check physique. L'héritage montre la nouvelle séquence, le prochain repère orange et le compteur 7/8. Chaque candidat perd ces trois faits utiles ; Observed demeure orange indépendamment de Why et Check. Les chaînes sont des alternatives exclusives.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:47:frame:dbdd58fb5e9f2e02` ; `queryValues=[8, 8]`, ENDPOINT_EQUAL=true, COUNT:11=0, `ruleWitness.result=false`, label `12` ; faits SHA256 `b6cd74fad93139f8dae66912d86a00d18aac574a8b3c4dda89fab51edddfdf88`. Reçu natif ligne **47** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

#### Action globale 48 — L6, geste 8

**Why, héritage :**

> The visible examples match the preceding round. All 2 tested rules that fit the 20 examples place this sequence in the orange group. One of those rules checks whether (the first and last symbols have the same color) and (the sequence contains exactly 1 yellow symbol). In this sequence, the first and last symbols have different colors and there are 0 yellow symbols. The condition does not hold, which gives the predicted group under that rule.

**Why, composé natif :**

> The examples stay unchanged. 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the first symbol and the last symbol have the same color and the count of the yellow symbols equals 1 symbol. The first symbol and the last symbol have different colors. This sequence contains 0 yellow symbols. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

La propriété calculée est fausse et sélectionne orange au pixel (57, 53). Les 2 prédictions compatibles concordent avant le clic ; le texte conserve l'incertitude de la règle compatible. Les deux caractéristiques sont conservées séparément : ENDPOINT_EQUAL=false, COUNT:11=0. La conjonction donne bien fausse. Le lien condition/label progresse, mais « count ... equals 1 symbol » reste moins clair que le « exactly 1 yellow symbol » hérité ; blocage grammatical commun.

**Check, héritage :**

> The counter has 7 of 8 marks filled. Test whether this submission fills it and completes the level.

**Check, composé natif :**

> The counter has 7 of 8 filled marks. Check whether the next mark becomes orange. All 8 marks should be filled. Check whether the game completes this level.

Les 7/8 repères mesurés avant le clic sont conservés ; le texte identifie la couleur orange du dernier repère, puis demande séparément la fin officielle. Il garde l'incertitude de l'héritage et ajoute où regarder.

**Observed, héritage :**

> The animation shows the last progress mark fill with orange. All 8 marks are filled, and the game confirms completion. The game recorded another completed level.

**Observed, candidats exclusifs :**

> SIC completed level 6.

Chaque candidat atteste seulement la fin du niveau 6. L'héritage conserve le dernier repère orange, le compteur 8/8 et la confirmation officielle. Le témoin d'animation est disponible dans le reçu, mais ces faits ne sont pas verbalisés ; Observed demeure orange. Les chaînes sont des alternatives exclusives, pas un doublon du viewer.

**Preuve de la décision :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:48:frame:94a2ef962677422f` ; `queryValues=[8, 9]`, ENDPOINT_EQUAL=false, COUNT:11=0, `ruleWitness.result=false`, label `12` ; faits SHA256 `28b02788699675bb92b3876ad83b3b7e18d9e58080bc47469d57ddb6b7076f6d`. Reçu natif ligne **48** ; les régions de requête et de compteur sont conservées dans le JSON de revue.

### Correctif propre préparé après cette revue

Seul `choice-labeled-rule-rationale.ts` change pour la propriété `ONE_CONTIGUOUS_RUN_PER_TYPE` :

- positif : **« The symbols of each color occupy consecutive positions. »** ;
- faux : **« The sequence has separate groups with the same color. »**.

La première clause utilise `occupy`, `symbol`, `each color`, `consecutive` et `position`, déjà disponibles dans la grammaire. Elle décrit une séquence immobile. La seconde reste existentielle : il suffit qu'une couleur soit séparée ; elle ne prétend pas que toutes le sont. Aucun choix, ordre, prédicat, compteur ou retour du moteur n'est modifié.

Les **7 tests locaux passent**. Le nouveau contre-exemple `[8,9,9,8,11]` sépare seulement le rouge : bleu et jaune restent chacun dans un groupe. Le prédicat calculé faux entraîne orange sans négation fautive de « each color ». Les six autres tests gardent les cas rouge présent/absent, conjonction fausse/vraie, dernier repère, données insuffisantes ou contradictoires et immutabilité de la capture. Le résultat natif du futur commit reste à rejouer ; la note ci-dessous ne crédite pas ce changement.

### Propositions pour l'intégration commune

#### Compte exact : A17–24 et A41–48

Le producteur dispose de `COUNT:<couleur>`, de la valeur attendue et de la mesure courante. La grammaire actuelle produit « count … equals N symbols ». Prévoir une quantification exacte générale qui rende « contains exactly N … symbols » sans changer le sens des autres comparateurs. Le test doit opposer égalité, différence, moins, au plus, plus et au moins ; couvrir zéro, un et plusieurs ; conserver les inversions NOT. Sur CATL41, vérifier que le faux des extrémités et le vrai de COUNT:11=1 restent distincts. Aucun patch de grammaire commun n'est inclus ici.

#### Retour physique : 48 Observed

Chaque candidat générique perd les faits déjà présents dans le retour hérité : nouvelle séquence, couleur du repère, compte courant ; aux fins de niveau, dernier repère visible dans l'animation, huit repères et verdict officiel. Le producteur fournit déjà `resolutionFinding`, `reviewEvidence` et le témoin d'animation. Un raccord structuré au composeur commun est nécessaire.

Tests proposés : A1 premier repère violet 1/8 ; A2 repère orange 2/8 ; A41 premier repère orange 1/8 ; A48 dernier repère orange 8/8 et verdict officiel. Le test négatif doit conserver un clic sans changement et un changement de pixels sans nouvelle séquence attestée : aucun compteur ou succès ne doit être inféré des seuls pixels.

Les onze preuves inspectées montrent la bande de progression. Leur crop avant/après est utile pour le repère et son compte ; il ne montre pas la nouvelle séquence. Le plateau de décision complet conserve la requête, les deux groupes d'exemples et les labels. L'intégration du retour doit préserver ces portées au lieu de considérer l'existence d'un hash comme une preuve suffisante.

### Note sur le seul périmètre relu

**3,8/5, provisoire, source `874aeb06`, 48 actions et 144 champs relus.** Cette note suit les cinq axes pondérés à égalité du [barème](../sic-choice-rationale-109/explainability-rubric.md).

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté, vocabulaire compris | 3,5 | Propriété, valeur et mapping label explicites. Compte exact maladroit sur 16 Why, condition positive à double négation sur huit. |
| Fidélité au choix | 4 | Prédicats effectivement compatibles, mesures avant clic, consensus et incertitude conservés. Les retours composés perdent encore les faits physiques utiles. |
| Logique des enchaînements | 3 | Lien condition → label et Check aux 48 actions ; progression mesurée quand disponible. Observed ne confirme pas ce que Check demande de regarder. |
| Utilité des preuves | 3,5 | Faits, ancrages et images réelles conservés ; onze preuves inspectées. Le crop du retour montre le compteur, pas la nouvelle séquence ; revue visuelle complète ouverte. |
| Couverture des moments décisifs | 5 | **29/29** moments disposent du triplet candidat, des faits et d'un ancrage préalable. Cette présence ne vaut pas admission sémantique. |

Calcul : `(3,5 + 4 + 3 + 3,5 + 5) / 5 = 3,8`.

Le dénominateur vient de **25 moments mécaniques** : entrée et dernière action de chaque niveau, première occurrence de critère+forme, retours contradictoires, récupérations. La relecture ajoute A22 (premier compte sous deux), A23 (zéro cyan), A37 (un seul symbole) et A39 (une seule couleur séparée). L'énumération et les raisons figurent dans le JSON. Aucun niveau n'est absent du rejeu. La couverture sémantiquement admise reste **0/29**.

La note F historique **1,4/5** reste attachée à F et à ses quatre actions échantillonnées ; elle n'est pas réécrite. Aucun autre jeu et aucun correctif postérieur n'est noté ici.

### Actions exactes à ouvrir dans Playground

Sur la branche, choisir **CATL**, démarrer **SIC au niveau 1**, puis ouvrir **Resolution Summary** pour :

| Niveau | Action dans le niveau | Action globale | Question à vérifier |
| --- | ---: | ---: | --- |
| L1 | 1 puis 2 | 1, 2 | Pourquoi le rouge présent puis absent fait changer de bouton ; couleur du premier puis du deuxième repère. |
| L3 | 1, 3, 6, 7 | 17, 19, 22, 23 | Exactement deux cyan ; ne pas admettre la formulation de compte tant qu'elle reste moins claire. |
| L5 | 1, 2, 5, 7 | 33, 34, 37, 39 | Groupes continus, un seul symbole et une seule couleur séparée ; correctif propre à rejouer. |
| L6 | 1, 2, 4, 7 | 41, 42, 44, 47 | Les quatre combinaisons de vérité des deux conditions. |
| L6 | 8 | 48 | Huitième repère orange, 8/8, puis verdict officiel ; Observed reste orange. |

Le SHA et le reçu doivent correspondre au texte ouvert. L'intégration sur main, la campagne complète et la publication du site restent pour le rapprochement des cinq lots.

### Empreintes de reprise

- Archive native CATL : `d1bd3010c4c67f8bf8464d726145a6d2365c91cb1539d313a9487f76afa83c84`.
- Textes comparés : `19f10d550e69c704c2fea83cf8ddebd7dbc3393d3c839a64a83a1945700ddc05`.
- JSON de revue : `6c099d49db14327ce98f12361d25d98bf24a5ec47693328fb68155a7fd2f91b9`.
