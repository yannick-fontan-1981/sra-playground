# CN04 — revue élargie des chaînes retenues de F

Source native `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. **68 actions, 204 champs relus séparément**, dans l’ordre des séquences retenues. Aucun rejeu, aucune modification de producteur, aucune admission en blanc.

La précédente note F **1,8/5 sur A1/A31/A240** est conservée. La note élargie **1,7/5** porte sur les68 actions ci-dessous, leurs textes, faits et branches source ; elle ne porte pas sur6148 ni sur une nouvelle exécution.

## Portée exacte

Séquences globales : 1, 2, 3, 4, 5, 6, 7, 8, 17, 18, 19, 20, 28, 29, 30, 31, 32, 33, 38, 39, 40, 52, 53, 54, 55, 56, 77, 78, 79, 80, 81, 82, 83, 84, 91, 92, 93, 137, 138, 139, 140, 141, 142, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 209, 210, 211, 212, 213, 233, 234, 235, 236, 237, 238, 239, 240.

Niveaux relus : 1,2,3,5,6. Les172 autres actions et le niveau4 ne sont pas déclarés relus. Aucun plateau/image n’a été vérifié ici ; les descriptions visuelles héritées restent des constats à confronter aux retours natifs.

## Résultat

Les68 Why sont présents mais perdent au moins un détail utile de l’hérité. Les68 Check composés manquent. Les68 Observed perdent les acquisitions ou incertitudes qui justifient la suite. **204 champs restent orange.** Sur l’intégralité du corpus gelé F, les240 Check manquent ; ce comptage ne vaut pas relecture des240 actions.

## Enchaînements à préserver

- A1→8 : identifier la pièce réactive, mesurer chaque translation, tester le quart de tour puis le répéter vers les deux connecteurs cibles. Les noms de commande et compteurs restent ; les effets acquis et points de couplage disparaissent.
- A28→33 : la route atteint une pose sans finir le niveau ; le suivi conjoint A29 est ambigu, A30 sort du modèle d’une pièce, A31 repère une forme blanche déplacée sans preuve de contrôle direct. Le composé transforme ces limites successives en déplacements génériques et laisse la répétition de Up sans raison lisible.
- A38→40, A52→56 : le clic change de pièce et montre ses connecteurs avant de la déplacer ou de la tourner. Le principe est dit, mais la pièce, ses sites et sa destination ne sont plus retrouvables.
- A77→84 puis A91→93 : sélection, rotations, approche d’un chevauchement, premier essai de chevauchement et retour final aux solides séparés. Les drapeaux `allowsOverlap`/`overlapping` distinguent ces étapes ; le texte les nomme sans en donner le lieu ni le but géométrique.
- A137→142 et A192→213 : les sélections révèlent des marqueurs et parfois une cellule blanche de changement de forme. A202 a réellement `control={cell:[7,10],ink:0,part:2,revealedBySelection:true}` ; le texte «shape of the connections» et l’absence de résultat de géométrie empêchent de comprendre ce qui a été acquis.
- A233→240 : sélectionner la pièce en row13,column2 puis six déplacements vers row10,column5 ; le résultat final doit conserver les8 paires observées et les solides séparés, sans les déduire de la seule progression officielle.

## Exemples et preuves

### L1 A1 — Why

Hérité : «Up is next in the test order (Up, Down, Left, Right, Space). To plan a fit between the connectors, SIC first needs to see which piece responds.»

Composé : «Up ranks first among 5 unmeasured commands so check whether the visible piece may move with Up.»

Verdict : orange. Le composé conserve l'ordre de test, mais perd le but d'apparier les connecteurs et ne distingue pas les pièces visibles à observer.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:76e9c99bc22f6b77` ; offset `0`, bytes `91952`, SHA-256 `571a308f88f4ce9d4594c74bd1065aeac98b5cf0e2c78fdc53a8c2a709656118` ; choix `c86d6cd121973dcb3585c0caed1878219f45c68d14c8d5ced9e4f777a752e276`.

### L1 A5 — Why

Hérité : «The projected fit pairs this piece at row 12, column 13 and row 14, column 13. The moving piece's top-left corner needs to reach row 11, column 8 on the grid. This is the remaining unmeasured command. Try it to see whether it turns the selected piece.»

