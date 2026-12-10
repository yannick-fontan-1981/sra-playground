# TRCP — revue finale native `8c289c99`

## Résultat et périmètre

Source `8c289c99fb7b31258f3e5cf169e4ba15d622db12` ; CI 48481924547, job 148931358692, artefact 16369628862 (33 418 607 octets), ZIP SHA256 `727b9bc35dd96a7cb2488bebfa83f708d0280e37b6a2d8bf55ce4848b1e531b9`. Typage et 30 tests du gel réussis. Rejeu depuis L1 : **6 niveaux, 240 actions**, répartition 24/30/37/46/54/49. Les neuf comparaisons avec F sont vraies, aucun choix invalide ni preuve future, étrangère ou introuvable. Les gels antérieurs `2d898871` et `33769703` arrêtés avant le natif ne sont pas des reçus de cette correction.

La chronologie complète des 240 actions et 720 champs avait été lue à `5816893f`. La reprise à ce SHA relit les **23 Why modifiés, 15 retours candidats modifiés et 19 nouveaux couples de preuve**. Les 240 commandes, niveaux, formulations héritées, faits de choix, faits de retour et références avant/après/citées sont identiques au reçu précédent. Chaque nouvelle ligne brute a été vérifiée par son SHA256 ; les verdicts inchangés sont reportés avec ces nouvelles ancres et leurs empreintes de texte. Aucune projection locale n'est présentée comme un reçu natif.

## Verdicts indépendants

| Champ | Passe à la relecture | Orange | Limite |
| --- | ---: | ---: | --- |
| Why composé | 223 | 17 | Noms de couleurs du rendu commun |
| Check composé | 235 | 5 | Noms de couleurs du rendu commun |
| Observed actif | 0 | 240 | Compteur de pixels ou seule complétion officielle |
| Observed propre candidat | 184 | 2 | 54 retours communs sans candidat ; les 2 autres ont la réserve de couleur |

« Passe » est un verdict éditorial ; il ne modifie pas automatiquement l'affichage blanc/orange. Le raccordement des retours propres reste réservé à l'intégration commune. La note ne crédite pas ces candidats comme texte actif.

## Ce qui ferme le lien chronologique

Les 23 débuts de connexion non fusionnants nomment maintenant les sources et les sorties réelles de `choiceFacts.sources/sourceBoxes/outlets/outletBoxes`. Pour les 17 reprises où `tested` vaut déjà vrai, « The earlier selection opened the cell » devient « The earlier selection opened a cell, so SIC can test this connection with Click ». Le lecteur distingue enfin la case ouverte auparavant de celle qu'il va tester, et comprend le choix de la commande maintenant. Les comptes d'ouvertures, la séparation des autres canaux et la comparaison des dispositions sont conservés.

Aux 15 fins de connexion qui ne terminent pas encore le niveau, le retour candidat compte les sorties qui présentent la couleur attendue et conclut « SIC can test the next connection ». Cette conclusion exige une case ouverte, aucune ouverture restante pour cette connexion, toutes ses sorties remplies, la couleur dominante inchangée des sorties voisines et l'absence de complétion officielle. Les comptes proviennent de `returned.allOutlets`, déjà acquis ; aucun apprentissage ni parcours n'a changé. A100 remplit seulement la première des deux sorties roses et ne reçoit pas cette autorisation ; A103 remplit la seconde et la reçoit. A240 distingue la preuve de toutes les sorties remplies de la complétion officielle, sans annoncer une connexion suivante.

Les 19 nouvelles preuves utilisent l'image native 3 et englobent la case et toutes les sorties. Les deux rasters de chaque cadrage ont été comparés exactement au raster natif correspondant ; toutes les sorties sont dans le cadrage. Les planches ont été lues visuellement. Treize cadrages intermédiaires inchangés restent centrés sur la case et ne répètent pas l'image d'une sortie remplie auparavant, même si le candidat rappelle sa couleur ; cette portée est signalée dans le ledger, avec le raster complet et la première preuve de remplissage disponibles.

## Réserves communes

