# PORT — série 5, revue élargie de F

Source native `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run 48395000648. **39 actions, 117 champs**, dont tout le niveau 6 (A99–116). Aucun rejeu ni producteur modifié.

La note élargie **2,0/5** porte sur cette relecture. L’ancienne note F 2,1/5 sur A1/A99/A116 est conservée. Les producteurs communs sont identiques entre F et 822f7bb7 ; cette identité de code ne transfère pas le reçu ni la note au nouveau SHA.

## Portée

Séquences globales : 1, 2, 3, 4, 15, 16, 17, 18, 59, 60, 61, 62, 63, 64, 79, 80, 81, 82, 83, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116. Les 77 autres actions ne sont pas déclarées relues. Niveaux 1,2,3,4,5,6 partiellement relus ; seul le niveau 6 est complet pour les textes.

Treize transitions visuelles : A1, A61, A62, A80, A81, A99, A100, A104, A105, A110, A111, A114, A116. Onze vues directement inspectées ; A62/A81 réutilisées par identité PNG prouvée avec A61/A80. Les images reprennent les pixels et la palette du ZIP F vérifié, avec panneaux avant/première frame/éventuelle deuxième frame/retour stable.

## Résultat

**Why :39 orange ; Check :6 passent, 33 absents/orange ; Observed :39 orange.** Les 6 Check préparés localisent le carré blanc et retirent une assertion de pairs fixes non capturée. Leur validation ne valide pas le Why ni le résultat. Les 110 Check manquants sur 116 actions restent un comptage mécanique F.

## Liens que le lecteur doit encore deviner

- A1→4 : quelles ouvertures forment une paire et pourquoi SIC les rapproche ? La bordure, les dimensions et le motif intérieur de l’hérité disparaissent au profit de compteurs.
- A17–18 puis A82–83 : l’hérité compte jusqu’à la prochaine ouverture, le composé jusqu’à la couverture complète. A17 donne 10 contre 18 ; les deux horizons doivent être nommés pour éviter une fausse contradiction.
- A99–100 : Up puis Left n’amènent pas le carré blanc au point 17,9 ; la vaste animation rouge est temporaire. Le point 17,9 est noir dans les pixels stabilisés, sans marqueur distinct. Conserver la règle transférée comme hypothèse, ne pas baptiser ce point indicateur observé.
- A101→104 : rejoindre le contact 35,15 change les paires ; A105 doit vérifier une nouvelle liaison. A111 réutilise ensuite une paire réellement vérifiée. Les lieux, l’ancienne paire et la nouvelle liaison manquent dans les phrases composées.
- A114→116 : toutes les visites sont déjà vérifiées, il reste la sortie. Why continue pourtant à parler d’une visite restante ; Observed supprime le remplissage visible de la sortie encadrée.

## Exemples exacts et preuves

### L1 A1 — Why

Hérité : «The visible floor gives a route to the opening at (23, 15), with the crossing in 5 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).»

Composé : «The planned coverage needs 2 unverified visits and the connected floor gives the access to the unverified opening. The search found the shortest route over 5 moves to reach the remaining passage.»

Verdict : **retain_legacy_orange**. Le Why compte les visites et la route, mais perd l’ouverture, son partenaire, leurs motifs communs et l’hypothèse qui justifie cette paire. Le lecteur ne sait plus où regarder.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:3e7e40321ad15433` ; offset `133403162`, bytes `82955`, SHA-256 `df9dfa7d151896a05fcfaeac2116cb2d4329dd35343fb8c6b4977b26dde1dec2`.

### L2 A17 — Why

Hérité : «The visible floor gives a route to the opening at (23, 19), with the crossing in 10 moves. The openings share an interior pattern found on the indicators. That suggests a link with (39, 31).»

Composé : «The planned coverage needs 2 unverified visits and the connected floor gives the access to the unverified opening. The search found the shortest route over 18 moves to cover the remaining visit.»

Verdict : **retain_legacy_orange**. Le Why compte les visites et la route, mais perd l’ouverture, son partenaire, leurs motifs communs et l’hypothèse qui justifie cette paire. Le lecteur ne sait plus où regarder.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:17:frame:fb79504ac5acb831` ; offset `135941838`, bytes `269239`, SHA-256 `3290573fa41f538be1c7df0400f60e3f4928dc51c8b1c3ede390e53a44e5b9d3`.

### L6 A99 — Check

Hérité : «Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.»

Composé : «Check whether the piece at pixel (13, 9) covers pixel (17, 9).»

Verdict : **pass**. La pièce blanche peut être retrouvée au pixel13,9 ; le contrôle porte sur sa présence au site17,9 sans annoncer un résultat. Il supprime les pairs fixes non capturés (preview.peers=[]). Le Why reste séparément orange : ce Check ne prouve pas un marqueur actuel.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:99:frame:1696c0824e484789` ; offset `159493943`, bytes `352363`, SHA-256 `4b71841534ca54955e60d845612463e19d87c0e49f434c94ffeaab58297e2605`.

