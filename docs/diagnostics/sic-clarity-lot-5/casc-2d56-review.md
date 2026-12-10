# CASC — revue finale du delta 2d56

## Résultat vérifié et périmètre

Source **2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343**, branche `codex/sic-clarity-lot-5`. Le rejeu depuis le niveau 1 termine les **6 niveaux / 95 actions** avec le parcours F exact : **6, 14, 22, 20, 11, 22** actions par niveau. Le job [148933783795](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482008654/job/148933783795) confirme le typage et **51/51 tests**. Aucune raison manquante, invalide, future, étrangère ou sans preuve.

La lecture complète de 7f est conservée après comparaison des 95 couples. Les **32 Why modifiés** ont été relus dans l’ordre : A7–17, A33–37, A43–54, A63–64, A82–83. Les commandes, niveaux, textes hérités, Check, Observed affichés, candidats immédiats/différés et références des frames avant/après sont identiques. Les anciens faits sont identiques après retrait des seuls nouveaux champs `relayPiece` et `shortestApproach` ; ces champs viennent du choix préalable.

| Champ | Verdict sur cette source |
| --- | --- |
| Why | **93/95** admissibles éditorialement ; A67–68 communs restent orange |
| Check | **93/95**, inchangés et évalués séparément |
| Observed affiché | **0/95** ; le rendu commun reste générique |
| Candidat Observed immédiat | **92**, distincts du rendu |
| Candidat différé | **A2**, retour publié plus tard et relié à sa propre action |
| Admissions effectivement activées | **0** ; registre et renderer communs inchangés |

Les formulations longues de préparation restent une limite de lisibilité. Elles ont désormais un lien causal vérifiable : acquérir le contrôle permet de déplacer la pièce identifiée vers le trou ou la jonction utile, ou de la retirer pour tester une connexion masquée. Une connexion possible reste possible. Le mot `shortest` ne qualifie que l’approche issue du calcul qui établit cette propriété.

## Exemples avant/après et faits

### L2, action 7

**7f (même action)** : The connection at pixel (53, 18) points into the square at pixel (53, 22). The piece at pixel (53, 22) may cover a connection. The possible connection at pixel (53, 22) may point toward the target at pixel (57, 22). The planned preparation needs the control of the piece with an outline at pixel (53, 22). The planned approach uses 11 commands. SIC uses Right to approach the piece with an outline at pixel (53, 22) to prepare the transfer of the selection.

**2d56** : The connection at pixel (53, 18) points into the square at pixel (53, 22). The piece at pixel (53, 22) may cover a connection. The possible connection at pixel (53, 22) may point toward the target at pixel (57, 22). SIC needs the control of the piece with an outline at pixel (53, 22) to move it away to test the direction of the possible connection at pixel (53, 22). The shortest approach uses 11 commands on the measured grid. SIC uses Right to approach the piece with an outline at pixel (53, 22) to prepare the transfer of the selection.

**Fait retenu avant l’action** : `choiceFacts.cascadeIntent.covered` = `{"at":[52,21],"incoming":[52,17],"next":[56,21],"exitOutsideRoute":true}` ; `shortestApproach=true`, `routeLength=11`.

**Preuve source liée** : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 50434113, 449382 octets, SHA256 `5fb5a497dd822ed98ec6d50cb2e25281fb016326e317a39c5cff8f054d97bbe1` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:7:frame:b5c73685d30a6076`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:8:frame:d63180d798e9851f`.

**Retour** : The cursor reached pixel (13, 22). SIC can continue the approach toward the piece at pixel (53, 22). Le résultat affiché reste `A pattern moved from pixel (9, 22) to pixel (13, 22).` et reste orange.

### L3, action 33

**7f (même action)** : The planned preparation needs the control of the piece with an outline at pixel (37, 26). The planned approach uses 5 commands. SIC uses Down to approach the piece with an outline at pixel (37, 26) to prepare the transfer of the selection.

**2d56** : SIC needs the control of the piece with an outline at pixel (37, 26) to move it to the gap at pixel (37, 22). The relay at pixel (37, 22) would carry the arrival from pixel (33, 22) to pixel (41, 22). The planned approach uses 5 commands. SIC uses Down to approach the piece with an outline at pixel (37, 26) to prepare the transfer of the selection.

**Fait retenu avant l’action** : `choiceFacts.cascadeIntent.relayPiece` = `{"at":[36,25],"mark":6,"guardMark":13}` ; `preparedRelay={"at":[36,21],"incoming":[[32,21]],"outgoing":[[40,21]],"shared":false}`.

**Preuve source liée** : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 66380317, 691537 octets, SHA256 `6b9f51f6deda80dcc70f85a05c3c2bb80e7a805ee7a0d3f77012201f9559ecc3` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:33:frame:ed6fd50fd27a91cf`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:34:frame:0aff4901e7c13c9f`.

**Retour** : The cursor reached pixel (29, 18). SIC can continue the approach toward the piece at pixel (37, 26). Le résultat affiché reste `A pattern moved from pixel (29, 14) to pixel (29, 18).` et reste orange.

### L5, action 63

**7f (même action)** : The planned preparation needs the control of the piece with an outline at pixel (33, 42). SIC uses Click to test the transfer of the selection at the piece with an outline at pixel (33, 42).

**2d56** : SIC needs the control of the piece with an outline at pixel (33, 42) to move it to the junction at pixel (29, 30). The relay at pixel (29, 30) would occupy the junction at pixel (29, 30). The arrival may reach both branches through the connection at pixel (33, 30) and the connection at pixel (29, 34). SIC uses Click to test the transfer of the selection at the piece with an outline at pixel (33, 42).

