# BP35 — delta natif 874 → 127, revue consolidée des 397 actions

## Résultat vérifié

**9 niveaux / 397 actions depuis L1**, source `127b6c07d7823b3e7a0ab589dd573d70110dbf76`. Le rejeu conserve la trace F et tous les préfixes de niveau. Zéro raison manquante, choix invalide, preuve non acquise, future ou étrangère. Run [48475960666](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475960666), artefact `16368601549`.

Trace : `2bb8a8821410f494a366540b02717f15aa4324f6038e8440742ed5a748419735`. Actions par niveau : 16, 47, 34, 19, 32, 42, 46, 51, 110. Le passage L4 → L5 est désormais franchi : l'arrêt de sérialisation documenté dans [bp35-serialization-fix.md](bp35-serialization-fix.md) est résolu en natif. La source ef17 s'était arrêtée avant tout jeu sur un typage ; dcb avait parcouru 116 actions avant l'erreur de rétention. Aucun de ces reçus partiels n'est crédité comme une campagne complète.

## Périmètre exact de la lecture

La revue complète précédente, source `874aeb063c4f63bbbe7b9abf35fe207809b4cccb`, reste disponible dans [bp35-review.md](bp35-review.md) et [bp35-actions-review.json.gz](bp35-actions-review.json.gz). Le présent delta la prolonge : **227 Why et 100 Check modifiés**, relus à partir de 71 groupes de texte sans perte et de leurs valeurs parcourues dans l'ordre des actions. Les **864 autres champs** sont reportés uniquement après vérification d'identité ; les alternatives Observed sont conservées séparément, jamais concaténées comme un affichage unique.

Les 397 commandes, les 397 paires de cadres complets et tous les textes hérités sont identiques. Une seconde lecture directe des deux fichiers natifs confirme que les faits utilisés pour le choix sont également identiques, après exclusion exacte des trois métadonnées ajoutées : `inversionEvidence`, `spreadingEvidence`, `sites.supportPresentBefore`. Chaque témoin ajouté renvoie à un retour effectivement acquis avant le geste qui le cite.

Les 12 paires d'images inspectées sur 874 (A5, A65, A100, A156, A184, A197, A237, A242, A288, A361, A395, A397) sont réutilisées parce que leurs cadres complets sont identiques. Le présent delta ne prétend pas avoir regardé de nouveau toutes les animations.

## Verdicts indépendants

| Champ | Blanc proposé sur 874 | Blanc proposé sur 127 | Orange conservé sur 127 |
|---|---:|---:|---:|
| Why | 91/397 | **162/397** | 235/397 |
| Check | 243/397 | **262/397** | 135/397 |
| Observed | 0/397 | **0/397** | 397/397 |

Aucune action n'a encore les trois champs proposés blancs. Ces décisions restent des propositions pour le rapprochement commun : le registre d'admission n'est pas modifié, et l'audit natif compte encore 397 décisions non admises. Une correction locale utile ne blanchit pas un champ qui garde une autre lacune.

## Corrections confirmées dans les phrases et leurs preuves

Les deux premiers contrôles non mesurés conservent `may`. Les sept départages à coût égal ou différent nomment les deux options. Les 24 approches d'un bloc visent explicitement son retrait. Onze tuiles latérales bloquent la route préparée, sans prétendre bloquer directement la chute verticale actuelle. Deux entrées dans une colonne et neuf directions de déplacement sont rétablies dans Check.

Les 28 raisons d'approche attachent maintenant le nombre de commandes et le gain en lignes au résultat futur du parcours. Le but derrière le contrôle A156, le terrain déjà mémorisé A184 et l'incertitude du premier contrôle d'inversion A100 sont conservés. Les quatre inversions avec `landing=at` demandent le maintien de la pièce, tout en laissant ouverte la question du repère après défilement.

Les 74 supports absents avant le clic doivent apparaître ; les supports déjà présents restent visibles. Le singulier est corrigé dans Why et Check des 54 gestes concernés. A395 ne crée aucun support et parle désormais du passage ouvert.

### Antériorité de la propagation réellement vérifiée