Composé : «The current orientation does not match the required orientation so Space can test the unmeasured rotation.»

Verdict : orange. Le composé ne nomme ni la pièce, ni les connecteurs à apparier, ni la position/orientation cible ; il omet que Space est la commande restante à mesurer.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:ab4fb3f91da97197` ; offset `413928`, bytes `125134`, SHA-256 `1fe20e33561ea6205cb16b79866688d66682f0ea07d41f173d78b2858e6c31ce` ; choix `e1f75138ba191aa7dcfc889b6ec087da773ff508335839c8f9e009770e182f49`.

### L1 A8 — Check

Hérité : «Check that the top-left corner of the piece moves from row 4, column 4 to row 5, column 4 on the grid while the other pieces stay in place.»

Composé : «[absent]»

Verdict : orange. Champ composé absent ; conserver le contrôle hérité : Check that the top-left corner of the piece moves from row 4, column 4 to row 5, column 4 on the grid while the other pieces stay in place.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:8:frame:41a6a969506d3410` ; offset `811403`, bytes `176402`, SHA-256 `83cb43f710cdd5ada848617ff244f60d4bbc0a42fc349942854c1f33be2460a0` ; choix `18a11b15dda1ac43f8752314e9bb9e99f4f64be12319cd6aca79f8ca0cf4db6d`.

### L2 A29 — Observed

Hérité : «The return did not give a unique correspondence for both pieces.»

Composé : «82 pixels changed.»

Verdict : orange. Le composé perd ce constat utile de l’hérité : The return did not give a unique correspondence for both pieces. Il faut conserver l’incertitude de correspondance ou de contrôle, sans la remplacer par un déplacement générique.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:29:frame:826291feb6ced764` ; offset `4881535`, bytes `189224`, SHA-256 `f96fd4064d019e1c62b674d1d1ac3e73fa2c6a56a6d2436594c112e6a1533e36` ; choix `777abdcf78e321ad5c1525336ffa1e56971cdab03a99722fc55065d6075822a2`.

### L2 A31 — Observed

Hérité : «A matching white shape appears 3 pixels up from its previous position. Whether this command directly controls the shape remains open.»

Composé : «A pattern moved from pixel (12, 39) to pixel (12, 36).»

Verdict : orange. Le composé perd ce constat utile de l’hérité : A matching white shape appears 3 pixels up from its previous position. Whether this command directly controls the shape remains open. Il faut conserver l’incertitude de correspondance ou de contrôle, sans la remplacer par un déplacement générique.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:31:frame:e742736fb51a0840` ; offset `5273865`, bytes `201764`, SHA-256 `fa91b71070e37893067b5f2c8c666556c498c98ac837d2933d109c274a6b25a0` ; choix `e2d09db2436521daafc55582411922aec82649cc0aede6e0510d82ec815b435a`.

### L2 A39 — Why

Hérité : «Select the piece at row 5, column 13 so it can move next. The projected fit pairs this piece at row 18, column 9 and row 13, column 11 and 2 other sites once the other pieces also reach their planned positions. The moving piece's top-left corner needs to reach row 13, column 9 on the grid.»

Composé : «The unselected piece does not match the required placement so the movement of the unselected piece requires the selection.»

Verdict : orange. Le principe sélectionner avant de déplacer est conservé, mais la pièce à cliquer, sa destination et les connecteurs qui motivent ce changement de sujet ont disparu.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:39:frame:96c9732fb84c232e` ; offset `7003264`, bytes `222824`, SHA-256 `abc7cb251a9c4e00ebcc1b60caf1b30115289f3a10e764414ae1cb8342c18e3f` ; choix `0f1ab51d1e1e3cee51a989431fc15b9a5b78dfec3a01b5682aede320291f68c0`.

### L3 A83 — Observed

Hérité : «The visible arrangement matches the projected overlap with the moving piece's top-left corner at row 4, column 6 on the grid.»

Composé : «145 pixels changed. The return supported the prediction after Right.»

Verdict : orange. Le composé perd ce constat utile de l’hérité : The visible arrangement matches the projected overlap with the moving piece's top-left corner at row 4, column 6 on the grid.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:83:frame:121839ee9f3aa564` ; offset `17479583`, bytes `231016`, SHA-256 `70a217781d367b787c0390aa97e35eb94ff91118752607168991bbc515f86047` ; choix `03a6c7a782d903ba9a31200c2a5921f176b9b3b2b311332c52363be8b7bcf4ce`.

