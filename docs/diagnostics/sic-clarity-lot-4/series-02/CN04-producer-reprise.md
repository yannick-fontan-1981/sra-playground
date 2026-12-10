# CN04 — producteur propre, reprise avant rejeu du trio

## État et prochaine action exacte

**Prochaine action : rejouer CN04 seul depuis le niveau 1 avec la correction de rétention JSON ci-dessous.** Le run du trio `48478834894`, source `57a94cee059e66d9b3ff5651528bef8e57ebbb93`, a validé CRAF (6 niveaux, 106 actions) et SERI (6 niveaux, 54 actions), mais CN04 a échoué après A1, avant toute validation de niveau. Pour CN04, comparer ensuite les 240 commandes, les préfixes, les budgets et les effets à F ; examiner séparément Why, Check et Observed. Les phrases de fixture de ce dossier ne sont pas déclarées validées par ce parcours interrompu.

Le manifeste local final est `CN04-producer-blobs.json`. Les deux anciens blobs `6b7cc841…` et `dd3c9e4c…` sont remplacés ; ne pas les intégrer.

| Fichier | Blob final |
| --- | --- |
| `src/sic/choice-port-pairing.ts` | `bb34b006342d44e853777221c06262cce6aaa5a1` |
| `src/sic/port-pairing.ts` | `ba2e6b389a1d0e3b8fdda5f5fce578ac72efe72a` |
| `tests/sic-port-pairing-clarity.test.ts` | `174413632b7ea4c16f04f2687ffa85826db3d354` |
| `tests/fixtures/sic-port-pairing-clarity-f.json.gz` | `8d83b39aad71d7d9472d7ed65a75010951cc21a4` |

Le producteur de départ `port-pairing.ts`, blob `4824a5850a4c6e9024b62519fcec245a41e38cd1`, a été revérifié sur la branche dédiée avant remise. Il est identique au code F. Le fichier `choice-route-rationales.ts`, blob `1995a597b3241b1470cbfcf91a5e9739b2ca9c63`, reste intact.

## Correction de la frontière native après le run du trio

L’archive `series02-06-57a94cee.zip` a pour SHA256 `43e15be9da7a9c371658baed0e5bc2c270c861badd5f916a90baaaf69df3f2f2`. `candidate.jsonl` donne l’erreur exacte : `Native retained state requires explicit JSON values Start a new reasoning session to continue.` Le typecheck et les tests précédents passaient, mais ne traversaient pas la rétention native.

Le nouveau champ `rotationProofRef` était ajouté avec la valeur `undefined` dans l’état après A1 ; l’initialisation pouvait aussi ajouter les deux champs de preuve avec une valeur absente. `retainNativeJson` rejette précisément ce type de donnée. La correction omet la propriété lorsqu’aucun témoin de rotation n’existe et initialise la table des preuves de déplacement à `{}`. Elle ne change ni les commandes, ni les mesures, ni la frontière commune ; elle ne remplace pas le témoin absent par l’observation courante.

Le nouveau test a d’abord reproduit le même échec sur le vrai retour F d’A1. Après correction il appelle directement `retainNativeJson(family.state())`, sans nettoyage par `JSON.stringify`, conserve la preuve du déplacement Up, restaure l’état et vérifie la commande A2 identique. Il vérifie aussi que la frontière continue à refuser un objet synthétique contenant `rotationProofRef: undefined` et qu’un vrai témoin de rotation A5 reste retenu. Journaux : `CN04-json-boundary-before-fix.log` et `SERI-CRAF-CN04-json-boundary-tests.log`. **40 tests passent, dont 12 CN04.** Le nouveau rejeu complet CN04 reste nécessaire.

## Périmètre, preuves et limites

La revue historique fournie par le lot couvre 68 actions : A1–8, A17–20, A28–33, A38–40, A52–56, A77–84, A91–93, A137–142, A192–203, A209–213 et A233–240. Sa note **1,7/5** reste celle de ce seul périmètre F. Aucun relèvement de note, aucune admission en blanc et aucune conclusion sur les 172 autres actions ne découlent des tests ci-dessous.

Le scan des 109 compacts F attribue 222 actions CN04 à `portChoiceRationale`, dont l’unique appelant est `port-pairing.ts`. Les 18 autres actions CN04 viennent notamment de producteurs cavity/coupled transversaux et restent au dossier commun. Les autres raisons `ports.*` de PIPE sont produites ailleurs.