Les **109** Why de propagation nomment le retour qui a appris cette mécanique. Le témoin est le retour de **A237**, observation `epoch:8:revision:238:frame:f848be56e4718832`. Son contrôle natif est négatif pour l'hypothèse d'inversion : `support_propagation_observed_instead_of_inversion`. Ce résultat montre un centre dégagé et du matériau apparu dans les voisins, sans changement du sens de gravité. Il ne faut donc pas le présenter comme la confirmation d'une inversion.

Le témoin traverse L8 → L9 et apparaît encore dans A288–A395. Sur les 109 cadres avant concernés, la cellule cliquée porte l'encre 15, comme la cellule testée à A237 : le qualificatif « matching » possède ici une base visuelle vérifiée. Les témoins d'inversion ne font pas cette comparaison de couleur ; à A237, l'encre du nouveau contrôle est 15 alors que les anciens témoins étaient d'encre 8. Cette transposition reste une hypothèse fragile et Why A237 reste orange.

### Exemples avant/après, sur la même action

### A5 — L1, étape 5, Why

**Hérité :** The tile at board position (45, 33) is the visible obstacle in the column the route needs. Removing it may let the piece travel farther along that column.

**Composé 874 :** The tile at pixel (46, 34) blocks the required column. The removal may open the passage at pixel (46, 34). The projected column at pixel (46, 34) has 4 clear cells. 1 command is less than 2 commands.

**Composé 127 :** The tile at pixel (46, 34) blocks the required column. The removal may open the passage at pixel (46, 34). The projected column at pixel (46, 34) has 4 clear cells. The selected option at pixel (46, 34) ranks first before the other option at pixel (40, 34) because 1 command is less than 2 commands.

Les options sélectionnée pixel (46, 34) et concurrente pixel (40, 34) ont le même score mais demandent respectivement 1 et 2 commandes. Les deux valeurs retrouvent leur option. Why passe en proposition blanche.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:f263b3bc61b76674` ; SHA-256 des faits : `4aa578b641b8e52ddf2ae8c41c839079d4f18a78526739d82b19e09ac62ce615`.

### A65 — L3, étape 2, Why

**Hérité :** The tile at row 7, column 6 blocks the rise along the projected route. Opening it gives the piece room to move upward.

**Composé 874 :** The tile at row 7, column 6 blocks the upward movement. Open the tile at row 7, column 6 to prepare the upward route. The projected support at row 6, column 5 may stop the piece at row 7, column 5. The projected route reaches the higher opening at row 1, column 6 over 5 commands. The position of the exit is unknown.

**Composé 127 :** The tile at row 7, column 6 blocks the upward route. Open the tile at row 7, column 6 to prepare the upward route. The projected support at row 6, column 5 may stop the piece at row 7, column 5. The projected route reaches the higher opening at row 1, column 6 over 5 commands. The position of the exit is unknown.

Le contrôle est latéral à la pièce. `routeBasis.kind=higher_outlet`, `exit=null` : ouvrir ce contrôle sert le trajet vers une ouverture plus haute ; il ne s’agit pas d’une distance à une sortie invisible. Why et Check passent en proposition blanche.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:65:frame:93b7483c70d0e5c1` ; SHA-256 des faits : `ce36ab64f60fd0af6d992edbb01d20c392f4604dd473cf250da20967ed59fd50`.

### A156 — L6, étape 8, Why

**Hérité :** Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move up. The visible exit lies behind this single blocking tile.

**Composé 874 :** The selected route requires the upward movement. The tile at row 5, column 5 can reverse the direction of the movement.

**Composé 127 :** The selected route requires the upward movement. The earlier return showed that a tile reverses the direction of the movement. The tile at row 5, column 5 can reverse the direction of the movement. The tile at row 5, column 5 blocks the route to the visible exit at row 5, column 3.