La palette TRCP est mesurée : encre 9 `#68ACEB` bleue, 10 `#76DBD8` cyan, 14 `#88CEA3` verte. Le rendu commun nomme 9 et 10 « cyan », et 14 « light gray ». Les huit Why de mélange déjà réservés sont A72/A77/A131/A143/A148/A169/A211/A216. Les nouveaux débuts de connexion A7/A25/A44/A65/A126/A138/A145/A163/A206 exposent le même défaut dans leur nom de source et restent orange malgré le lien causal réparé. Check : A18/A32/A54/A72/A76 ; candidats : A72/A76. Le dossier commun conserve les faits et tests de palette ; aucun rendu commun n'est modifié ici.

Les 54 premiers retours sont produits par l'exploration commune et n'ont pas de `sic.paired-channels-return.v1`. Leur acquisition/raccordement reste un cas commun distinct. Les 186 autres retours propres sont immédiats, traçables et gardés dans une colonne candidate.

## Note limitée au périmètre relu

**3,8/5**, composée de clarté 4, fidélité 3, enchaînement 3, preuves 4, couverture décisive 5. Couverture calculée par le sélecteur existant : **22/22**, 13 variantes, 240 actions. Elle mesure la présence des champs et des liens, pas leur admission sémantique. La baisse de qualité causée par les retours actifs génériques reste comptée. L'ancien 3,5 à `5816893f` et le 1,9 historique F limité à A1/A143/A240 sont conservés séparément.

## Actions exactes à ouvrir dans Playground

Ouvrir **TRCP, SIC, depuis le niveau 1**, puis les gestes dans la trace : **L1 geste 1 (A1)** pour le plan source→sortie ; **L1 geste 19 (A19)** pour la réutilisation expliquée ; **L4 gestes 9 puis 12–13 (A100, A103, A104)** pour la première sortie, la connexion terminée puis la suivante ; **L5 geste 6 (A143)** pour le mélange réutilisé et la réserve de palette ; **L6 geste 49 (A240)**, preuve image 3, pour les sept sorties et la complétion. Les candidats de retour ne s'affichent dans le panneau Observed qu'après le raccordement commun ; avant cela, les lire dans la colonne candidate du ledger.

## Exemples avec ancres

### L1 geste 1 — A1

Hérité : 6 closed cells remain on the planned route to the outlet at column 38, row 39. Selecting this cell tests whether the planned connection can be opened.

Composé actif : The planned route should connect the yellow source at pixel (24, 25) to the marked outlet at pixel (40, 41). The planned route of the marked outlet at pixel (40, 41) requires 6 openings. The click tests the opening of the selected cell at pixel (24, 29). The planned route should preserve the separation of 2 other channels. The initial layout required 24 openings. The selected layout minimizes the count of the openings among the compared layouts.

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 107507413, 112405 octets, SHA256 `52d45194240575864622d456d6bb416e6d1cd909764f9c0858babaff1a5d28ab`. Les faits, références avant/après et empreintes de texte sont dans le ledger A1.

### L1 geste 19 — A19

Hérité : 6 closed cells remain on the planned route to the outlet at column 30, row 23. Earlier selections opened cells, so the same action can start this connection.

Composé actif : The planned route should connect the red source at pixel (16, 33) to the marked outlet at pixel (32, 25). The planned route of the marked outlet at pixel (32, 25) requires 6 openings. The earlier selection opened a cell, so SIC can test this connection with Click. The planned route should preserve the separation of 2 other channels. The initial layout required 24 openings. The selected layout minimizes the count of the openings among the compared layouts.

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 111095000, 286596 octets, SHA256 `06351e9e0fe8a58a45f7773069c85e63a644e31e15fe9496c89bb8c7f01df7a1`. Les faits, références avant/après et empreintes de texte sont dans le ledger A19.

### L3 geste 10 — A64

Hérité : The selected cell at column 10, row 15 opened. The marked outlet now shows the planned color.

Composé actif actuel : 30 pixels changed.

Retour candidat : The selected cell at pixel (12, 17) opened. All 3 other outlets kept the same color with the largest count of the pixels. The marked outlet at pixel (12, 13) showed white. 1 of 4 marked outlets showed the planned colors. SIC can test the next connection.

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 124988231, 335997 octets, SHA256 `6f673b4a1ca0bf24b071d84f65bab16f9b142204689452ae60bffdcbeb94ab48`. Les faits, références avant/après et empreintes de texte sont dans le ledger A64.

### L4 geste 9 — A100