Source historique F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Archive `choice-rationale-lot-23-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, ID `16331976877`, SHA256 `18f5379eb4b5fcb4d817bafeac69d37c50e9e4b3f18fa2d2c237b99df192758c`.

31 lignes natives ont été extraites par offset et longueur puis vérifiées par leur SHA256 : A1–8, A17–20, A39–40, A53, A55, A77–78, A80, A82–84, A92–93, A201–203, A234–235 et A239–240. Sept triptyques ont été lus : A1, A5, A39, A83, A93, A202, A240. A93 montre l’assemblage dans la première image de retour avant le plateau suivant ; A240 conserve le plateau gagnant. Le dossier de preuves complet reste dans les artefacts.

La fixture compressée contient 26 de ces lignes, avec modèles, poses, images avant/après, commandes, textes hérités/composés F et références natives. `CN04-producer-candidate.json.gz` contient les 26 triplets comparés et les faits proposés. Les références historiques ajoutées aux projections sont explicitement identifiées comme **nouvelle métadonnée proposée**, absente du snapshot F ; les tests du `record` natif vérifient leur provenance sur les retours réels.

## Ce qui change et pourquoi

Le nouvel appel propre `portPairingChoiceRationale` reçoit les valeurs du plan réellement sélectionné. `portPairingLandmarks` ne relance aucune recherche. Il projette le même modèle sur la pose du pas courant et sur sa cible, conserve les sites d’appariement, indique si d’autres pièces doivent encore rejoindre leurs positions et donne un repère situé sur une cellule solide. Le réglage de grille (`unit`, `phase`) et son centre en pixels sont conservés séparément des coordonnées de grille.

Les recherches `assemblePorts` et `portAccessPath`, le choix des pièces/commandes, les gardes, les conséquences natives et les textes hérités ne sont pas modifiés. Les données ajoutées à l’état servent uniquement aux preuves : `motionProofRefs` et `rotationProofRef`. Les retours qui ont établi une valeur restent distincts des retours ultérieurs seulement compatibles. Une nouvelle valeur mesurée reçoit son propre témoin. Un snapshot ancien sans témoin ne reçoit pas de certitude reconstruite : le candidat correspondant reste absent et le texte hérité reste disponible.

### Why : cas décisifs

**A5 → A6 → A7, niveau 1, rotation.** F composé A6 disait seulement : « The current orientation does not match the required orientation so Space can supply the observed rotation. » Le nouveau certificat conserve les deux sites de raccordement, la cible, le quart de tour horaire observé et son vrai retour A5. Après capture, A6 comporte : « The return of action 5 showed that the selected piece rotates in the clockwise direction over a quarter turn with Space. The required orientation requires 2 remaining presses with Space. » A7 conserve ce même témoin et passe à une pression restante. Le nombre utilise le coût de quart de tour consommé par `assemblePorts` pour la cible retenue ; il n’est pas appliqué à un contrôle encore inconnu ni à un demi-tour.

**A39, niveau 2, choix de la pièce.** L’ancien composé ne nommait que « the unselected piece » et « the required placement ». Le nouveau commence par la vraie cellule solide du grand J vert : « Select the piece containing the solid cell at row 11, column 13 with Click at pixel (40, 34) to move this piece toward the projected fit. » La case row 5, column 13, origine de sa boîte, est vide sur le plateau ; elle n’est donc pas proposée comme cellule dessinée. Les quatre sites du but sont conservés : (row 18, column 9), (row 13, column 11), (row 15, column 13), (row 17, column 13). La phrase précise que les autres pièces doivent aussi atteindre leurs positions prévues. Les sites proviennent de `placedPorts(model, part, goal[part])`, et cette dépendance compare les autres poses à leurs cibles.

**A80 → A83 → A93, niveau 3, chevauchement.** A80/A82 approchent un chevauchement à tester. A83/A84 testent le pas qui chevauche réellement le matériau solide. A93 suit de nouveau une route séparée et effectue son dernier mouvement. Le résultat négatif de la recherche d’une route séparée n’est pas transformé en impossibilité générale. Les drapeaux `allowsOverlap`, `overlapping` et `movesLeft` restent distincts, tels que le producteur les a utilisés.

**A202 → A203, niveau 6, contrôle de forme.** F composé A202 disait : « The separate control borders the selected piece so check whether the separate control may change the shape of the connections. » Cette cellule blanche est d’abord à l’intérieur du dessin sélectionné. Le nouveau texte vise directement le bon élément : « Click at pixel (25, 34) tests the white cell at row 11, column 8. » Après la modification de forme, A203 vise : « Click at pixel (31, 34) tests the white cell at row 11, column 10. »

Le drapeau `revealedBySelection` persiste dans `observeSelectedGeometryControl` quand `next` conserve le contrôle avec une nouvelle cellule. Il ne prouve donc pas que la sélection initiale a révélé sa position actuelle. Une première version du candidat commettait cette attribution ; elle a été corrigée avant le gel. A203 conserve l’expérience de forme et les coordonnées présentes, sans attribuer ce nouveau site à A201. Le test vérifie aussi que la cellule A203 ne fait plus partie du matériau solide du nouveau modèle.

### Check : contrat indépendant

Chaque stratégie dispose désormais de son Check propre. La calibration demande de comparer les pièces, puis de mesurer l’effet sur la pièce repérée et de comparer les autres, sans annoncer que celles-ci resteront immobiles. La sélection demande le changement d’apparence ou les marqueurs encore inconnus tout en vérifiant les positions. La rotation demande le sens et l’amplitude réellement mesurés, ou laisse la rotation ouverte avant sa première mesure. Le test de forme compare forme et raccords, puis les positions des autres pièces ; il n’exige pas abusivement que la forme et les raccords changent tous deux.

Pour une translation, le Check utilise la pose du pas courant, pas celle du début du préfixe. A240 vérifie ainsi row 10, column 4 → row 10, column 5. Le repère matériel identifie la pièce même lorsque l’origine de sa boîte est vide.

### Observed : inchangé, toujours à qualifier séparément

Le compositeur commun d’Observed n’est pas touché. A39 perd encore les quatre marqueurs mesurés et leur position ; A202 perd le changement de forme et la conservation des autres pièces ; A240 remplace encore la preuve physique de huit paires par le seul enregistrement de fin de niveau. Aucun succès du parcours ne valide ces formulations. Les textes hérités restent orange sur ces lacunes.

## Validation effectuée et prochaine porte

40 tests ciblés passent après la correction JSON : 12 CN04, 8 SERI, 6 CRAF et 14 existants. La commande complète et les résultats restent dans `SERI-CRAF-CN04-json-boundary-tests.log`. Les nouveaux tests vérifient notamment les cellules réellement occupées, la cible et les quatre sites, l’effet de la dépendance aux autres pièces, le retour A5 conservé après rotation compatible/retour sans effet/translation, le rejet des témoins futurs ou étrangers, les vieux snapshots sans preuve, les trois phases de chevauchement, A202→A203 et la rétention native après A1.

La grammaire et le compositeur acceptent les 26 candidats de fixture, chaque Check indépendamment. Ceci vérifie leur structure et leur provenance, pas leur admission éditoriale. Les 26 lectures gardent leurs commandes et leur but d’origine. `choice-route-rationales.ts`, `choice-family-rationales.ts`, `reasoning-english.ts` et `fallback-projections.ts` sont byte-identiques à F.

Le typecheck complet du trio a passé sur `57a94cee`; celui de la correction JSON reste à vérifier dans la porte CN04. Le typecheck local du chantier précédent avait dépassé la mémoire. Le parcours CN04 interrompu n’est pas déclaré valide.

## Cas pour l’intégration commune

1. **Référence historique exacte.** A7 doit citer le retour A5, distinct de l’appui immédiat A6. `captureChoiceRationale` ne numérote aujourd’hui qu’un témoin égal à l’observation courante. Le candidat conserve donc le vrai `evidenceActionRef` mais affiche encore « earlier action » pour A7. Test commun : rendre A6 puis A7 et ne jamais rebaptiser A5 en A6.
2. **Origine de la boîte.** La grammaire ne possède ni « top-left corner » ni un libellé équivalent clair. Le candidat garde « origin of the footprint », le site exact et une cellule solide distincte. Tester A39, dont l’origine est vide, puis A240, dont le repère solide diffère de l’origine. Conserver l’orange si un lecteur doit encore deviner le sens d’« origin » ; ne pas perdre le détail hérité pour obtenir une couverture de présence.
3. **Observed physique et preuves de fin.** Projeter les marqueurs natifs d’A39, le changement de forme d’A202 et les huit paires d’A240 uniquement à partir de leurs observations/animations attestées. Ne jamais déduire les huit paires du seul compteur officiel. La même porte doit laisser ouverte une correspondance ambiguë comme A29/A30, produite ailleurs.

## Actions exactes à rouvrir après le rejeu

- CN04 niveau 1 : A1→A2, puis A5→A6→A7→A8 ; réutilisation tardive A17.
- CN04 niveau 2 : A39→A40, puis A53→A55.
- CN04 niveau 3 : A77→A78, A80→A82→A83→A84, puis A92→A93.
- CN04 niveau 6 : A201→A202→A203, puis A234→A235 et A239→A240.

Pour chaque série, ouvrir Why, Check et Observed séparément et comparer au texte hérité de la même action. Le SHA à ouvrir sera celui du prochain gel du trio, pas le SHA F des fixtures.