### L6 A202 — Why

Hérité : «The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.»

Composé : «The separate control borders the selected piece so check whether the separate control may change the shape of the connections.»

Verdict : orange. Le composé nomme un contrôle séparé sans le situer et parle de «shape of the connections» ; il s'agit de la géométrie de la pièce donnant un autre ensemble de connecteurs, dont le but de comparaison est perdu.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:202:frame:bfbc5f3ef523c953` ; offset `45755058`, bytes `215867`, SHA-256 `a4e65168c338e18b30c0e0edfcb6fe30b259ee096a2a3173e065b025eee63bda` ; choix `ea4c1fb3f69aa51986b1e0c2f4a699b0cb5054f1233a8cb050bfe33663624cc5`.

### L6 A240 — Observed

Hérité : «The winning animation shows the predicted piece positions. The connectors measured earlier form 8 pairs in this arrangement, with the solid parts separate. The game recorded another completed level.»

Composé : «SIC completed level 6.»

Verdict : orange. Le composé perd ce constat utile de l’hérité : The winning animation shows the predicted piece positions. The connectors measured earlier form 8 pairs in this arrangement, with the solid parts separate. The game recorded another completed level.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:240:frame:338efe487995dbe8` ; offset `54809725`, bytes `250051`, SHA-256 `9d638a23f287b23e86c6e10cefd480c31c934a26fb9158841aadb6c4f095109b` ; choix `b17feebc574df45976c54c23f79e43a606c289f3757fb126096d8da276283acc`.

## Producteurs communs examinés

Les fichiers suivants ont exactement le même blob entre F et`472bf8e4`. Les défauts de code identifiés ne sont donc pas attribués à une version périmée. Cette identité ne transfère pas la note ni le reçu natif sur ce dernier SHA.

| Fichier | Blob identique |
| --- | --- |
| `src/sic/choice-motion-rationales.ts` | `ed9f2b62bf738dda5eca256f1848057c1951aca0` |
| `src/sic/choice-route-rationales.ts` | `1995a597b3241b1470cbfcf91a5e9739b2ca9c63` |
| `src/sic/port-pairing.ts` | `4824a5850a4c6e9024b62519fcec245a41e38cd1` |
| `src/sic/cavity-access.ts` | `14b2a592a85edef9dbd76e59e68af7ab1fb27bc9` |
| `src/sic/coupled-motion.ts` | `f4ed259bd58ba8042cfd75262cea8332c44ad986` |
| `src/sic/resolution-reasoning.ts` | `8858a786cf9d0960f1b43cada88656d4baf62c4c` |

`port-pairing.ts` calcule déjà `pairing`, `target`, `lastMotion` et les poses attendues pour le texte hérité. Le certificat commun reçoit poses/goal/expected et compte les ports, mais ne transporte pas les sites exacts décrits par `describePairingTarget`. `cavity-access.ts` garde aussi une zone de pièce dans la situation alors que le certificat `cavityAccessChoice` ne la reçoit pas. La correction commune doit partir de ces faits réellement utilisés.

## Cas et tests proposés

### CN04-C1 — A1, A2, A3, A4, A5, A6, A7, A8

Faire varier identité, couleur, position et commande. Why doit relier le dernier effet mesuré au test suivant, puis annoncer les points de connecteurs et le quart de tour requis. Check distingue mesure, rotation et déplacement ; pas de couleur/position fixe de CN04.

Source : `poses[part]`, `goal[part]`, `motion`, `measuredTurn`, `describePairingTarget(local,goal,part)`.

### CN04-C2 — A28, A29, A30, A31, A32

Fixture retour ambigu : A29 ne donne pas de correspondance unique, A30 sort du modèle de déplacement d'une seule pièce, A31 ne confirme pas le contrôle direct. Observed doit conserver ces incertitudes même lorsqu'un motif de pixels se déplace.

Source : `coupled.previous`, `candidates`, `priorTests`, `stoppingEvidence`, `summary.check`.

### CN04-C3 — A39, A52, A77, A234, A235

La cible de la sélection diffère de la pièce active ; nommer sa position et l'appariement futur. Le Check du clic conserve toutes les poses ; le geste suivant contrôle seulement la translation de la cible. Ne pas dire que le clic accomplit l'appariement.

Source : `part`, `active`, `poses`, `expected`, `goal`, `connectionCounts`.

### CN04-C4 — A80, A81, A82, A83, A84, A91, A92, A93

Trois scénarios séparés : approche sans chevauchement immédiat, premier chevauchement testé, retour à la disposition finale avec solides séparés. Garder l'échec de recherche comme résultat de recherche, pas preuve qu'aucun autre chemin n'existe.

Source : `allowsOverlap`, `overlapping`, `poses`, `expected`, `goal`.

### CN04-C5 — A137, A138, A139, A140, A201, A202, A203, A209, A210, A211, A212

Le clic A202 vise la cellule[7,10] d'encre0 rattachée à part2 et révélée par la sélection A201. Nommer la cellule blanche et la géométrie de la pièce, pas la «forme des connexions». Comparer les marqueurs avant/après et distinguer répétition sans acquis de changement documenté.

Source : `control.cell`, `control.ink`, `control.part`, `control.revealedBySelection`, `connectionCounts`.

### CN04-C6 — A18, A93, A240

Comparer positions finales, solides séparés et paires de connecteurs depuis les observations natives ; la progression officielle seule ne prouve pas2/3/8 paires. À A240, les16 connecteurs et la pose projetée ne remplacent pas le contrôle du retour animé.

Source : `poses`, `expected`, `goal`, `connectionCounts`, `winning animation/acquired frame`.

## Note limitée à cette relecture

| Axe | /5 | Motif |
| --- | ---: | --- |
| clarity | 2 | Les intentions restent reconnaissables mais la pièce, ses connecteurs, son arrêt et les commandes locales ne sont plus repérables dans les champs composés. |
| fidelity | 2.5 | Les faits réels étayent le choix de commande et le mode approche/essai, mais l'incertitude d'identité/contrôle de A29–31 et le caractère partiel de la disposition sont omis ; le contrôle de forme est décrit trop vaguement. |
| continuity | 1.5 | Les résultats ne restituent ni l'acquis du geste précédent, ni les connecteurs révélés, ni le changement de géométrie qui permet le plan suivant ; Check manque partout. |
| evidence | 2.5 | Les snapshots poses/expected/goal/motion/control et offsets natifs sont disponibles ; les identités et sites d'appariement réellement calculés par l'appelant restent absents de la phrase et partiellement du certificat de choix. |
| decisiveCoverage | 0 | Indicateur mécanique F conservé : aucun des22 moments n'a les3 champs composés. Les240 Check sont absents ; ce calcul ne transforme pas les172 actions non relues en revue éditoriale. |

**1,7/5** = (2 + 2,5 + 1,5 + 2,5 + 0)/5. La couverture0/22 vient du calcul mécanique F publié ; elle est indépendante de la sélection éditoriale de68 actions.

## Prochaine action exacte

Intégration commune : ouvrir CN04 F L2 A28–32, comparer le suivi ambigu aux retours natifs et conserver l'incertitude ; ouvrir L6 A201→202 puis A234→240 pour ajouter l'identité, les sites de connecteurs et les Check. Rejeu depuisL1 seulement après correction du producteur.

Pour Playground, utiliser les séquences globales F : **L1 A1–8 ; L2 A28–33 et A38–40 ; L3 A77–84 et A91–93 ; L5 A137–142 ; L6 A192–203, A209–213 et A233–240**. Rouvrir le natif depuis ses offsets avant toute nouvelle formulation sur le contrôle direct, la cellule blanche ou les huit paires finales.

Les textes exacts, faits, clauses, références et offsets de chaque champ sont dans `CN04-review.json` (copie compressée identique `CN04-review.json.gz`).
