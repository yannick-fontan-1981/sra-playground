# VOIS — revue complète source 9b66471f

## Résultat vérifié

**6 niveaux, 196 actions, 588 champs affichés** relus dans l’ordre ; **196 retours typés** relus séparément. Source `9b66471fdae9020a0db9c597f8833c41bc6ca8e6`, run [48479033426](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479033426), job `148922555953`. Parcours F exact depuis L1 : **14 / 18 / 34 / 23 / 36 / 71** actions. Typage global et **23/23 tests** réussis sur cette source. Zéro raison manquante, invalide, future, étrangère ou sans preuve.

| Champ ou candidat | Bilan 9b |
| --- | --- |
| Why | **97/196** admissibles ; 99 restent orange |
| Check | **168/196** admissibles ; 28 restent orange |
| Observed réellement affiché | **0/196** admissibles |
| Retours typés | 66 immédiats + 130 différés |
| Texte typé seul | **164/196** suffisamment complet |
| Candidat avec son cadrage actuel | **124/196** admissibles après intégration commune |
| Admissions UI activées | **0** |

Le texte et la preuve sont jugés séparément. Les 39 sélections ont un vrai témoin de sélection, mais leur crop ne montre pas tous les autres pions qu’une phrase déclare immobiles. Huit autres cadrages omettent un site utile. Ces limites restent visibles dans le ledger, sans compter plusieurs fois une même action.

## Lecture chronologique

L1 A1 teste le marquage de sélection, puis A2–5 mesure les déplacements. La séparation entre clic immédiat et mouvement futur est correcte. A6–8 et A11–14 utilisent une affectation de destinations ; le composé conserve leur distinction mais perd la contrainte utile de **destination atteignable** pour chaque autre pion. Ce défaut revient dans les affectations non ordonnées du niveau 2.

Le premier changement de couleur du pion déplacé apparaît à **A14**, puis le premier cas intermédiaire à **A27**. Le candidat le nomme par sa couleur de départ et décrit les voisins, mais ne donne pas sa couleur d’arrivée. **A59** rend la rupture évidente : le pion brun va de row 7, column 6 à row 6, column 6, devient rouge, et son voisin rouge devient orange. En A60 le choix manipule alors un pion rouge sans que le résultat précédent ait expliqué cette nouvelle identité. Il y a **28** retours de cette forme : A14, 27, 32, 42, 46, 50, 55, 59, 60, 61, 65, 78, 83, 89, 99, 100, 107, 114, 125, 150, 152, 158, 160, 168, 180, 182, 184, 196.

L3 A33–66 suit un ordre qui garde accessibles les emplacements restants. Les comparaisons de couleurs et les références à un retour antérieur restent liées à des faits antérieurs au choix. Les changements simultanés du pion et des voisins doivent néanmoins être distingués.

L4 **A67–70** place un pion à row 4, column 8 pour préparer les voisins. Cette cellule est **absente des quatre positions de référence**. Le même cas existe en L5 **A90–92**, **A93–95**, puis L6 **A169–170** et **A183–184**. Les Why de sélection/approche et les résultats d’arrivée appellent parfois ces positions auxiliaires des `reference slots`. Le fait `support=true` et la liste exacte `targets` permettent de les distinguer sans inventer de rôle.

L5 **A116** déplace un pion hors d’une position déjà occupée pour dégager la route du dernier pion. Il change quatre voisins, tandis que la preuve 9b n’en montre qu’une partie. En L6 **A170**, A180, **A182** et **A184**, le même problème coupe respectivement une partie des quatre, trois ou cinq voisins modifiés. Les crops finaux **A32/A89/A125** omettent aussi une origine ou un voisin auxiliaire décrit.

