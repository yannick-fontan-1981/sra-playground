# CATR — revue chronologique du lot 2

## État de reprise

- Branche : `codex/sic-clarity-lot-2`.
- Base demandée : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main incluant PR #318).
- Source **relue et notée** : `5c4e65977e91c78c68fa8b3ecca7304e4fb63659`.
- [Run vérifié 48465920834](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48465920834), job `148877796639`, artefact `16364047274`.
- Rejeu SIC depuis L1 : **121 actions, 6 niveaux**, commandes par niveau **32 / 4 / 5 / 6 / 66 / 8**.
- Parcours identique à F : empreinte `d7b968a945b368ea28bea4308057298bed82344fb99ce17952e14b41267e4d93`.
- Audit natif : **0 missingWhy, 0 invalidChoice, 0 futureEvidence, 0 untraceableEvidence, 0 foreignEvidence**. Les 121 choix restent sans admission commune.
- **121 actions et 363 champs relus dans l'ordre** ; 19 variantes de critère/forme. Les images de sept moments ont été inspectées par le coordinateur ; cette note ne prétend pas à une inspection visuelle des 121 actions.
- Correctif descriptif complémentaire poussé par le coordinateur sous `69ece9b7` ; run complémentaire `48469148801` en cours au moment de cette note. Aucun résultat de ce correctif n'est crédité à la note 5c.
- Main et site : intégration/publication différées conformément à la demande.
- Prochaine action exacte : terminer le rejeu propre CATR de `69ece9b7` depuis L1 ; comparer les 121 commandes et les clôtures à la trace ci-dessus ; relire les nouvelles phrases et leurs images aux actions 33, 45, 46, 50, 52–55, 66–75, 105–111, 114 et 121. Ensuite, relire les 48 actions CATL de la série 2.

## Pièces conservées et méthode

La comparaison intégrale est dans [catr-field-review-5c4e659.json](catr-field-review-5c4e659.json). Chaque action conserve la formulation héritée, le candidat composé de Why et Check, les **alternatives exclusives** d'Observed, trois verdicts distincts, leurs raisons, les faits retenus, les références avant/après et les empreintes. Le JSON nomme aussi la ligne et l'offset décompressé du journal source. Le viewer choisit une seule alternative d'Observed : les répétitions de texte dans l'ancien HTML de revue ne constituent pas un doublon du viewer et ne sont pas pénalisées.

Source native : `CATR/native.jsonl.audit.jsonl.gz`, SHA-256 `90800d6345e362ac3ead991844f0c203adecd2d102c11e0988d30d3a04604836`. Empreinte des textes relus : `c2ffc954669a308f353bdd3d3039579c066edaaa082b7d07f8b26e2d0d9365ac`. Les journaux complets et les plateaux restent dans l'artefact du run.

Les verdicts positifs du JSON signifient **texte favorable, preuve visuelle et admission commune à terminer**. Ils ne changent aucune phrase en blanc. Le registre commun n'a pas été modifié.

| Champ | Texte favorable sous réserve des preuves/admission | Hérité conservé pour perte ou question ouverte | Candidat absent |
| --- | ---: | ---: | ---: |
| Why | 4 | 117 | 0 |
| Check | 106 | 9 | 6 |
| Observed | 0 | 121 | 0 |

Cette sévérité distingue une phrase dynamique présente d'une phrase effectivement meilleure que l'hérité. Les quatre Why favorables sont les combinaisons de contrôles L1, actions 27, 28, 31 et 32. Les Check absents sont A53, A68, A69, A70, A109 et A110.

## Lecture du parcours

### L1, actions 1–32 : premiers effets et combinaison

Les essais 1–21 identifient bien les formes, les adresses et le classement par taille ou ordre. Le Why composé perd cependant la question utile de l'hérité : le point répond-il localement ou affecte-t-il une autre partie du plateau ? Le Check restitue cette question et ajoute la comparaison de l'animation au plateau stabilisé. Il est donc jugé séparément.

A22, A25 et A29 sont les premiers retours où un contrôle déplace des pièces. Les candidats Observed deviennent des compteurs de pixels ; ils perdent les pièces déplacées et l'occupation 0/3 puis 1/3. Ce sont précisément les faits nécessaires pour comprendre pourquoi SIC compose ensuite les contrôles A27–32.

Pour ces configurations, le Why ajoute utilement le nombre de sites retenus et conserve le minimum de route. Check et Observed perdent toutefois **tracked** devant « other sites ». Le test ne protège que les sites mesurés ; les pièces ailleurs peuvent bouger. Le retour de fin A32 perd aussi la présence simultanée des trois cadres occupés.

