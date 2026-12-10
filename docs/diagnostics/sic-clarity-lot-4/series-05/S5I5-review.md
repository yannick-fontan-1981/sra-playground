# S5I5 — série 5, revue élargie de F

Source native `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run 48395000648. **61 actions, 183 champs** relus séparément, dans l’ordre des séquences retenues. Aucun rejeu ni producteur modifié.

La note **1,9/5** est réévaluée pour cette sélection. L’ancienne note F 1,9/5 portait seulement sur A181/A252 ; elle reste historique. Les cinq producteurs vérifiés ont le même blob entre F et 822f7bb7. Le reçu natif et la note restent liés à F.

## Portée

Séquences globales : 1, 2, 3, 7, 8, 9, 12, 13, 14, 15, 16, 17, 25, 26, 27, 51, 52, 53, 67, 68, 69, 106, 107, 108, 109, 118, 119, 123, 124, 125, 126, 127, 144, 145, 146, 147, 148, 149, 171, 172, 173, 174, 175, 180, 181, 182, 183, 215, 216, 217, 218, 219, 220, 221, 222, 247, 248, 249, 250, 251, 252.

Les huit niveaux sont représentés, aucun n’est relu entièrement. Les 191 autres actions ne sont pas déclarées relues. Aucune image native n’a été inspectée ; les positions et formes sont celles des faits capturés. Le constat de plateau stable A14 repose sur l’identité des empreintes natives avant/après.

## Résultat

**Why : 61 orange ; Check : 61 absents/orange ; Observed : 1 passe (A14), 60 orange.** Les 252 Check composés manquants sont un comptage mécanique F, distinct de la relecture de 61 actions. Aucun registre commun modifié.

## Enchaînements à préserver

- A1→3, A7→9 et A12→13 : bouton de même couleur, incrément mesuré de 3 pixels, puis dernier incrément plafonné à 1. Les deux contrôles se distinguent par position ; les jauges non visées restent fixes. La coordonnée du bouton et le repère visible ne doivent pas disparaître.
- A14→17 : premier bouton sans effet, second bouton qui allonge et entraîne le marqueur avec trois autres barres, puis compagnon qui restaure les positions. Le résultat acquis de réversibilité est la raison de sa disponibilité dans le plan futur.
- A52→53 et A67→69 : déplacer un groupe pour laisser passer la barre marquée. Les options immédiates ne suffisent pas à justifier le choix : SIC conserve une route complète. Le texte doit nommer les deux groupes, le passage et la priorité parmi les autres boutons applicables.
- A123→127 puis A144→146 : quitter temporairement la cible du marqueur en row26,column38 pour laisser l’autre assemblage passer, puis restaurer cet alignement. A125 raconte le but de l’autre marqueur(row38,column23) alors que l’action raccourcit la barre du premier ; ce changement de sujet doit être explicite.
- A147→149 et A172→175 : distinguer l’hypothèse de rotation, les deux positions alternatives et la rotation ensuite mesurée. Tourner maintenant réoriente les futures extensions ; le marqueur peut s’éloigner du but immédiatement.
- A180→183 : le mouvement est de trois pixels à gauche, mais le texte donne des vecteurs signés et un suffixe contrefactuel. Le risque prévu si l’appui est omis doit être distingué du déplacement visible maintenant.
- A247→252 : deux raccourcissements libèrent d’abord la voie sans déplacer le marqueur, puis le contrôle commun allonge deux barres ensemble jusqu’au repère. Le composé ne doit pas réduire «lengthens» à «affects».

## Exemples exacts et preuves

### L1 A1 — Why

Hérité : «Two green marks share the color of the unfinished gauge. Both are untested, so SIC starts with the rightmost mark. The selected mark is at row 22, column 46.»

Composé : «2 marks share the color of the green unfinished gauge. The comparison has 2 untested controls. The rightmost mark ranks first with the positional order.»

Verdict : **retain_legacy_orange**. Le lien par couleur et l’ordre de départ restent, mais la coordonnée du contrôle disparaît alors que button est capturé. «with the positional order» ajoute du jargon sans aider à retrouver le bon bouton.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:0de899ef426dee32` ; offset `0`, bytes `61686`, SHA-256 `024f853da670228300ac59a40f264830bd26f73aaa084c8aa249bcd965d97aaa`.

### L1 A7 — Check

Hérité : «The gauge should grow from 23 to 24 pixels. The other gauges should stay fixed.»

Composé : «[absent]»

