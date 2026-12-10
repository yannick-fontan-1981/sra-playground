# GRIL — revue des 74 actions sur 6148e78e

## Portée et résultat vérifié

Source `6148e78ed7574c5b6a00d4ff17d9d289f8783249`, [run 48466933820](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466933820), job `148881220470`. Les 74 actions ont été relues dans l'ordre, avec une comparaison du texte hérité et du composé **séparée pour Why, Check et Observed : 222 jugements**. Les 29 transitions vues en images sont A1, A2, A3, A4, A5, A39, A40, A41, A42, A43, A44, A45, A46, A47, A48, A49, A50, A56, A57, A58, A63, A64, A65, A69, A70, A71, A72, A73, A74. Ce n'est pas une visite visuelle complète des 74 actions.

Le rejeu natif part du niveau1, atteint 6/6 niveaux en74 actions et conserve la trace, les effets, les6 préfixes de niveaux et les budgets de F. Trace : `dcd42dfed5d6c41635dfc75f4d738474033d15c316844fec2afd4ef1a3350256`. Typecheck, tests ciblés et rejeu ont réussi. Ces vérifications établissent le parcours, pas la qualité des phrases.

La note F **2,1/5**, limitée à A1/A40/A74 sur `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, reste historique. La note **3,0/5 ci-dessous porte uniquement sur les74 textes et29 images de6148e78e** ; elle ne se transfère pas au module révisé ni à un SHA ultérieur.

## Verdicts de champ

| Champ | Passe la comparaison éditoriale | Hérité conservé | Ouvert |
| --- | ---: | ---: | ---: |
| Why | 12 | 61 | 1 |
| Check | 40 | 34 | 0 |
| Observed | 0 | 74 | 0 |

Un avis «passe» est attaché au texte et au SHA exacts. Aucun registre partagé ni admission automatique en blanc n'a été modifié. Les autres champs gardent le texte hérité en orange. Le fichier `review-6148e78e.json` contient chacun des222 verdicts, les deux textes exacts, les motifs, les coordonnées des faits, les preuves et les offsets natifs.

La couverture mécanique de contenu est28/28 moments, soit5/5 sur cet axe seulement. Elle n'accorde aucun point d'admission sémantique aux phrases.

## Ce que le lecteur comprend et les liens encore à deviner

### L1 : la couleur et l'objet deviennent repérables, le gain reste caché

A1 hérité Why : «The background is still unconfirmed, so the 3 visible cards remain possible. This is the first available direction that SIC has yet to try on this view. Changing the view could expose empty space that rules out a card.»

A1 composé Why : «The color of the empty space is unconfirmed. All 3 cards remain the candidates. The test order ranks Left first among 2 untried directions. Left may move the red shape at pixel (21, 17) to expose the empty space for the comparison of the red cards.»

Le nouveau texte localise la forme rouge, expose l'incertitude sur le fond et donne l'ordre réellement choisi. Il perd néanmoins «rules out a card» : le lecteur doit encore déduire à quoi sert le fond vide. Les faits antérieurs ont `candidates=[0,1,2]`, `backgrounds=[]`, `directionOrder=[ACTION3,ACTION4]`. Le retour capture `afterCandidates=[0]` et `exposedBackgrounds=[5]`. Le composé Observed se limite à67 pixels changés et ne dit plus que2 cartes ont été exclues. Why et Observed restent orange sur ce SHA ; Check passe pour cette action.

A2 Check hérité : «Check whether the game accepts this card and advances or leaves another shape to identify.»

A2 Check composé : «Check whether the game marks the red leftmost card at pixel (12, 54) or SIC completes the level.»

Ce champ passe : la carte rouge à gauche est repérable dans le panneau du bas, et le contrôle attend une marque ou une progression officielle. Le test n'affirme pas une victoire avant le retour. Observed reste orange : «63 pixels changed» perd le fait que la carte a été soumise sans fin de niveau.

Sur les vues suivantes, `local.views` indique qu'une commande a changé le champ dans un retour comparable. Cela ne suffit pas à affirmer «exposed the empty space in an earlier view». Ce surcroît non étayé de6148 est corrigé dans la révision proposée en «changed the view in an earlier test».

### L5 A36→39 : pourquoi continuer deux fois puis soumettre ?

L'hérité Observed donne successivement5→2 cartes,2→2 puis2→1. Les trois nouveaux résultats donnent24,43 puis35 pixels changés. Le lecteur ne peut pas retrouver la raison de la répétition ou du passage à la soumission. Le nouveau schéma de retour retient les tableaux avant/après ; son rendu Observed est une intégration commune à traiter.

A39 Why hérité identifie «card3 from the left». Le composé dit «2 cards precede…», puis répète le point de la carte. La précision numérique est traçable mais le repérage est moins direct ; Why reste orange tant que la grammaire commune n'offre pas un ordinal de carte.

### L6 A40→46 : le marqueur est le contour d'un sélecteur

Les images A40/A41/A42 montrent le **contour blanc du bandeau de carrés colorés supérieur** passant du rouge au bleu, puis au jaune et au violet. Les cartes du bas changent de couleur ; les formes du champ central restent à leur position.

A40 hérité Why : «The same kind of marker predicted an arrival in an earlier level. This marker points to column 22, row 5. Click at row 5, column 22 produced the earlier arrival and can test whether the marker still works here.»

A40 composé Why : «The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (22, 5). Click at pixel (22, 5) can test the observed rule at the current arrangement.»

A40 composé Check : «Check whether the piece at pixel (12, 5) covers pixel (22, 5).»

A40 composé Observed : «The tracked piece at pixel (12, 5) moved to pixel (22, 5). It covered the indicated position at pixel (22, 5).»

La forme suivie par le producteur commun est bien ce contour. Les mots «piece», «arrival» et «indicator» ne donnent ni son identité ni son rôle. Il serait incorrect d'attribuer après coup un objectif de comparaison de catalogue à ce choix : SIC a réellement réutilisé `subject_reaches_visible_indicator`, dans la phase `witnessedPreview`. La preuve antérieure vient de A29→30 au niveau5 ; le cliché actuel est la révision40 du niveau6. A41 etA42 réutilisent respectivement les retours A32→33 etA35→36.

Dans les trois faits `preview.peers=[]` et dans le retour `peers=0`. Il ne faut donc pas restaurer la phrase sur des pairs fixes simplement pour imiter l'hérité. Les3 champs restent orange, avec ce défaut hérité explicitement signalé.

A43→46 commence ensuite une acquisition par le modèle conjoint. Les catalogues déjà affichés aux clics préparés ne sont pas présentés comme déjà comparés par ce modèle. Le Why spécifique de6148 perd l'objectif de comparaison des arrangements de plusieurs formes ; la petite révision le remet, sans inventer une acquisition antérieure.

### L6 A48→49 : sélectionner, puis déplacer

A48 Why hérité : «SIC compares the likely information gained per command. A move to the right is projected to rule out 5 possible arrangements across one shape after one shift. Select the shape that needs to move first.»

A48 Why composé : «The planned shift of the purple shape at pixel (44, 25) requires the selection of the purple control at pixel (42, 5). The cyan cards are visible. The projected view of the purple shape at pixel (44, 25) may exclude 5 arrangements after 1 shift. SIC compares the projected reduction with the cost of 2 commands.»

Le nouveau texte relie le sélecteur violet au prochain déplacement et compte le clic dans le coût de2 commandes, mais oublie «right». Cette direction est pourtant disponible dans `choice.preview.direction`. Why reste orange ; Check passe car il attend seulement l'ouverture des cartes violettes et des formes fixes.

A49 Check composé : «Check whether the purple shape at pixel (44, 25) moves from pixel (40, 25) to pixel (42, 25) while the other shapes stay in place. Check whether the purple cards stay unchanged. Compare the exposed pixels against the remaining arrangements.»

La forme est localisée par un pixel visible (44,25), puis supposée partir de (40,25), qui est l'origine du modèle. Les deux points n'ont pas le même rôle. La révision spécifique garde l'ancre visible et formule le déplacement immédiat mesuré de2 pixels vers la droite ; origine, destination immédiate et destination projetée restent séparées dans les faits.

### L6 A56→58 : deux gestes pour obtenir l'information

A56 sélectionne la palette10 alors que la palette9 est active. Les images distinguent le bleu et le cyan, mais `colorName` les rend tous deux «cyan». La phrase «The cyan cards are visible» suivie de l'ouverture des «cyan cards» ne suffit pas à retrouver le bon élément. Les preuves donnent exactement les deux sélecteurs : palette9 au pixel public(22,5), palette10 au pixel(52,5).

Le plan retenu est: clic de sélection, puis deux déplacements à gauche de2 pixels. A56 capture `selectionCommands=1`, `shifts=2`, `commandCost=3`, `gain=2`, sujets distingués9 et11. A57 n'exécute que le premier déplacement ; **aucune option n'est encore exclue**. A58 exécute le second et élimine2 arrangements à travers les2 sujets. Les trois Observed composés perdent cette chaîne. Les faits `sic.catalogue-return.v1` et les images montrent les états, mais le texte commun doit encore les relier.

Les images A63/A64/A65 confirment aussi que la première portion visible du bleu change à cause des occultations : l'ancre passe (18,25)→(23,30)→(37,25), alors que l'origine du modèle avance de2 pixels. Le futur Check ne doit pas décrire un saut de la forme vers ces ancres successives.

### L6 A74 : carte finale et preuve décisive ancienne

Why hérité : «Only card 5 from the left remains for this shape after comparing the collected views.»

Why composé : «The cyan card at pixel (47, 54) is the unique match for the cyan shape at pixel (27, 18). 4 cards precede the cyan card at pixel (47, 54). The compatible placement of the cyan card at pixel (47, 54) covers all 78 cyan visible pixels. This placement does not cover the empty pixels. No other card fits the retained views. The retained arrangement preserves the order of the layers.»

Le point et la couleur sont exacts, mais «4 cards precede…» est moins immédiat que l'ordinal hérité. La clause sur l'ordre des couches reste technique. Surtout, les refs directement liées à A74 couvrent les révisions68–74 ; l'exclusion initiale des5 autres cartes cyan a eu lieu à A47→48. Le fait `subjects[palette10].options=[{card:4,above:0}]` est bien utilisé, mais la navigation vers la comparaison qui l'a établi reste ouverte. A72 est pareillement ouvert côté Why pour le lien causal ancien ; aucun champ n'est admis à partir de la seule réussite finale.

Observed composé «SIC completed level6» est vrai et perd la carte, ses parties visibles et l'état de soumission. La frontière officielle est capturée avec `afterCandidates=null` et `physicalAcceptance=not_inferred_from_progress` : le futur rendu doit garder cette prudence.

## Note limitée au périmètre relu

| Axe | /5 | Motif |
| --- | ---: | --- |
| Clarté, vocabulaire compris | 2,5 | Couleurs/coordonnées utiles, mais ambiguïté des deux cyan, carte interne et identité du contour. |
| Fidélité | 3,0 | Faits de choix réels, coûts et hypothèse visibles ; surassertion sur le fond antérieur et confusion origine/ancre. |
| Enchaînement | 2,0 | Résultats privés des exclusions ; direction perdue lors des sélections préparatoires ; A40→43 opaque. |
| Utilité des preuves | 2,5 | Faits/refs inspectables, mais la réduction ancienne et le résultat utile restent difficiles à retrouver. |
| Couverture décisive | 5,0 | 28/28 moments avec contenu composé et sources ; indicateur de présence seulement. |

Moyenne: **3,0/5**. La note reste provisoire: 74 textes relus,29 transitions visuelles sur74, intégration de plusieurs champs communs encore ouverte. Aucun crédit n'est donné ici aux corrections sources non rejouées.

## Révision spécifique préparée après cette revue

- `src/sic/choice-catalogue-rationale.ts` : blob `7da2877a058b66776b4171f5f980eaadf9dd8bc1`.
- `tests/sic-choice-catalogue-rationale.test.ts` : blob `6218ab14091738e7c94b7d1537ecfa632d8ac8c3`.

Six corrections: lien fond→exclusion ; ancien changement de vue sans exposition inventée ; clic→ouverture ; direction du déplacement préparé ; comparaison des arrangements de formes ; déplacement immédiat sans origine cachée présentée comme visible. Les tests couvrent la source des faits, la séparation sélection/déplacement, l'hypothèse de pas et la conservation de l'origine cachée seulement dans les faits. Aucune grammaire, aucun rendu commun, aucun registre modifié.

Les cas communs et leurs tests proposés sont `C1` à `C4` dans le JSON. La provenance longue `P1` reste à renforcer. La prochaine action exacte est **geler ces2 blobs, rejouer GRIL depuis L1, comparer les nouveaux Why/Check aux mêmes actions et vérifier à nouveau trace/effets/préfixes/budgets**.

## Actions exactes à ouvrir dans Playground

| Niveau | Actions globales | Objet de la revue |
| --- | --- | --- |
| 1 | 1,2,3,4,5 | Fond→exclusion, carte extrême, sélection, couleur bleue. |
| 5 | 36,37,38,39 | Réduction5→2→2→1 et soumission de la troisième carte. |
| 6 | 40,41,42,43,44,45,46 | Contour de sélection et passage au modèle conjoint. |
| 6 | 47,48,49 | Hypothèse du pas, sélection avant mouvement, ancre/origine. |
| 6 | 56,57,58 | Bleu/cyan distincts, sélection puis deux déplacements, gain différé. |
| 6 | 63,64,65,66 | Origine régulière, ancre visible changeante, dernière exclusion du bleu. |
| 6 | 68,70,72,73,74 | Marquages, ordinals et provenance des cartes uniques. |

Les numéros sont les **séquences globales du rejeu**, pas des index locaux au niveau.

## Ancres de preuve

Session native `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9`. Les refs complètes et toutes les localisations se trouvent dans le JSON et le natif `GRIL-review.json.gz` de l'artefact du run. Les offsets ci-dessous ciblent `candidate.jsonl.audit.jsonl`.

A1 — `epoch:1:revision:1:frame:586f549f81987020`, audit offset `0`, bytes `97086`, SHA-256 `d0d82f601581717fa5edd5e7e7a4b82b06b63435c03f0e1512a0f5dac63bb4e8`.

A2 — `epoch:1:revision:2:frame:d13e4aef306241ab`, audit offset `97086`, bytes `200505`, SHA-256 `1a6e295bfae1755e21fdf0c5640c5515e72171e6ab9e142000e57678bfd5393f`.

A39 — `epoch:5:revision:39:frame:e711f72d1a1d49f0`, audit offset `11622468`, bytes `373322`, SHA-256 `02a1ada1fe5746ba2c612204c67d0e260594e94cc9ded6ef6f08b33afe40d14e`.

A40 — `epoch:6:revision:40:frame:8ab49eb888b770eb`, audit offset `11995790`, bytes `278690`, SHA-256 `4a75f34ef208c8799a3e4fd652f97b572fe25feadcc995766e0504ead64be5f4`.

A41 — `epoch:6:revision:41:frame:6b7ee0a36b77468e`, audit offset `12274480`, bytes `279258`, SHA-256 `33f493c012fdb328b5a5a955c9c69f5802e98be58ecd57acde7457eb1e143c7f`.

A42 — `epoch:6:revision:42:frame:3b3873226ac50e99`, audit offset `12553738`, bytes `286715`, SHA-256 `b8b5410b0b79c0fd002f1b4e4a06878ece6be66b9691bcc40fc5afad4194695a`.

A43 — `epoch:6:revision:43:frame:2b967ec75379a576`, audit offset `12840453`, bytes `379007`, SHA-256 `1fe84dd267bcb78c24c9f76b7c88f78ac0d29eea6ed58933405fd10ff162c633`.

A47 — `epoch:6:revision:47:frame:871d9b86b0ec8b8d`, audit offset `14420182`, bytes `437841`, SHA-256 `23969d54274b1cf1e24521724e0af504d7282a2c4b1f78cc61e26a25d1066b2b`.

A49 — `epoch:6:revision:49:frame:8890d367e1c2a58f`, audit offset `15291579`, bytes `441454`, SHA-256 `f8bd0855a0b14d572c11cf1c1ca99b1a0e9bdce499dca7bd33f92ec7c87448a3`.

A56 — `epoch:6:revision:56:frame:3485d6b7a3bc0318`, audit offset `18429132`, bytes `458464`, SHA-256 `3a80f262d019adb9953b1169e868d952595e492f173747d86396f887c359864d`.

A57 — `epoch:6:revision:57:frame:9c28b8a13342849b`, audit offset `18887596`, bytes `459894`, SHA-256 `3912fea728790d7e52d3dc3bc247f960d5d0c57bb92437950014a509ec4bfe88`.

A65 — `epoch:6:revision:65:frame:591c992bff33d612`, audit offset `22443070`, bytes `437431`, SHA-256 `bbf23a70cc05483d6e2ca560f7efc3a5c6abedd122b47c4a13efc9be20f9887a`.

A66 — `epoch:6:revision:66:frame:79bc8ff84a35f924`, audit offset `22880501`, bytes `435795`, SHA-256 `c11520ac9d32d8b25af1ad33ee25ec17d503ffd7c02c992599d282eff018fb89`.

A72 — `epoch:6:revision:72:frame:088d4cb24fdd1675`, audit offset `25479431`, bytes `433458`, SHA-256 `650933242fe12f0b31cc3ffd71b9231c360f349504bf714a899e0f39fcc32116`.

A74 — `epoch:6:revision:74:frame:a5450d88c1fbcff0`, audit offset `26343170`, bytes `451007`, SHA-256 `3e5f85978315b38c9b3083b15c7c9d08a5c0552472964d6007fc6647e1d61030`.