### L2–L4, actions 33–47 : réemploi et expansion de la cible

Le nouveau producteur de relations conserve le fait acquis, les deux couleurs, le point, le sens du changement, les paires concernées, le nombre minimal de changements et le choix du premier contrôle dans le panneau. Les comptes de pièces et de cadres de Check correspondent aux projections retenues avant le geste.

La phrase spatiale de 5c dit néanmoins « beside the control », moins précise que « on either side of the control ». Cette perte suffit à garder Why orange jusqu'au correctif « control … between … samples ».

A43 fait baisser l'occupation de 1 à 0 avant la réalisation du plan. A45 passe de cinq à six cadres ; A46 de six à sept. Les comptes sont fidèles au détecteur, mais aucun texte ne dit alors qu'un cadre supplémentaire a été reconnu. Le lecteur doit reconstruire lui-même le lien entre déplacement, nouvelle observation et changement de cible.

### L5, actions 48–113 : limite du modèle et changements de famille

Le cinquième cadre devient connu A50. A52 remplit 5/5 sans progression officielle. A53 essaie un motif 5×5 unique puis est réfutée ; son Check composé manque.

A54–67 alternent des expériences de configuration et la restauration de cinq cadres remplis. Le Why du producteur de relations ne rappelle pas que ce remplissage a déjà laissé le compteur immobile. Il serait infidèle d'inventer une stratégie de découverte pour justifier cette restauration : le décideur minimise réellement les changements nécessaires pour remplir les cadres qu'il connaît. La correction expose cette limite, sans changer l'arbitrage.

A66 annonce une cible à deux sites cyan, mais le retour est seulement la combinaison intermédiaire `01111` avant `00111`. Le résultat composé perd cette distinction. A67 restaure ensuite la configuration précédente. Ce changement de famille reste un sujet commun à traiter.

A68–70 réutilisent une préparation locale en trois étapes ; les trois Check composés manquent. A71 connaît six cadres après cette séquence. A74 remplit 6/6 sans victoire, puis A75 reprend les essais publics. A101–103, A107 et A108 produisent « 1 test equals 1 test », sans rattacher les compteurs à leurs commandes.

A105 possède enfin un Why dynamique, construit avec les 18 lignes de longueur cinq, les compteurs de comparaison et l'ordre réellement retenu. Son Check sépare bien ligne sélectionnée, autres lignes et changement distant. Le Why doit encore préserver la question local/ailleurs et borner l'inconnu à **cette comparaison** : la famille de relations connaît déjà l'effet du contrôle. Observed perd les 17 lignes stables et le changement distant localisé.

A109–110 réemploient une transformation à de nouveaux sites. Les faits retiennent la condition orange→cyan et les deux boîtes à préserver ; les phrases restent à « matches the condition » et « required result », et Check manque. A111 reconnaît ensuite le septième cadre ; A113 remplit enfin les sept dans l'animation gagnante.

### L6, actions 114–121 : plan minimal de huit changements

Les huit changements du plan et leurs projections sont cohérents. Les Why et Check sont correctement liés aux faits du choix, sous réserve des défauts déjà nommés. Chaque Observed générique omet encore l'effet physique détaillé ; A121 réduit la preuve des huit cadres simultanément occupés à l'annonce de niveau terminé.

## Exemples sur la même action

### A114, L6 geste 1, pixel affiché (11, 48)

**Why hérité :**

> The small panel shows the blue and orange samples on either side of the control at row 48, column 11. Changing it is predicted to make 2 neighbouring pairs of those colors tend to move toward each other. The plan fills all 8 frames in 8 control changes, the fewest found. SIC starts with the first control in panel order within that combination.

**Why composé 5c :**

> The earlier return confirmed the predicted positions of the pieces. The small panel shows the blue sample and the orange sample beside the control at pixel (11, 48). Click at pixel (11, 48) may reduce the separation between the blue pieces and the orange pieces. 2 neighboring pairs share this control. The search found a plan of 8 changes to fill all 8 frames. This plan requires the fewest changes among the compared plans. The order of the panel ranks the control at pixel (11, 48) first among 8 planned controls.

Les valeurs viennent de `settings[0]`, `sign=-1`, `pairs=2`, `flips=8` et `mask=3415`. Les observations d'acquisition sont dans `learnedEvidence`. Le candidat explicite le fait acquis, mais perd la relation « de part et d'autre » : verdict Why orange.

**Check hérité :** 3 pieces should move after the control changes. 2 of the 8 framed positions should then be occupied.