`routeBasis.kind=openExitCorridor` conserve le seul bloc devant la sortie visible ligne 5, colonne 3. Le contrôle est ouvert pour le futur corridor, même si l’inversion engage d’abord un détour. Why passe en proposition blanche ; le Check ajoute explicitement cette ouverture.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:156:frame:b014d8e4d270ba48` ; SHA-256 des faits : `07d7c6c8dcf2049ce5fc66d3f295e522a897f5f057cbe50a59f915970554fe0d`.

### A184 — L6, étape 36, Why

**Hérité :** The visible and remembered path in column 9 has room to move down. Enter it to see what lies beyond the edge. The search projects a position 7 rows closer to the exit in 1 command.

**Composé 874 :** The column at row 5, column 9 has the clear passage. Enter the column at row 5, column 9 to reveal the unknown terrain. The projected route reaches the next stop over 1 command. The projected route reduces the distance of the remembered exit over 7 rows.

**Composé 127 :** The column at row 5, column 9 has the clear passage. Enter the column at row 5, column 9 to reveal the terrain beyond the current view. The projected route requires 1 command to approach the remembered exit by 7 rows.

La destination `landing=118` vient du terrain mémorisé. Hors de la vue ne signifie pas inconnu. L’approche projetée de 7 lignes en 1 commande est désormais attachée au parcours. Why et Check passent en proposition blanche.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:184:frame:54f9e2ac03d598d2` ; SHA-256 des faits : `d8c0523e61af715099420c08c6c6b921bbef8d48390576cc38851c4d0098b2d2`.

### A197 — L7, étape 7, Check

**Hérité :** Check whether the piece starts falling up. Check the piece at row 5, column 8 after any vertical movement.

**Composé 874 :** Check whether the piece moves toward the upper rows. Check whether the support at row 4, column 8 remains visible. Check whether the piece reaches row 5, column 8.

**Composé 127 :** Check whether the tile at row 5, column 1 opens. Check whether the support at row 4, column 8 remains visible. Check whether the piece remains at row 5, column 8.

Le modèle attend `landing=at=47`. L’exigence d’un déplacement immédiat est corrigée, mais la caméra déplace le repère de deux lignes : Check reste orange tant que le lecteur ne sait pas dans quelle vue vérifier « row 5, column 8 ».

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:7:revision:197:frame:b53ab4f0d3295961` ; SHA-256 des faits : `b44018c88d6bf3f1a3c92c5817f39d37573031cf7beb95851dcee5b783eb4251`.

### A242 — L8, étape 6, Check

**Hérité :** Check the cleared center and the new neighboring supports. Check the piece at row 6, column 6 after any vertical movement.

**Composé 874 :** Check whether the tile at row 6, column 6 opens. Check whether the supports at row 5, column 6, row 6, column 5, and row 6, column 7 appear. Check whether the support at row 5, column 6 remains visible. Check whether the piece reaches row 6, column 6.

**Composé 127 :** Check whether the tile at row 6, column 6 opens. Check whether the supports at row 5, column 6, row 6, column 5, and row 6, column 7 appear. Check whether the support at row 5, column 6 appears. Check whether the piece reaches row 6, column 6.

Le support d’arrêt était de l’air et figure dans les nouveaux supports. `appears` est fidèle ; le repère avant/après et le crop non aligné restent ouverts. Check reste orange.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:8:revision:242:frame:c46ea90e452c40d6` ; SHA-256 des faits : `e38b69b1cc9716e79c49f694f3e0d957b3e188010c5c2ce43dc5aa9b5048627c`.

### A288 — L9, étape 1, Why

**Hérité :** Earlier returns showed that this tile can spread into its neighbors. Clear row 3, column 7 while building adjacent stops for the route.

**Composé 874 :** The projected change may extend into the adjacent cells. Clear the tile at row 3, column 7 to prepare the projected supports at row 2, column 7, row 4, column 7, row 3, column 6, and row 3, column 8. The projected support at row 6, column 4 may stop the piece at row 7, column 4.

**Composé 127 :** The earlier return showed that the matching tile extends into the adjacent cells. The projected change may extend into the adjacent cells. Clear the tile at row 3, column 7 to prepare the projected supports at row 2, column 7, row 4, column 7, row 3, column 6, and row 3, column 8. The projected support at row 6, column 4 may stop the piece at row 7, column 4.