Verdict : **retain_legacy_orange**. Check composé absent. Préserver le contrôle immédiat hérité : The gauge should grow from 23 to 24 pixels. The other gauges should stay fixed.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:7:frame:7d8423042b176bd6` ; offset `528590`, bytes `98111`, SHA-256 `a1cbbb8c3b203937327248a163f4c0ff614326a394e723a3e6b78d4bae9fc80a`.

### L2 A14 — Observed

Hérité : «The bars remain in the same arrangement. The markers stay in place.»

Composé : «The board did not change after Click at pixel (7, 58).»

Verdict : **pass**. Le plateau stable est inchangé : les empreintes de frame avant/après sont identiques (a0767c292017a306). La phrase est simple et localise le clic7,58 ; elle conserve le constat de barres et marqueurs immobiles sans déclarer un mécanisme acquis. Ce champ ne valide pas Why ou Check.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:14:frame:a0767c292017a306` ; offset `1297558`, bytes `117779`, SHA-256 `655027bb6762b4380c99c481bd978b4c95141ac6e730e17e680352b2d0b79c04`.

### L2 A16 — Observed

Hérité : «The companion button restored the original positions of the bars and the marker. This confirms that the measured motion can be reversed.»

Composé : «44 pixels changed. The return supported the prediction after Click.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The companion button restored the original positions of the bars and the marker. This confirms that the measured motion can be reversed.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:16:frame:eb1566329197039d` ; offset `1532269`, bytes `130622`, SHA-256 `b46c437d580df7d7d54e00ca428e0fe41e2c657ebd7ad3cef5808fea8a78b22d`.

### L5 A124 — Why

Hérité : «The other assembly needs room. Move this marker off its target temporarily so the other bars can pass. This is the next press of the complete route SIC found earlier. 23 presses remain on the route to alignment. 5 of the 7 other buttons give a clear immediate move. 2 would cause overlaps.»

Composé : «The other assembly requires the clearance so the modeled move releases the earlier alignment to allow the passage of the bars and the retained route requires 23 remaining presses.»

Verdict : **retain_legacy_orange**. Le lien temporaire est réduit à «releases the earlier alignment». Le lecteur ne retrouve ni le marqueur qui quitte sa cible ni la place donnée à l’autre assemblage, pourtant présents dans before/expected/target.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:124:frame:9945bfe4ece78277` ; offset `34053222`, bytes `320102`, SHA-256 `3331d068f84cf297e6a2b5a242fb645d3b06814060d8f9b699c5746354dee7bf`.

### L5 A125 — Why

Hérité : «This press is on a collision-free route to the target at row 26, column 38. This is the next press of the complete route SIC found earlier. 22 presses remain on the route to alignment. 5 of the 7 other buttons give a clear immediate move. 2 would cause overlaps.»

Composé : «The alignment at row 38, column 23 requires 9 horizontal pixels and 18 vertical pixels and the model predicts the obstruction of the overlap without the current press over 1 press and the retained route requires 22 remaining presses.»

Verdict : **retain_legacy_orange**. Les vecteurs et le contrefactuel proviennent de markerDependency, mais la longue coordination perd l’opération concrète et l’objet déplacé. Les signes négatifs, «retained suffix» et «obstruction of the obstacle/overlap/field» demandent une interprétation. Un marqueur objectif différent du marqueur déplacé doit être nommé séparément.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:125:frame:1bd523dfb67d6529` ; offset `34373324`, bytes `321590`, SHA-256 `e1fdce31c3cbf599711dbb590d678fe7051403f81922643105926e696cc0ff52`.

### L5 A146 — Why

Hérité : «The other assembly has cleared the path. Return this marker to the target it reached earlier. This is the next press of the complete route SIC found earlier. 1 press remains on the route to alignment. 6 of the 7 other buttons give a clear immediate move. 1 would cause an overlap.»

Composé : «The other assembly cleared the route so the modeled move restores the earlier alignment and the retained route requires 1 remaining press.»

Verdict : **retain_legacy_orange**. La restauration est reliée au dégagement, mais le marqueur et la cible atteinte auparavant ne sont pas identifiés ; aucun lien lisible ne ramène au départ temporaire A124.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:146:frame:0e202f6bbea1818b` ; offset `41132583`, bytes `344706`, SHA-256 `0bd4ab478212a1ade7f0c5ead52fe005b0e8004f2b7da31014d0cf5801be92c6`.

### L7 A173 — Check

Hérité : «Compare the bars around the pivot at row 14, column 50. The moving marker would finish at row 8, column 50 in one direction or at row 20, column 50 in the reverse direction.»

Composé : «[absent]»