**Check composé :** 3 pieces should move after Click at pixel (11, 48). 2 of 8 frames should be occupied.

Le candidat conserve trois pièces et 2/8 cadres, en nommant le clic : texte favorable. Le crop de preuve 5c ne contient que la ligne du contrôle ; il ne permet pas de vérifier les trois pièces.

**Observed hérité :** The selected control reversed the arrangement of the two samples. 3 pieces moved as projected, and 2 of the 8 framed positions are occupied.

**Candidat générique :** 77 pixels changed.

La perte est substantielle. Le verdict Observed reste orange.

### A105, L5 geste 58, pixel affiché (11, 48)

**Why hérité :**

> Several visible lines have the same length. A click on the position at row 48, column 11 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 48, column 11 or Click at row 48, column 32. The test order breaks the tie by putting Click at row 48, column 11 first. There are 17 other inputs to test on this board.

**Why composé 5c :**

> 18 visible lines have the same length of 5 pixels. The effect of Click at pixel (11, 48) is unknown in this arrangement. Click at pixel (11, 48) and Click at pixel (32, 48) have no recorded test in this comparison. The test order ranks Click at pixel (11, 48) first. This comparison has 17 other inputs to test.

Faits : `repeatedLines.length=5`, 17 `comparableSites`, zéro retour pour les deux premiers candidats, `otherInputs=17`. L'absence dynamique F est corrigée ; la revue éditoriale ne transforme pas automatiquement ce gain de présence en admission.

**Check composé :** Check whether the selected line at pixel (11, 48) changes. Check whether the other lines with the same length respond. Check whether the board changes elsewhere.

Les trois observations attendues sont conservées. **Observed reste orange** : le candidat « 77 pixels changed » perd la stabilité des 17 autres lignes et la localisation du changement distant. La référence du retour est `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:106:frame:6addc5bff09438c3`.

### A45 puis A55 : correction complémentaire, aperçu non crédité au rejeu 5c

A45, le fait nouveau est le cadre au pixel affiché **(26, 6)**. Les destinations du plan précédent en comptaient cinq ; le plan courant en compte six. L'aperçu construit par la même grammaire à partir des faits natifs 5c commence ainsi :

> The earlier plan included 5 known frames. The current observation reveals the additional frame at pixel (26, 6).

A55, le fait conservé de A52 permet désormais :

> All 5 known frames were occupied in the earlier return. The counter of the level did not advance after this return.

La nouvelle formulation cible ensuite les **known frames** et conserve le test du compteur officiel. Ces phrases sont des aperçus du correctif `69ece9b7` sur les faits déjà retenus, pas une déclaration de nouveau rejeu réussi.

## Correctifs propres à CATR

Les premiers producteurs ajoutés sont `choice-shared-relation-rationale.ts` et `choice-repeated-linear-rationale.ts`, raccordés aux deux familles. Ils construisent leurs phrases avec la grammaire existante ; aucune phrase finale préécrite n'est injectée dans le candidat.

Le complément `shared-relation-clarity.ts` conserve uniquement des métadonnées descriptives : destinations connues lors de la décision précédente, référence de cette décision, cadre supplémentaire constaté au choix courant, et remplissage confirmé sans hausse officielle. Les objets du détecteur et les positions réellement vérifiées sont utilisés ; aucune couleur, coordonnée, identité de jeu ou numéro de niveau ne sélectionne le comportement.

Le cadrage a deux chemins distincts. `boardFocus` organise le plateau de décision. `resolutionAnimation` fourni dans le record propre conserve une comparaison avant/après des échantillons, des pièces et des cadres ; une simple extension de boardFocus ne corrige pas le crop de résultat. Le producteur de lignes conserve le plateau entier puisque son Check demande aussi les changements ailleurs. Aucun texte Observed commun n'est modifié.

Les tests locaux **13/13** couvrent le signe, les couleurs/adresses, l'immuabilité, la cible finale sans victoire annoncée, l'apparition d'un cadre, une correspondance contradictoire qui ne doit pas devenir une « découverte », le remplissage sans hausse du compteur et la présence de pixels éloignés dans le crop. Le rejeu depuis L1 reste la validation nécessaire du parcours et du branchement natif.

## Cas à rapprocher dans l'intégration commune