Le témoin de A237 est conservé malgré le changement de niveau. Le lien appris est rétabli ; le nœud qui a motivé le choix de ces quatre voisins n’est toujours pas retenu par le planificateur. Why reste orange, Check blanc proposé.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:288:frame:c32d5bb0aa2e9920` ; SHA-256 des faits : `539d371f9618d8ddae146cb31026a3c7775e3626ec673c8a8e68b5a744007015`.

### A395 — L9, étape 108, Why

**Hérité :** Earlier returns showed that this tile can spread into its neighbors. Clear row 5, column 2 while building adjacent stops for the route.

**Composé 874 :** The projected change may extend into the adjacent cells. Clear the tile at row 5, column 2 to prepare the projected supports. The projected support at row 6, column 1 may stop the piece at row 5, column 1.

**Composé 127 :** The earlier return showed that the matching tile extends into the adjacent cells. Clear the tile at row 5, column 2 to open the passage at row 5, column 2. The projected support at row 6, column 1 may stop the piece at row 5, column 1.

`newSupports=[]` : le clic ouvre seulement le passage ligne 5, colonne 2. La fausse promesse de nouveaux supports disparaît, mais le but du plan qui rend ce passage prioritaire reste absent. Why reste orange.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:395:frame:0185b9450401a216` ; SHA-256 des faits : `d6d61a36617cbc41fbf4e93c5a1d5c36783f101f96b274a516837f2a5ad58d8a`.

## Cas encore orange et tests à rapprocher

**But du plan absent — 203 actions.** Les chaînes de supports et de propagation conservent le premier geste et son arrêt, pas le nœud effectivement retenu ni son progrès, sa nouveauté ou son rôle dans la voie vers la sortie. Les inversions successives A211–212 et A350–357, puis la propagation prolongée quand la sortie réapparaît à A390, demandent encore au lecteur de deviner le lien. Il faut conserver le nœud sélectionné au moment où le planificateur le choisit, avec les faits géométriques consommés. Le test doit rendre distincts deux plans ayant le même premier geste mais des objectifs différents, sans changer le classement et sans reconstruire le but depuis le retour futur.

**Repère de Check — 135 actions.** Les coordonnées sont celles de la vue avant le geste ; elles ne localisent pas directement l'objet dans la vue rendue après déplacement de caméra. Le cas A197 reste important : la pièce est immobile dans le monde tandis que le cadre se recentre. Test commun proposé : projection avant, retour avec décalage connu, puis correspondance du même objet physique dans l'indication et la preuve. Les indications doivent nommer la vue de référence ou fournir l'alignement réellement observé.

**Crop A242.** Le crop au même pixel montre la même apparence malgré une vraie ouverture, car la scène a défilé d'une ligne. Le suivi du contrôle doit utiliser la correspondance observée (`index 55 − shift(−1) × width(10) = 65`) et préserver la géométrie complète. Tester également les changements de niveau et les animations de validation.

**44 répétitions de Check réellement composées.** A274–279, A299, A312, A319–324 et A363–392 répètent exactement la phrase d'apparition du support, quand ce support est à la fois l'unique voisin nouveau et le support d'arrêt immédiat. Exemple A274 : « Check whether the support at row 7, column 6 appears. » apparaît deux fois. Ce doublon est dans le Check réellement affiché, pas dans la liste d'alternatives Observed. Test proposé sur le producteur : un support nouveau unique égal au support d'arrêt produit une seule vérification ; des supports distincts conservent leurs deux vérifications. Aucun rendu commun n'est modifié dans ce lot. Ces 44 actions sont déjà parmi les 135 Checks orange pour leur repère.

**Huit témoins tout juste acquis.** A212 et A351–357 retiennent maintenant le bon témoin d'inversion dans les faits, mais le composeur supprime la phrase d'antériorité lorsque ce témoin est aussi la référence de l'observation courante, reçue après l'action précédente. Tester ce cas temporel explicitement : un retour de l'action précédente peut être la vue courante sans être une preuve future. Garder la distinction avec une affirmation qui utiliserait le résultat du geste encore à exécuter.

