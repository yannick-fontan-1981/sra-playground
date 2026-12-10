# VC33 — revue complète source 9b66471f

## Résultat vérifié

**7 niveaux, 192 actions, 576 champs affichés** relus chronologiquement ; **192 retours typés** relus séparément. Source `9b66471fdae9020a0db9c597f8833c41bc6ca8e6`, run [48479033426](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479033426), job `148922555953`. Le natif commence au niveau 1 et conserve exactement le parcours F : **5 / 9 / 23 / 21 / 65 / 20 / 49** actions. Typage global et **23/23 tests** réussis sur cette source. Aucun défaut de raison manquante, invalide, future, étrangère ou sans preuve.

Cette revue précède les corrections de suivi. Elle n’attribue aucune amélioration de la source ultérieure à 9b.

| Champ ou candidat | Bilan 9b |
| --- | --- |
| Why | **70/192** admissibles ; 122 restent orange |
| Check | **50/192** admissibles ; 142 restent orange |
| Observed réellement affiché | **0/192** admissibles |
| Retours typés | 54 immédiats + 138 différés |
| Texte typé seul | **35/192** suffisamment complet |
| Candidat avec son cadrage actuel | **7/192** admissibles après intégration commune |
| Admissions UI activées | **0** |

La différence entre les 35 textes et les 7 candidats suffisamment prouvés est volontaire : les **185 preuves non finales montrent essentiellement le bouton cliqué**. Elles sont bien des crops du vrai retour, mais elles ne montrent pas les longueurs, les marques mobiles et les références dont parle la phrase. Les 7 preuves finales montrent les marques et les références ensemble sur l’ancien plateau.

## Lecture dans l’ordre et premières ruptures

L1 A1–5 établit le sens du transfert et atteint le premier alignement. Le candidat ajoute les quantités et une continuation, mais omet le déplacement réel de la marque à l’intérieur de sa bande. La preuve du bouton ne permet pas de le voir.

L2 **A9**, puis A11/A13, introduit la première rupture du plan : la bande intermédiaire vide est réapprovisionnée pour le transfert suivant. Dire seulement combien de pixels changent et combien de mouvements restent oblige le lecteur à retrouver ce retrait futur. L3 A22/A24/A28/A32/A36 répète ce besoin. **A26/A30/A34** ajoutent une erreur plus forte : l’anglais dit préserver l’alignement alors que la bande déjà à 18 passe à 20 pour alimenter une autre bande ensuite.

L4 **A38–48** ajoute le passage entre compartiments. Les valeurs **9/9**, puis **18/18**, sont des seuils temporaires pour la porte ; elles ne sont pas les hauteurs des références finales. A40 est un clic de passage : la marque change de compartiment et les quantités restent constantes. A46 transfère du compartiment 5 vers le 4, puis le parcours prélève dans le 4 pour que le 3 atteigne 18. L’hérité explicite cette liaison ; le composé 9b la perd. A48 franchit le passage ; la hauteur finale à atteindre est ensuite 33 dans le compartiment 3.

L5 A59–86 prépare plusieurs passages. **A98/A100/A104** sont des retours de refus : les quantités et les positions des marques restent identiques. Le candidat refuse correctement d’autoriser le parcours, mais omet les marques immobiles. En **A105**, le calcul a retenu un plafond observé de **39** dans le compartiment 3 **tant que la marque concernée l’occupe**, avec deux retours de preuve. Le nouveau chemin prépare le passage qui fera sortir cette marque vers le compartiment 4 en A114. Ce plafond conditionnel est disponible mais absent de la phrase 9b. Après le changement de compartiment, son ancienne valeur n’est plus une contrainte active et ne doit pas être présentée comme une capacité universelle.

L6 A124–137 et L7 A144–182 reproduisent la distinction entre quantités de passage et alignements finaux. A178 utilise une quantité temporairement défavorable au prochain seuil ; la future utilisation de ce transfert doit rester explicite. **A192** montre les trois marques et leurs références sur une même frame finale.

## Comparaisons exactes et preuves

### L3 A26 — Pourquoi ce geste maintenant

**Hérité, même action** : This transfer takes band 5 from 16 to 14 pixels of fill, closer to the 10 needed to match the reference height. This transfer starts the remaining 12 moves that bring every moving marker into line.

**Composé 9b, même action** : The return of action 25 supported the prediction. The material should transfer from the band at pixel (53, 58) to the band at pixel (43, 58) over 2 pixels. The filled length of the band at pixel (43, 58) should change from 18 pixels to 20 pixels. The filled length of the band at pixel (53, 58) should change from 16 pixels to 14 pixels. The reference of the band at pixel (12, 58) requires 16 filled pixels. The reference of the band at pixel (43, 58) requires 18 filled pixels to preserve the alignment. The reference of the band at pixel (53, 58) requires 10 filled pixels. The search found the shortest route over 12 transfers to align 3 marks with the fixed references.