| Cas | Défaut observé | Test proposé |
| --- | --- | --- |
| A1–26, A56–104, A107–108 | Le Why perd la question local/ailleurs ; les égalités A101–103/107–108 détachent les compteurs des commandes | Varier les deux commandes et leurs compteurs ; exiger leur rattachement explicite et la question conservée dans Why |
| A105 | « Unknown » paraît global alors que seul le comparateur de lignes manque d'un essai | Fournir un effet appris par une autre famille ; le texte doit borner l'inconnu à la comparaison courante |
| A27/28/31/32/54/57/60/63/66 | « Other sites » perd « tracked » ; la cible et l'étape intermédiaire se confondent dans le retour | Faire bouger une région hors des sites suivis, puis distinguer `expected` de `target` ; ne pas déclarer la cible finale atteinte |
| A53, A68–70, A109–110 | Six Check absents | Fournir les fenêtres/états/sites réellement comparés ; exiger une attente adressée avant l'action |
| A22/25/29 et toutes les relations | Pixels/support perdent contrôles, pièces et occupation | Changer le nombre de pièces, le signe, une destination ou l'occupation ; Observed doit varier sur les faits vérifiés |
| A32/36/41/47/113/121 | L'annonce officielle perd le contenu de l'animation gagnante | Exiger ensemble le résultat officiel et le fait physique vérifié sur la bonne image, sans inférer le contenu du niveau suivant |
| A52–75, A105–111 | Les changements de famille et restaurations ne rendent pas leur motif intelligible | À parcours inchangé, exposer le dernier résultat pertinent et la limite du modèle ; ne pas inventer une stratégie absente du décideur |

## Note du seul périmètre relu : 2,7/5 provisoire

Barème : [explainability-rubric.md](../sic-choice-rationale-109/explainability-rubric.md). Les textes hérités n'apportent aucun point ; les corrections postérieures à 5c non plus.

| Axe | Note /5 | Motif |
| --- | ---: | --- |
| Clarté | 2,5 | Couleurs, contrôle, minimum de plan et comparaisons compréhensibles ; plusieurs conditions et égalités restent trop abstraites |
| Fidélité | 3,0 | Signes, compteurs, ordre et projections fidèles ; portée de sites/inconnu trop large et détails de retour perdus |
| Enchaînement | 1,5 | Cadres ajoutés, remplissage sans victoire, changements de famille et six Check absents rompent des liens décisifs |
| Preuves | 2,0 | Faits et références avant action retenus ; les crops inspectés ne montrent pas les relations physiques annoncées |
| Couverture décisive | 4,4 | **45/51** moments possèdent trois candidats composés, faits source et lien préalable ; cela ne vaut pas qualification |

Calcul : `(2,5 + 3,0 + 1,5 + 2,0 + 4,4) / 5 = 2,7`.

Le dénominateur est explicite dans le JSON : **28 moments mécaniques** du sélecteur existant et **23 ajouts** motivés par la lecture chronologique. Les six échecs du numérateur sont A53, A68, A69, A70, A109 et A110. Le résultat ne modifie aucune note des autres jeux ni la note historique F fondée sur son périmètre échantillonné.

## Actions exactes à ouvrir dans Playground lors du rejeu livré

Les pixels sont affichés en colonnes/lignes commençant à 1 ; les commandes natives dans le JSON restent indexées à 0.

| Niveau | Geste dans le niveau | Action de la session | Pixel affiché | À vérifier |
| --- | ---: | ---: | --- | --- |
| 2 | 1 | 33 | (18, 52) | Contrôle entre les deux échantillons ; pièces et cadres visibles dans la preuve |
| 4 | 4 | 45 | (36, 52) | Passage de cinq à six cadres ; nouveau cadre (26, 6) |
| 4 | 5 | 46 | (53, 48) | Passage de six à sept cadres ; nouveau cadre (35, 18) |
| 5 | 3 | 50 | (32, 56) | Cinquième cadre reconnu au pixel (23, 24) |
| 5 | 5 puis 8 | 52 puis 55 | (57, 52), puis (11, 48) | 5/5 sans victoire, puis rappel fidèle de cette limite |
| 5 | 19–27 | 66–74 | Voir les commandes du JSON | Préparation interrompue, trois Check manquants, sixième cadre (29, 30), 6/6 sans victoire |
| 5 | 58 | 105 | (11, 48) | 18 lignes de cinq pixels ; 17 lignes inchangées et changement distant |
| 5 | 62–64 | 109–111 | (32, 48), (11, 48), (11, 48) | Conditions des compositions, Check absents, septième cadre (38, 6) |
| 6 | 1 puis 8 | 114 puis 121 | (11, 48), puis (53, 56) | Plan de huit changements ; trois pièces projetées ; huit cadres dans l'animation finale |