L6 **A126–196** conserve une réponse de voisinage non confirmée. Le `mask=11` retenu correspond à la future position **row 5, column 10**, requise **violette**, avec voisins prévus au-dessus, en dessous et à droite, ce dernier étant l’auxiliaire central. Dire seulement « 1 neighboring arrangement remains unconfirmed » ne montre ni l’endroit ni la couleur en question. A196 fournit le témoin commun : les huit positions de référence ont leurs bonnes couleurs, et le pion supplémentaire central est aussi visible. Le candidat doit relier ce témoin à l’incertitude sans prétendre que cette réponse était connue au moment du choix.

## Comparaisons exactes et preuves

### L3 A59 — Changement réellement observé

**Hérité, même action** : The brown piece moved from row 7, column 6 to row 6, column 6. The piece at row 6, column 7 stayed there and changed from red to orange.

**Composé 9b, même action** : 27 pixels changed.

**Candidat typé séparé du rendu** : The brown piece moved from row 7, column 6 to row 6, column 6. The piece at row 6, column 7 stayed in the same cell while its color changed from red to orange. SIC must compare the returned colors with the reference to prepare the remaining placements.

**Verdict** : The actually displayed generic pixel/pattern or official-completion sentence does not supply the measured causal result and next step. The family candidate is not wired to the common renderer.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **127854067**, **321446 octets**, SHA256 `ddbc747e922c0150537b13883293017b860f9b891f63858adf340dd9ecb6c26a`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:59:frame:758c066cd4560fd8` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:60:frame:55ba0975c8b44abd`. Le candidat est immédiat.

### L4 A70 — Changement réellement observé

**Hérité, même action** : The brown piece moved from row 4, column 9 to row 4, column 8.

**Composé 9b, même action** : A pattern moved from pixel (35, 15) to pixel (31, 15).

**Candidat typé séparé du rendu** : The brown piece moved from row 4, column 9 to row 4, column 8. SIC can use the measured displacement to prepare the next placement. The moving piece occupies the reference slot at row 4, column 8.

**Verdict** : The actually displayed generic pixel/pattern or official-completion sentence does not supply the measured causal result and next step. The family candidate is not wired to the common renderer.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **131402713**, **304035 octets**, SHA256 `61abda3800f061d90db71fbc67269e1a3008dde580f361a00157dff88d53f078`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:70:frame:607782e583b684d9` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:71:frame:c6765100c1909b3e`. Le candidat est immédiat.

### L6 A152 — Changement réellement observé

**Hérité, même action** : The blue piece moved from row 6, column 10 to row 6, column 11. The piece at row 5, column 10 stayed there and changed from orange to blue. The piece at row 6, column 12 stayed there and changed from brown to green.

**Composé 9b, même action** : 36 pixels changed.

**Candidat typé séparé du rendu** : The blue piece moved from row 6, column 10 to row 6, column 11. The piece at row 5, column 10 stayed in the same cell while its color changed from orange to blue. The piece at row 6, column 12 stayed in the same cell while its color changed from brown to green. SIC must compare the returned colors with the reference to prepare the remaining placements. The moving piece occupies the reference slot at row 6, column 11.

**Verdict** : The actually displayed generic pixel/pattern or official-completion sentence does not supply the measured causal result and next step. The family candidate is not wired to the common renderer.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **158842987**, **365173 octets**, SHA256 `c4e9b93d8f83668a02a8e6fc6201ac777eaeb0c3be0b1696b34a9f0475e78c61`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:152:frame:f5bad416148a2404` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:153:frame:7ce16d70921014b3`. Le candidat est immédiat.

### L6 A170 — Changement réellement observé

**Hérité, même action** : The orange piece moved from row 5, column 10 to row 5, column 11. The piece at row 4, column 10 stayed there and changed from orange to red. The piece at row 4, column 11 stayed there and changed from orange to purple. 2 other stationary neighbors also changed color.

**Composé 9b, même action** : A pattern moved from pixel (39, 19) to pixel (43, 19).