**Fait retenu avant l’action** : `choiceFacts.cascadeIntent.relayPiece` = `{"at":[32,41],"mark":6,"guardMark":13}` ; `preparedRelay={"at":[28,29],"incoming":[[28,25]],"outgoing":[[32,29],[28,33]],"shared":true}`.

**Preuve source liée** : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 88831563, 784168 octets, SHA256 `129aea5079c3c57a876689c360a9b45e1aab781e8fe47cd68a12cb67d6bd9ac4` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:63:frame:653ccaaee70688ac`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:64:frame:5ecf4860da0a4077`.

**Retour** : The selection transferred to the piece at pixel (9, 42). The pieces stayed in place. The control of the piece at pixel (33, 42) remains unconfirmed. Le résultat affiché reste `20 pixels changed.` et reste orange.

### L6, action 82

**7f (même action)** : The planned preparation needs the control of the piece with an outline at pixel (9, 30). SIC uses Click to test the transfer of the selection at the piece with an outline at pixel (9, 30).

**2d56** : SIC needs the control of the piece with an outline at pixel (9, 30) to move it to the junction at pixel (37, 30). The relay at pixel (37, 30) would occupy the junction at pixel (37, 30). The arrival may reach both branches through the connection at pixel (37, 26) and the connection at pixel (41, 30). SIC uses Click to test the transfer of the selection at the piece with an outline at pixel (9, 30).

**Fait retenu avant l’action** : `choiceFacts.cascadeIntent.relayPiece` = `{"at":[8,29],"mark":6,"guardMark":13}` ; `preparedRelay={"at":[36,29],"incoming":[[32,29],[36,33]],"outgoing":[[36,25],[40,29]],"shared":true}`.

**Preuve source liée** : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 102256118, 665747 octets, SHA256 `d6767631a580ce24c921e46b2975b9f22bcdaebae97ebaf6aada3f1f6604d880` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:82:frame:2d41dfd31b7c08d0`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:83:frame:a7fa93f9d6df2b69`.

**Retour** : The selection transferred to the piece at pixel (41, 34). The pieces stayed in place. The control of the piece at pixel (9, 30) remains unconfirmed. Le résultat affiché reste `20 pixels changed.` et reste orange.

## Note sur 5, sans crédit au rendu non intégré

La note **3,7/5** porte exclusivement sur les 95 actions de cette source et leurs **285 champs affichés** : clarté **4**, fidélité **4**, enchaînement **3**, utilité des preuves **3**, présence dynamique décisive **4,7** (33/35, métrique existante). Moyenne arrondie au dixième. Les liens Why corrigés améliorent la compréhension, mais les retours affichés coupent encore la relation entre vérification et prochaine action.

La note hypothétique avec les **93 retours typés** est **4,4/5** : **4 / 4,5 / 4,5 / 4,5 / 4,7**. Elle est réservée aux candidats non routés. Elle ne devient pas la note du Playground avant intégration et nouvelle revue du rendu. La note historique F reste attachée à son ancien échantillon.

## Preuves et limites de cette revue de delta

Artefact **16371312545**, **21 361 287 octets**, SHA256 **64f8d357fedad5b656ce0229ff1d500877df8b42ddf2850fe3c500171f6b5639**. Empreinte source **627540a0a85b563e7c55542c8d04c48ed47a03859bddfb425131d082a469d148**. Trace publique **d760eeb17cd88c742dcb734046aa5be55463a407446f777ad0d33f4e61c03814**, inchangée.

La revue complète 7f avait recalculé les **93 retours typés** contre les rasters, vérifié les **9 cadrages de sélection** et les **6 témoins de fin**. Le présent delta conserve cette revue seulement sur l’identité des faits, des références de frames, des métadonnées de cadrage et de la trace publique. Après la déconnexion de l’exécuteur, les nouveaux octets JSONL n’ont pas été rehachés localement et les rasters n’ont pas tous été rouverts ; leurs localisateurs exacts viennent du report CI. Cette limite est explicite dans le ledger et n’est pas remplacée par une validation inventée.

Le ledger `casc-2d56-review.json` contient chaque action, les trois paires de textes, les verdicts indépendants, les localisateurs et la comparaison à 7f. A2 conserve son localisateur différé ; son retour n’est jamais injecté dans l’état avant le choix.

## Prochaine action exacte

Aucune nouvelle exécution CASC n’est nécessaire tant que cette source ne change pas. Pour l’intégration commune, raccorder le lecteur/compositeur strict et traiter la publication différée séparément ; conserver A67–68 en orange jusqu’à correction du producteur commun. Ouvrir dans Playground : **L1 A1–6** (approche et premier résultat), **L2 A7–18** (prise de contrôle puis connexion dévoilée), **L3 A33–38**, **L4 A43–55** (relais vers le trou), **L5 A63–68** (sélection et deux actions communes), **L6 A74–95**, avec attention à **A82–83** puis aux activations de cibles. Aucun merge main ni publication du site.


## Supplément de preuve — contrôle des octets récupérés

Le run **48486866050**, job **148947813644**, exécuté sur `db100123`, a rouvert les artefacts7f et2d56. Il a rehaché les **190 lignes brutes** des95actions et comparé les matrices `proof.before/after`, les frames publiques, les palettes, les commandes et les métadonnées : **aucune différence**. La revue visuelle complète7f est donc réutilisée sur identité exacte, en plus de la relecture des32Why2d56. Ce contrôle CI ferme la réserve des octets qui était restée ouverte lors de la coupure locale. La note3,7/5, les verdicts et l'absence d'admission automatique restent inchangés. Voir [manifest des preuves](proof-recovery-manifest.json).