Les 18 arrêts intermédiaires non localisés, les 8 détours vers une ouverture haute malgré une sortie visible, les 6 arrêts « protected » sans le lien explicite au danger, le support hors vue A224 et le transfert entre mécanismes A237 restent orange pour les motifs détaillés action par action. Les alternatives Observed restent toutes orange : les pixels et verdicts génériques ne conservent pas encore l'effet physique utile des retours hérités.

## Note consolidée sur le périmètre relu

| Axe | 874 | 127 | Motif limité à cette revue |
|---|---:|---:|---|
| Clarté | 2,5 | **3,0** | Les options et effets sont mieux nommés ; restent les répétitions et les retours génériques. |
| Fidélité | 2,5 | **3,0** | Certitude, supports, inversion immobile et approche future corrigés ; transfert A237 et repères mobiles non résolus. |
| Continuité | 2,0 | **2,5** | Le témoin de propagation persiste jusqu’à L9 ; 203 décisions manquent encore leur but de plan. |
| Preuves | 2,5 | **3,0** | Références ajoutées retracées jusqu’à leur véritable retour, cadres identiques ; crop et coordonnées encore insuffisants. |
| Couverture décisive | 5,0 | **5,0** | 86/86 moments disposent des candidats et preuves, sans valoir admission sémantique. |

**3,3/5 provisoire** = (3,0 + 3,0 + 2,5 + 3,0 + 5,0) / 5. Ce score concerne uniquement BP35 A1–397 sur **127**, avec report contrôlé de la revue complète précédente. La note 2,9 sur 874 et la note historique F restent rattachées à leurs propres périmètres. Les 86 moments actuels comprennent 79 moments mécaniques et 7 ajouts distincts issus des 25 annotations éditoriales. Les 69 formes de Why natives ne sont pas les 71 groupes de comparaison du delta.

## Artefacts et reprise

Le fichier [bp35-delta-127-review.json.gz](bp35-delta-127-review.json.gz) conserve les **397 actions / 1 191 décisions de champ**, les trois textes complets, toutes les alternatives Observed et leurs verdicts, les 327 avant/après, les 71 groupes, les valeurs relues dans l'ordre, les faits compacts, les empreintes complètes et les sources des témoins. Le natif complet reste `BP35/native.jsonl.audit.jsonl.gz` dans l'artefact du run, SHA-256 `453747a6e70afbc29722f053427d697ea976f84e162656ad1fbf2937e10b07dd`.

À ouvrir dans Playground, BP35 SIC depuis L1 :

| Action globale | Niveau / étape | Commande exacte | Point à vérifier |
|---|---|---|---|
| A5 | L1 / 5 | Click x45 y33 | Les deux options du départage |
| A65 | L3 / 2 | Click x33 y39 | Ouverture haute, sortie encore inconnue |
| A100 | L4 / 3 | Click x33 y3 | Hypothèse de première inversion |
| A156 | L6 / 8 | Click x27 y29 | Contrôle unique devant la sortie |
| A184 | L6 / 36 | Right | Terrain mémorisé hors vue |
| A197 | L7 / 7 | Click x3 y29 | Pièce immobile, caméra déplacée |
| A237 | L8 / 1 | Click x15 y21 | Apprentissage par contradiction |
| A242 | L8 / 6 | Click x33 y33 | Support nouveau et crop décalé |
| A274 | L8 / 38 | Click x33 y35 | Check répété, à conserver orange |
| A288 | L9 / 1 | Click x39 y15 | Témoin de propagation hérité de L8 |
| A395 | L9 / 108 | Click x9 y29 | Passage ouvert sans nouveau support |
| A397 | L9 / 110 | Right | Arrivée finale et preuve physique |

Prochaine action exacte : sauvegarder ce delta et ses propositions sur `codex/sic-clarity-lot-2`, puis préparer le producteur propre RECR `ordered_replenishment` en conservant intacts ses producteurs d'exploration et de préparation partagés. Les cas BP35 encore orange sont réservés au rapprochement documenté ; aucun rejeu supplémentaire n'est nécessaire pour qualifier la source 127 déjà vérifiée.