**Candidat typé séparé du rendu** : The orange piece moved from row 5, column 10 to row 5, column 11. The piece at row 4, column 10 stayed in the same cell while its color changed from orange to red. The piece at row 4, column 11 stayed in the same cell while its color changed from orange to purple. The piece at row 6, column 10 stayed in the same cell while its color changed from orange to red. The piece at row 6, column 11 stayed in the same cell while its color changed from orange to purple. SIC must compare the returned colors with the reference to prepare the remaining placements. The moving piece occupies the reference slot at row 5, column 11.

**Verdict** : The actually displayed generic pixel/pattern or official-completion sentence does not supply the measured causal result and next step. The family candidate is not wired to the common renderer.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **165491881**, **356304 octets**, SHA256 `45e350184bf2f5fc8739abecf6a0210036d6a8dd1561e6522de021a6634bc91a`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:170:frame:b0c1c524f0c65b81` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:171:frame:3ef56143b8fa576a`. Le candidat est immédiat.

### L6 A184 — Pourquoi ce geste maintenant

**Hérité, même action** : Placing a piece at row 5, column 11 changes the neighbors of the reference pieces so their colors can match.

**Composé 9b, même action** : The return of action 183 supported the prediction. Right should move the piece at row 5, column 10 to row 5, column 11. The placement at row 5, column 11 may prepare the matching colors with the arrangement of the neighbors. The selected order preserves the access to 1 remaining slot. Each entry of the reference slot at row 5, column 11 crosses the other slots of the reference. The earlier return changed the color of the piece at row 4, column 11, the piece at row 4, column 12, the piece at row 5, column 10, the piece at row 6, column 11, and the piece at row 6, column 12. 1 neighboring arrangement remains unconfirmed.

**Verdict** : The selected support cell is outside the reference, but this reason calls it a reference slot. The reason says a neighboring arrangement remains unconfirmed without naming the reference cell, required color or planned neighbors. At this point that uncertainty is decisive to the color plan.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **170766787**, **353460 octets**, SHA256 `e14252f3465d8ec6a09c1372df607dbc8b60e02d0ad1ef61c46fd2417db2efc3`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:184:frame:d16e6f1dd3eb9ab0` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:185:frame:3053f80f6e4acc26`. Le candidat est immédiat.

### L6 A196 — Changement réellement observé

**Hérité, même action** : The winning animation shows all 8 reference positions occupied by pieces of the matching colors. The game recorded another completed level.

**Composé 9b, même action** : SIC completed level 6.

**Candidat typé séparé du rendu** : Compare frame 1 with the earlier board. The brown piece moved from row 5, column 9 to row 5, column 10. The piece at row 4, column 10 stayed in the same cell while its color changed from red to orange. The piece at row 5, column 11 stayed in the same cell while its color changed from purple to cyan. The piece at row 6, column 10 stayed in the same cell while its color changed from red to orange. The moving piece occupies the reference slot at row 5, column 10. All 8 reference positions have the matching pieces in the same frame. SIC completed level 6.

**Verdict** : The actually displayed generic pixel/pattern or official-completion sentence does not supply the measured causal result and next step. The family candidate is not wired to the common renderer.

**Preuve** : `lot5-artifacts/series-7.jsonl.audit.jsonl`, offset **175431126**, **452932 octets**, SHA256 `cd82f237fafc99a2762e056e8cc4c9f82d95f469b61afd653240d06ff7ca6fb6`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:196:frame:5a9ab2143ef4c123` ; après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:197:frame:4a1a42b86cfef4d4`. Le candidat est immédiat.

## Corrections propres préparées

Le candidat mesure désormais la couleur du pion déplacé dans sa cellule d’arrivée, même lorsqu’aucun voisin immobile ne change. Cette variation commande une comparaison aux couleurs de référence ; un simple déplacement reconnu ne suffit pas. Check dirige aussi l’attention vers la couleur du pion à l’arrivée.