Verdict : **retain_legacy_orange**. Check composé absent. Préserver le contrôle immédiat hérité : Compare the bars around the pivot at row 14, column 50. The moving marker would finish at row 8, column 50 in one direction or at row 20, column 50 in the reverse direction.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:7:revision:173:frame:8b26be7b6ff2cef8` ; offset `52631496`, bytes `293432`, SHA-256 `9deef03e34fc39e570b9831284a8c0a6ef73fc01e61d3ad72d88cc94d0bc2b9c`.

### L7 A181 — Why

Hérité : «This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 36 presses remain on the route to alignment.»

Composé : «The return of action 180 supported the prediction. The alignment at row 17, column 26 requires -15 horizontal pixels and -15 vertical pixels and the measured effect of the press can supply -3 horizontal pixels and 0 vertical pixels and the model predicts the obstruction of the obstacle without the current press over 13 presses and the retained route requires 36 remaining presses.»

Verdict : **retain_legacy_orange**. Les vecteurs et le contrefactuel proviennent de markerDependency, mais la longue coordination perd l’opération concrète et l’objet déplacé. Les signes négatifs, «retained suffix» et «obstruction of the obstacle/overlap/field» demandent une interprétation. Un marqueur objectif différent du marqueur déplacé doit être nommé séparément.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:7:revision:181:frame:47ffd1d35645041d` ; offset `56392746`, bytes `488863`, SHA-256 `9a6c012ceed5ee19eb24136cb27b07f6ce532115ba2984acc1707c3d44f8f757`.

### L8 A252 — Observed

Hérité : «The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.»