### L6 A99 — Observed

Hérité : «The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1286 connected pixels changed between row 3, column 7 and row 54, column 58. 1 other region changed.»

Composé : «The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1286 connected pixels changed between row 3, column 7 and row 54, column 58. 1 other region changed. La frame2 rouge est temporaire ; les frames initiale et stabilisée conservent la position du carré blanc. Ce contraste est vérifié dans les pixels natifs.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:99:frame:1696c0824e484789` ; offset `159493943`, bytes `352363`, SHA-256 `4b71841534ca54955e60d845612463e19d87c0e49f434c94ffeaab58297e2605`.

### L6 A104 — Observed

Hérité : «The square reached the marked tile at (35, 15). The openings at (19, 15) and (31, 19) now share the same mark.»

Composé : «The sprite reached pixel (35, 15) and the connections changed. 148 pixels changed. The return supported the prediction after Right.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The square reached the marked tile at (35, 15). The openings at (19, 15) and (31, 19) now share the same mark.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:104:frame:7cfc7e8e3f0c8c1b` ; offset `161043263`, bytes `324557`, SHA-256 `d0ce81f6c67339f63d8d9853e53738516bbee80455e08d6aded40c476165a8ae`.

### L6 A111 — Why

Hérité : «An earlier crossing verified this pair. Reusing it gives access to the remaining route.»

Composé : «The verified transfer gives the remaining access because the earlier return confirmed the pairing. The search found the shortest route over 6 moves to cover the remaining visit.»

Verdict : **retain_legacy_orange**. Le Why ne restitue pas les deux ouvertures et l’hypothèse ou preuve exacte de transfert ; l’horizon du parcours complet n’est pas distingué de la traversée immédiate.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:111:frame:468d9532cbaf1b31` ; offset `163325351`, bytes `339505`, SHA-256 `202740cdde3ad94e6ead0f26ce8938ff23add1268c14770b26ff767fff95afdb`.

### L6 A116 — Why

Hérité : «The confirmed visits allow a final move into the marked exit.»

Composé : «The return of action 115 supported the prediction. Check whether the piece reaches the exit because the earlier return confirmed the required coverage. The search found the shortest route over 1 move to cover the remaining visit.»

Verdict : **retain_legacy_orange**. remainingVisits vaut0 ; la sélection commune termine pourtant par «cover the remaining visit» ou «reach the remaining passage». La couverture déjà acquise doit conduire à la sortie, située par le producteur appelant.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:116:frame:92a11557ef496bbd` ; offset `164895447`, bytes `360798`, SHA-256 `8d09c91b337b08a40a59a5db294aef2c6a80a711bed03bcac1551bbb25cb5b08`.

### L6 A116 — Observed

Hérité : «The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.»