Les positions auxiliaires sont appelées `planned positions` tant que leur cellule n’appartient pas aux cibles. La raison conserve leur contribution possible à l’arrangement des voisins. L’affectation non ordonnée rappelle l’atteignabilité. Le champ `unconfirmedColors` provient des mêmes cibles, cases auxiliaires et masques que le calcul de support : il localise la couleur non confirmée et ses voisins prévus, avec une formulation incertaine. Un garde-fou évite de demander la couleur d’un pion dans la cellule que le mouvement actuel est en train de vider ; notamment **A184**, le Check doit viser la destination **row 5, column 11**, pas inventer un pion encore présent à row 5, column 10.

Les cadrages familiaux incluent le départ, l’arrivée et **tous** les voisins dont une couleur est décrite. Une sélection montre toutes les positions dont l’immobilité est affirmée. Une fin garde le même témoin natif mais agrandit son rectangle pour inclure les origines et auxiliaires utiles. Ni les commandes, ni le calcul d’affectation, ni le critère natif de réussite ne changent.

Les 18 premiers tests familiaux VC33+VOIS passaient avant déconnexion ; le typage global a passé en CI sur `72ce3f1fafd481640a036b3a843b289280abccb0`. Les deux derniers garde-fous et leur nouveau total de 20 tests attendent la CI du gel suivant. Aucune de ces corrections n’est créditée à la note 9b.

## Note et preuve source liées

**3,3/5** sur **196 actions / 588 champs affichés** : clarté **3**, fidélité **3**, enchaînement **2,5**, utilité des preuves **3**, présence décisive **5** (**57/57**, 51 variantes). Le déplacement et le plan de placement deviennent localisés, mais les résultats affichés génériques, les couleurs omises et les cellules auxiliaires mal nommées interrompent la compréhension.

La note hypothétique avec les candidats 9b est **3,8/5** (**3,5 / 3,5 / 3,5 / 3,5 / 5**), séparée du viewer. Les 28 omissions de couleur et les cadrages incomplets y restent des défauts. La note historique F **2,0** conserve sa portée de trois exemples.

Avant la déconnexion, les **196** lignes d’audit ont été rehachées, les **130** publications différées résolues et les intentions comparées au choix préalable. Tous les pions ont été relus directement dans les cellules du raster, avec le pas et le décalage retenus ; les couleurs, cibles, positions, pixels de sélection et la référence inchangée concordent. Les **196** crops viennent des vrais rasters. Inspection visuelle approfondie : **A59/A70/A152/A170/A182/A196**. La reconstitution du ledger hors ligne reprend les couples exacts du report CI, pas des textes reconstitués de mémoire.

Artefact **16369442671**, **28 646 916 octets**, SHA256 **37731270549f177cdfea98b1f4f96978a0de98f342e8af5e50de3289e88593e6** ; empreinte source **9f7a75d62bd22ab6ab19dac3cc1329a4b105fec4d403b9e34c8318008b5709f1** ; trace publique **8324e6a9e34907ce62fe0b49a7ec8453fddd36705ad9309f756dedd3f3aff4bd**. Le ledger `vois-9b66471f-field-review.json` contient les couples, verdicts séparés, localisateurs et faits mesurés de chaque action.

## Prochaine action et ouverture Playground

Rejouer la source corrigée depuis L1, comparer le parcours F et toutes les preuves, puis relire les champs modifiés. Ouvrir **L1 A1–14**, **L2 A27–32**, **L3 A59–61**, **L4 A67–70**, **L5 A90–95 puis A115–125**, **L6 A151–160 puis A169–196**. Les images prioritaires sont A27, A59, A70, A116, A125, A152, A170, A182, A184 et A196. Les fins A125/A196 utilisent **publicAfter.frames[0]**, la frame 1 du témoin, et non le plateau suivant. Garder les candidats immédiats/différés séparés du résultat affiché jusqu’au raccordement et à la qualification communs.