Hérité : The selected cell at column 42, row 19 opened. The number of outlets showing the planned color changed from 0 to 1 of 2. The planned route has 3 closed cells left. The next one is at column 46, row 23.

Composé actif actuel : 30 pixels changed.

Retour candidat : The selected cell at pixel (44, 21) opened. All 4 other outlets kept the same color with the largest count of the pixels. The marked outlet at pixel (48, 21) showed pink. The remaining route requires 3 openings. SIC can test the opening of the next cell at pixel (48, 25).

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 138415899, 387053 octets, SHA256 `a9a8e9c9d5970abd73174ecbf6e0c4d9a4a1cac4dc4640acba811fb9d801a3c1`. Les faits, références avant/après et empreintes de texte sont dans le ledger A100.

### L4 geste 12 — A103

Hérité : The same circuit filled all its outlets and preserved the neighboring circuits.

Composé actif actuel : 30 pixels changed.

Retour candidat : The selected cell at pixel (44, 29) opened. All 4 other outlets kept the same color with the largest count of the pixels. The marked outlet at pixel (48, 21) showed pink. The marked outlet at pixel (40, 29) showed pink. 2 of 6 marked outlets showed the planned colors. SIC can test the next connection.

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 139553572, 393515 octets, SHA256 `b13697b0dc35141d882bfa7bb7bae83d45de666527d2deca5dee7bcb9fd67b46`. Les faits, références avant/après et empreintes de texte sont dans le ledger A103.

### L4 geste 13 — A104

Hérité : 11 closed cells remain on the planned route to the outlet at column 30, row 11. Earlier selections opened cells, so the same action can start this connection.

Composé actif : The planned route should connect the yellow source at pixel (56, 29) and the red source at pixel (48, 45) to the marked outlet at pixel (32, 13). The planned route of the marked outlet at pixel (32, 13) requires 11 openings. The earlier selection opened a cell, so SIC can test this connection with Click. The planned route should preserve the separation of 3 other channels. The initial layout required 46 openings. The selected layout minimizes the count of the openings among the compared layouts.

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 139947087, 388099 octets, SHA256 `d97beed143bf06c11f001c11d38f0394e2cd022cc4888398fe428feab60b9be8`. Les faits, références avant/après et empreintes de texte sont dans le ledger A104.

### L5 geste 6 — A143

Hérité : The selected cell at column 30, row 35 opened. The opened cell shows cyan, the predicted mixture. The other 5 outlets kept their dominant colors. The planned route has 1 closed cell left. The next one is at column 30, row 23.

Composé actif actuel : 73 pixels changed.

Retour candidat : The selected cell at pixel (32, 37) opened. The selected cell showed cyan. The measured mixture matched the prediction. All 5 other outlets kept the same color with the largest count of the pixels. The remaining route requires 1 opening. SIC can test the opening of the next cell at pixel (32, 25).

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 155546122, 454446 octets, SHA256 `11a0cc779059b831b9416f4bd4b746298d8b654b8a997192fdfe33718bb77a00`. Les faits, références avant/après et empreintes de texte sont dans le ledger A143.

### L6 geste 49 — A240

Hérité : The winning animation shows all 7 marked outlets filled with their planned colors after this cell opened. The game recorded another completed level.

Composé actif actuel : SIC completed level 6.

Retour candidat : The selected cell at pixel (47, 52) opened. All 6 other outlets kept the same color with the largest count of the pixels. The marked outlet at pixel (47, 49) showed yellow. Frame 3 showed the planned colors at all 7 marked outlets. The game recorded the completion of level 6.

Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 195406657, 478333 octets, SHA256 `f6d0e57652c2e32a3af8193c61929765f8f00404673a0e74fcb06a5b64dddcdd`. Les faits, références avant/après et empreintes de texte sont dans le ledger A240.

## Reprise exacte

Ne pas rejouer TRCP pour cette revue : le reçu natif complet ci-dessus valide le parcours. Lors de l'intégration commune, raccorder `readPairedChannelsReturn`/`composePairedChannelsReturn` selon les noms exportés dans le module, acquérir les 54 retours communs, appliquer le test de palette sur les actions réservées, puis relire séparément Why/Check/Observed aux actions ci-dessus. Conserver cette revue et son SHA ; ne pas attribuer un futur rendu intégré à ce reçu.