Composé : «SIC completed level 8.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:8:revision:252:frame:b87dc79f38fece6e` ; offset `91249045`, bytes `300784`, SHA-256 `caecc4f0880a4ef6c88c3023500f977a0e9ee924d08593058bc993f5e60a3b25`.

## Producteurs communs et tests proposés

`marked-gauge.ts` possède déjà le plafonnement du prochain incrément, les boîtes des boutons et le repère. `coupled-gauge-route.ts` possède les poses before/expected, les mouvements entraînés, les alternatives et les dépendances de route. La correction doit partir de ces données, sans inventer une raison géométrique après le retour.

Attention au texte hérité : un changement du rapport largeur/hauteur est parfois formulé comme une rotation (par exemple A16/A68), alors que le fait est une variation de longueur. Sans images natives, ne pas admettre cette description de rotation par imitation du texte ancien. Garder l’orange ne signifie pas valider automatiquement chaque mot hérité.

### S5I5-C1

Actions : A1, A2, A3, A7, A8, A9, A12, A13.

Situer le bouton de même couleur et le repère objectif. Distinguer l’incrément mesuré+3 de l’incrément immédiat plafonné+1 enA7/A13. Check doit conserver les autres jauges fixes et Observed les longueurs mesurées, sans déduire une rotation d’un changement d’aspect.

Faits : `choice.facts.button`, `choice.facts.goal`, `choice.facts.axis`, `choice.facts.beforeLength`, `choice.facts.targetLength`, `choice.facts.old.delta`, `marked-gauge.ts:Math.min(cap(gauge),beforeLength+old.delta)`.

### S5I5-C2

Actions : A14, A15, A16, A17, A25, A26, A27.

Enchaîner premier bouton sans effet→autre bouton→extension et entraînement de3barres→bouton compagnon qui restaure le marqueur. Why, Check et Observed doivent chacun porter la part de preuve nécessaire à l’emploi futur de la réversibilité.

Faits : `choice.facts.ineffective`, `choice.facts.pending.shift`, `choice.facts.pending.carried`, `choice.facts.measured`, `choice.facts.before`, `choice.facts.expected`.

### S5I5-C3

Actions : A52, A53, A67, A68, A69, A106, A107, A108, A109, A118, A119.

Comparer route complète et alternatives immédiates sans déclarer qu’une action est la seule applicable. Nommer la barre déplacée, celle dont la voie est libérée et la raison de l’ordre. Tester maintien des marqueurs pendant le dégagement.

Faits : `choice.facts.move`, `choice.facts.alternatives`, `choice.facts.retained`, `choice.facts.route`, `choice.facts.targets`, `coupled-gauge-route.ts:clearancePressAlternatives`.

### S5I5-C4

Actions : A123, A124, A125, A126, A127, A144, A145, A146.

Relier l’abandon temporaire de la cible(row26,column38) enA124 à l’autre assemblage et à sa restaurationA146. EnA125, move.body=5 libère la route vers markerDependency.target=[22,37] de body3 ; ne pas présenter ce dernier comme le marqueur immédiatement déplacé.

Faits : `choice.facts.reopensTarget`, `choice.facts.restoresTarget`, `choice.facts.before.markers`, `choice.facts.expected.markers`, `choice.facts.target`, `choice.facts.markerDependency`.

### S5I5-C5

Actions : A147, A148, A149, A172, A173, A174, A175, A218, A219.

Distinguer le premier essai de quart de tour, ses deux positions attendues et le réemploi après mesure. A172 utilise une projection conditionnelle avant le test A173 ; ne pas la dire mesurée. Situer le pivot et dire quelle extension future la rotation permet.

Faits : `choice.facts.directionKnown`, `choice.facts.hypothesis`, `choice.facts.opposite`, `choice.facts.before.parts`, `choice.facts.expected`, `choice.facts.markerDependency.conditional`.

### S5I5-C6

Actions : A180, A181, A182, A183, A215, A216, A222, A247, A248.

Transformer les vecteurs signés en directions lisibles sans perdre leur valeur. Distinguer le gain immédiat et le problème prévu si l’appui est omis plus tard. A181:3pixels à gauche, obstruction après13appuis si omission ; A222/A247:marqueur immobile mais barre raccourcie pour éviter un chevauchement futur.

Faits : `choice.facts.markerDependency.requiredShift`, `choice.facts.markerDependency.suppliedShift`, `choice.facts.markerDependency.omission`, `choice.facts.markerDependency.blockedAfter`, `choice.facts.move.operation`.

### S5I5-C7

Actions : A14, A17, A217, A220, A221, A249, A250, A251, A252.

Un contrôle commun doit nommer les2barres et l’allongement concret, puis la destination du marqueur. A14 a la même empreinte de frame avant/après et peut dire plateau inchangé ; A17 change1pixel sans mouvement des barres, ne pas confondre bruit visuel et mouvement acquis. A252 doit séparer alignement physique et progrès officiel.

Faits : `choice.facts.receivers`, `choice.facts.move.operation`, `choice.facts.before`, `choice.facts.expected`, `summary.reasoning.evidenceRef`, `locations.beforeSha256`.

| Fichier | Blob identique F / 822f7bb7 |
| --- | --- |
| `src/sic/choice-small-rationales.ts` | `b350017fb1c7aeef050a76e93790c8cd6cc05700` |
| `src/sic/choice-route-rationales.ts` | `1995a597b3241b1470cbfcf91a5e9739b2ca9c63` |
| `src/sic/resolution-reasoning.ts` | `8858a786cf9d0960f1b43cada88656d4baf62c4c` |
| `src/sic/marked-gauge.ts` | `f3297576f3ccc4f3f8401d90fdf50d74abc78071` |
| `src/sic/coupled-gauge-route.ts` | `6dd209937c29fe644d027fe12759cbbef79dc771` |

## Note limitée à la sélection

| Axe | /5 | Motif |
| --- | ---: | --- |
| clarity | 2 | Les couleurs et quantités initiales aident, mais boutons, pivots, barres et cibles perdent leur localisation ; la chaîne de contrefactuels est difficile à lire. |
| fidelity | 3 | Ordres, longueurs, couplages, condition directionnelle et contrefactuels sont capturés. Le texte simplifie trop les objets et les effets ; ne pas confondre changement du rapport largeur/hauteur et rotation réelle. |
| continuity | 2 | A124→146 exige encore de deviner quel alignement est abandonné puis restauré. L’acquisition de réversibilité et des rotations n’est plus racontée par Observed. |
| evidence | 2.5 | Les tableaux before/expected, pending, projectionModel, markerDependency et références exactes donnent les preuves ; le rendu n’aide pas à s’en servir. |
| decisiveCoverage | 0 | Aucun Check composé dans les252actions de F ;0/31moments complets mécaniquement. Aucun élargissement de la portée éditoriale. |

**1,9/5** = (2 + 3 + 2 + 2,5 + 0)/5. La couverture mécanique F est de 0/31 ; elle ne constitue pas une revue des 31 moments ni des 252 actions.

## Prochaine action exacte

Corriger en intégration commune gaugeChoice/gaugeChoiceRationale et le rendu des retours à partir de ces faits, sans modifier l’arbitrage. Rejouer S5I5 depuis L1 après modification, puis ouvrir en priorité L2 A14–17, L5 A123–127 et A144–146, L6 A147–149, L7 A172–175/A180–183 et L8 A247–252.

Playground : **S5I5 L1 A1–3/A7–9/A12–13 ; L2 A14–17/A25–27 ; L3 A52–53/A67–69 ; L5 A123–127/A144–146 ; L6 A147–149 ; L7 A172–175/A180–183 ; L8 A217–222/A247–252**. Le JSON garde les 183 comparaisons, preuves et faits.

## Addendum d’appartenance — correction de classement

Les fonctions `gaugeChoice`, `gaugeChoiceRationale` ne sont observées dans F que pour S5I5. Les appels source appartiennent à sa famille. Leur présence dans un fichier qui contient aussi d’autres producteurs ne suffit pas à les classer communs. Les corrections propres restent **à faire**, et ne sont pas reportées à l’intégration commune. Seuls les comportements réellement transverses restent en remise. La nouvelle série de corrections commence après ce checkpoint de lecture.

Prochaine série de correction propre : isoler gaugeChoice, gaugeChoiceRationale si nécessaire, corriger les cas propres depuis les faits retenus, puis rejouer S5I5 depuis L1. Garder uniquement prepared.*, grammaire/rendu transverses et leurs contrats pour la remise commune.