**Verdict** : The sentence says this preserves alignment although the projected transfer moves the already aligned amount away from its reference.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **48735465**, **267814 octets**, SHA256 `b6ea9f20d1746dd81d46aa898de5117d09f2fc8e73ae649ab06de0c683baae32`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:26:frame:9c3c0df0002c5f5d` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:27:frame:a2006f2979147ac8`. Le candidat est publié plus tard : `/acquiredState/trace/104/facts`, offset 49812566, SHA256 `7a9bcf731542a5108fa9d1209fe29ca106bb3884b46679db1300362f09688ed0`.

### L4 A40 — Changement réellement observé

**Hérité, même action** : The marker changed compartments and all material quantities stayed constant.

**Composé 9b, même action** : 57 pixels changed.

**Candidat typé séparé du rendu** : The filled lengths stayed unchanged. The dark gray mark moved from the compartment at pixel (6, 32) to the compartment at pixel (21, 32). The return matched the prediction so SIC can continue the planned route.

**Verdict** : The actually displayed generic pixel/pattern or official-completion sentence does not supply the measured causal result and next step. The family candidate is not wired to the common renderer.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **52768032**, **634535 octets**, SHA256 `491c592a1ba781fc8bb3cc992799657fabba2c9128d6e960356bc5528848e47a`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:40:frame:3e6e1cb98c819c0a` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:41:frame:20bde38e9127a888`. Le candidat est immédiat.

### L4 A46 — Pourquoi ce geste maintenant

**Hérité, même action** : This puts fill in compartment 4, where the route draws from it on the next move. That later transfer takes compartment 3 from 15 to 18 pixels of fill, reaching the 18 the passage needs. The route has 12 more moves after this transfer.

**Composé 9b, même action** : The material should transfer from the compartment at pixel (61, 32) to the compartment at pixel (50, 32) over 3 pixels. The filled length of the compartment at pixel (50, 32) should change from 0 pixels to 3 pixels. The filled length of the compartment at pixel (61, 32) should change from 18 pixels to 15 pixels. The reference of the compartment at pixel (21, 32) requires 18 filled pixels to preserve the alignment. The reference of the compartment at pixel (36, 32) requires 18 filled pixels. The search found the shortest route over 13 transfers to align 1 mark with the fixed references.

**Verdict** : A temporary passage threshold is called a fixed reference requirement; equality is sometimes presented as preserved alignment before the marker has crossed compartments. The route count also treats passage clicks as transfers. The current transfer does not advance a target amount. The exact later withdrawal already selected by the route is not named, so the reader has to infer why this compartment is refilled now.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **55192179**, **287552 octets**, SHA256 `40a2d169cb25c5ce5a940e278a8c7acc1fb824e2d1f7f314051fed50c3de19e4`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:46:frame:7f61a54c477f152e` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:47:frame:fc9d5faf2b9a3d07`. Le candidat est immédiat.

### L5 A98 — Changement réellement observé

**Hérité, même action** : The measured fill lengths stayed the same, and each marker stayed in its compartment.

**Composé 9b, même action** : 1 pixel changed.

**Candidat typé séparé du rendu** : The filled lengths stayed unchanged. The return did not support the prediction so SIC must verify the route.

**Verdict** : The actually displayed generic pixel/pattern or official-completion sentence does not supply the measured causal result and next step. The family candidate is not wired to the common renderer.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **75276396**, **367690 octets**, SHA256 `53f8bda133cba60f9dc02bf645bb4a1d1cbe1fc614a363253d9f24e34cdf604e`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:98:frame:27b5b07dda263169` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:99:frame:f025d416b2da1f7b`. Le candidat est immédiat.

### L5 A105 — Pourquoi ce geste maintenant

**Hérité, même action** : This puts fill in compartment 2, where the route draws from it in 2 moves. The route has 18 more moves after this transfer.

**Composé 9b, même action** : The material should transfer from the compartment at pixel (32, 7) to the compartment at pixel (32, 25) over 3 pixels. The filled length of the compartment at pixel (32, 7) should change from 42 pixels to 39 pixels. The filled length of the compartment at pixel (32, 25) should change from 3 pixels to 6 pixels. The reference of the compartment at pixel (32, 42) requires 27 filled pixels. The reference of the compartment at pixel (32, 58) requires 27 filled pixels. The search found the shortest route over 19 transfers to align 2 marks with the fixed references.