Composé : «SIC completed level 6.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:116:frame:92a11557ef496bbd` ; offset `164895447`, bytes `360798`, SHA-256 `8d09c91b337b08a40a59a5db294aef2c6a80a711bed03bcac1551bbb25cb5b08`.

## Remise commune : cas et tests

### PORT-C1

Actions : A59, A60, A79, A97, A98, A114, A115, A116.

Tester kind=exit et remainingVisits=0 avec completeCoverage vrai puis faux. Why doit désigner la sortie et ne contenir ni «remaining visit» ni «remaining passage». Ne pas déduire une nouvelle visite d’un parcours complet encore requis.

Faits : `choice.facts.kind`, `choice.facts.remainingVisits`, `choice.facts.completeCoverage`, `choice.facts.routeLength`, `paired-passage.ts:scene.goal.point`.

### PORT-C2

Actions : A1, A17, A18, A82, A83, A106, A107.

Restituer séparément distance de la prochaine traversée et longueur du trajet complet : A17 vaut10 mouvements jusqu’à la première ouverture et18 jusqu’à la couverture. Conserver couleurs, dimensions, masque intérieur et positions des deux ouvertures réellement utilisés.

Faits : `choice.facts.route`, `choice.facts.routeLength`, `choice.facts.pairs`, `paired-passage.ts:explainPairedStep`.

### PORT-C3

Actions : A101, A102, A103, A104, A105, A110, A111.

Conserver le contact 35,15 et la modification de la relation des ouvertures sur A104. Vérifier que les visites sous l’ancien appariement ne prouvent pas une nouvelle liaison ; A105 reste une traversée à vérifier, A111 réutilise la paire récemment vérifiée.

Faits : `choice.facts.switching`, `choice.facts.switchDistances`, `choice.facts.markings.rewrite`, `choice.facts.pairs`, `choice.facts.confirmedPair`.

### PORT-C4

Actions : A61, A62, A80, A81, A99, A100.

Différencier la vaste animation rouge temporaire de la position stable du carré blanc. Un retour immobile ne doit pas supprimer la mention de la frame2 temporaire. Si peers=[], ne pas annoncer des pairs fixes. Vérifier visuellement le prétendu marqueur actuel17,9 avant de le nommer comme observé.

Faits : `choice.facts.preview.from`, `choice.facts.preview.indicated`, `choice.facts.preview.witness`, `choice.facts.preview.peers`, `publicAfter.frames`, `publicAfter.frame`.

### PORT-C5

Actions : A105, A110, A111, A114, A116.

Observed doit distinguer déplacement au sol, sortie à distance d’une ouverture, changement d’indicateurs et contact avec la sortie encadrée. A116 peut rapporter le remplissage du cadre uniquement depuis les pixels natifs, séparément de la complétion officielle.

Faits : `receipt.nativeCheck`, `publicBefore.frame`, `publicAfter.frame`, `choice.facts.route`.

## Producteurs communs vérifiés

| Fichier | Blob identique F /822f7bb7 |
| --- | --- |
| `src/sic/choice-spatial-rationales.ts` | `f90462ca2c1967588b1fb9e4a24c48d7ae971f70` |
| `src/sic/choice-prepared-rationale.ts` | `2d032dcc2527e3d1980a27b0ee2c462e795e9cd4` |
| `src/sic/resolution-reasoning.ts` | `8858a786cf9d0960f1b43cada88656d4baf62c4c` |
| `src/sic/paired-passage.ts` | `2c64715e281641aaf9ed238ed7ec7356bb48cb81` |

## Note limitée

| Axe | /5 | Motif |
| --- | ---: | --- |
| clarity | 2 | Les ouvertures, partenaires, motifs et but de sortie sont absents du Why composé ; le contrôle préparé localise néanmoins la pièce réelle. |
| fidelity | 2 | La branche de sortie parle d’une visite restante quand remainingVisits=0. Le marqueur préparé n’est pas visible au pixel indiqué ; la prévision doit rester attribuée à sa règle transférée. |
| continuity | 2 | La reconfiguration A104 puis les traversées restent difficiles à relier. Les retours composés perdent l’ouverture de sortie, l’animation temporaire et le contact final. |
| evidence | 2.5 | Faits, références et offsets exacts conservés ; treize transitions vérifiées dont deux par identité PNG. L’usage des preuves ne devient pas lisible dans les phrases. |
| decisiveCoverage | 1.4 | 5×6/21, calcul mécanique F de présence des trois canaux ; ne vaut ni revue complète ni admission. |

**2,0/5** = arrondi de (2 +2 +2 +2,5 +1,4)/5. La couverture 6/21 est seulement mécanique.

## Prochaine action exacte

Lors de l’intégration commune, corriger d’abord pairedPassageChoice(kind=exit,remainingVisits=0), puis transporter les ouvertures et les deux horizons de route depuis explainPairedStep. Rejouer PORT depuis L1 seulement après modification, ouvrir L6 A99–116 et vérifier les 117 champs du présent périmètre.

Pour Playground : **PORT L1 A1–4 ; L2 A17–18 ; L3 A59–60 ; L4 A61–64 ; L5 A80–83 et A97–98 ; L6 A99–116**. Le JSON conserve les 117 comparaisons exactes, faits, références, offsets et manifestes des images.

## Addendum d’appartenance — correction de classement

Les fonctions `pairedPassageChoice` ne sont observées dans F que pour PORT. Les appels source appartiennent à sa famille. Leur présence dans un fichier qui contient aussi d’autres producteurs ne suffit pas à les classer communs. Les corrections propres restent **à faire**, et ne sont pas reportées à l’intégration commune. Seuls les comportements réellement transverses restent en remise. La nouvelle série de corrections commence après ce checkpoint de lecture.

Prochaine série de correction propre : isoler pairedPassageChoice si nécessaire, corriger les cas propres depuis les faits retenus, puis rejouer PORT depuis L1. Garder uniquement prepared.*, grammaire/rendu transverses et leurs contrats pour la remise commune.