**Verdict** : A temporary passage threshold is called a fixed reference requirement; equality is sometimes presented as preserved alignment before the marker has crossed compartments. The route count also treats passage clicks as transfers. The current transfer does not advance a target amount. The exact later withdrawal already selected by the route is not named, so the reader has to infer why this compartment is refilled now. The preceding unchanged return is not connected to excluding that refused arrangement and searching another route. The search used the retained two-return, marker-conditioned intake limit, but the composed reason does not explain it or its two evidence references.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **77535912**, **348863 octets**, SHA256 `128ab44068004e3f9ad7f8efd959e066197a5c141fa32db8377133f031e92794`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:105:frame:837f4566e8dd7aa9` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:106:frame:1eb5baec00d63cea`. Le candidat est publié plus tard : `/acquiredState/trace/118/facts`, offset 80243780, SHA256 `db8e4ebff26cf8877514ffe2903695d25fef069f1723b9066ffc018b2f3f6db4`.

## Corrections propres préparées, sans crédit à cette note

Les producteurs familiaux capturent désormais le type de cible (`passage` ou `alignment`), la porte et les compartiments de la marque avant/après cette porte, les couleurs des marques, le premier retrait futur réellement présent dans le parcours et les refus déjà retenus. Aucun de ces faits n’est reconstruit à partir du résultat futur. Le nombre de commandes ne confond plus transfert de matière et clic de porte.

Le compositeur explique le réapprovisionnement et le sacrifice temporaire d’une cible, conserve la condition d’occupation du plafond observé, cite les deux retours qui le fondent et n’annonce plus une préservation quand la projection casse l’alignement. Check conserve le déplacement avec le remplissage et les compartiments attendus. Le candidat Observed nomme aussi le mouvement mesuré d’une marque dans son même compartiment ou l’immobilité de toutes les marques. Les preuves propres entourent les bandes/compartiments, marques avant/après et références fixes.

Les 18 premiers tests VC33+VOIS ont passé avant la déconnexion. Le typage global a ensuite passé en CI sur `72ce3f1fafd481640a036b3a843b289280abccb0`. Deux derniers garde-fous, portant le total familial à 20 tests, attendent le gel/rejeu suivant. En particulier, la progression d’une cible ne masque pas le sacrifice d’une autre. Ces changements n’ajustent aucune commande ni aucun état du plan.

## Note source liée

**2,7/5** pour 9b, sur **192 actions / 576 champs affichés** : clarté **2,5**, fidélité **2,5**, enchaînement **2**, utilité des preuves **1,5**, présence décisive **5** (**28/28**, 14 variantes). La présence de phrases dynamiques ne prouve pas leur qualité. Les seuils sont mal nommés et le cadrage du bouton est un obstacle majeur à la compréhension.

Avec les candidats typés 9b, la note hypothétique est **3,1/5** (**3 / 3 / 2,5 / 2 / 5**). Elle n’est pas celle du viewer et ne crédite pas les correctifs suivants. La note historique F **1,7** demeure limitée à ses trois exemples.

## Vérification des faits et cadrages

Les 192 localisateurs JSONL ont été rehachés, les 138 publications différées résolues et les 192 intentions comparées au choix préalable. Les quantités ont été recalculées avec les lecteurs natifs ; tous les compartiments porteurs, centres des marques, références, pixels témoins et alignements concordent avec les rasters publics. Tous les crops ont été retrouvés dans les vrais rasters. Inspection visuelle approfondie : **A38, A40, A46, A98, A105, A192**. Ces opérations sont terminées avant la déconnexion de l’exécuteur ; le report `LOT5_ROW` persistant a ensuite permis de sauvegarder les mêmes couples.

Artefact **16369442671**, **28 646 916 octets**, SHA256 **37731270549f177cdfea98b1f4f96978a0de98f342e8af5e50de3289e88593e6**. Empreinte source **9f7a75d62bd22ab6ab19dac3cc1329a4b105fec4d403b9e34c8318008b5709f1**. Trace **e12ebb632fd8ac8edf61338c721aa5cf37f52f4b9fdbbf0cd4ec7f82d90518e9**.

Le ledger `vc33-9b66471f-field-review.json` garde chaque paire, verdict séparé, fait, localisateur et résultat de vérification. Les noms `observationFacts` dans les chemins désignent aussi les faits du candidat différé lorsque celui-ci est publié dans `acquiredState.trace` : son localisateur reste explicite.

## Prochaine action et ouverture Playground

Rejouer le dernier gel familial depuis L1, comparer le parcours à F puis relire seulement les champs modifiés après identité des faits non modifiés. Vérifier chaque nouveau crop. Ouvrir **L2 A9–14**, **L3 A26–37**, **L4 A38–48**, **L5 A98–105 puis A114–123**, **L7 A178–192**. Les images prioritaires sont A26, A38, A40, A46, A98, A105, A114, A178 et A192 ; pour A192, comparer à **publicAfter.frames[0]**, la frame 1 du témoin d’alignement, et non au tableau de fin. Observed reste orange tant que le raccordement commun et sa qualification ne sont pas faits.
