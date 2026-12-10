# SS07 — revue native intégrale du lot 2

## Résultat sauvegardé

Source relue : `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`, branche `codex/sic-clarity-lot-2`. Rejeu depuis L1 : **8 niveaux, 549 actions**, commandes par niveau **54, 59, 28, 73, 69, 45, 87, 134**. Trace et préfixes identiques au reçu F ; aucune preuve future, étrangère ou introuvable, aucun choix invalide. Run `48487009279`, job `148948287316`, artefact `16374130584`, empreinte `sha256:1e96b406a0e73f671c03045e3f517ca878cbd78105c714409e3e25e29709e954`.

**549 actions / 1 647 champs relus dans l’ordre**, avec comparaison au texte hérité de la même action et aux faits réellement conservés. Les **1 608 alternatives Observed** sont évaluées séparément : le panneau en choisit une, il ne les concatène pas. Les doublons présents dans la liste technique ne sont donc pas comptés comme défauts de rendu.

| Champ | Proposition blanche | Orange, texte hérité conservé | Motif principal |
| --- | ---: | ---: | --- |
| Why | 2 | 547 | Horizon du geste, sujet de l’effet, choix concret ou calendrier incomplet |
| Check | 340 | 209 | 154 absents, 24 sélections incomplètes, 31 arrivées sans sujet ou incomplètes |
| Observed | 0 | 549 | Perte d’un détail utile, portée de garde insuffisante, ou simple équivalence |
| Trois champs ensemble | 0 | 549 | Aucune admission complète proposée |

Les Why proposés blancs sont **A367 et A368**, occupation puis libération d’un contrôle. Les 340 Check ordinaires ont été rapprochés de `forecast.actors`, des groupes et des champs prévus avant commande. Toutes les positions finales de l’hérité y sont conservées ; départs, immobilité de l’autre pièce, miroir ou passage sont ajoutés lorsqu’ils sont capturés. A1 et A4 Observed sont fidèles et complets, mais « actor » remplace seulement « piece » : ils ne deviennent pas blancs sans amélioration réelle de clarté.

Ce dossier est une **proposition de qualification par champ**. Le registre commun est inchangé : le reçu natif conserve 549 décisions non admises. Aucun producteur actif partagé, rendu, grammaire, stratégie, branche de sélection ou routage par code jeu n’a été modifié par cette revue.

## Périmètre, origine et méthode

Les notes et reçus F ont été relus avant le nouveau parcours : source F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, échantillon SS07 `a3fbc1b58d76c084886b26f9a307f8eb5b9491b0729f12f6a5c46e0c16294c92`. La note historique F de 3,0 reposait sur trois ancrages ; elle reste historique. La revue présente étend le périmètre aux huit niveaux et ne lui substitue pas rétroactivement une nouvelle appréciation.

Les producteurs actifs sont partagés avec SS06, SS08 et SS09 et gardent leurs blobs de référence :

| Fichier | Blob relu |
| --- | --- |
| `src/sic/observed-actor-composition.ts` | `fd148a4368518de197cc4380a25ae22fc7365e1d` |
| `src/sic/choice-actor-rationales.ts` | `c1580ab2c6a15b6f40577347b0bff2f1c84d5c01` |
| `src/sic/choice-actor-expectation.ts` | `a3f6294e2116781c8bdafcdbe24c43675d656d51` |

La revue a lu les 196 phrases types, leurs valeurs exactes, puis toutes les actions A1–A549 dans l’ordre. Le regroupement des chiffres sert uniquement à éviter de relire un patron identique : chaque valeur d’action et chaque transition sont conservées et vérifiées. Les 549 hashes de faits ont été recalculés ; les preuves, références de source et métadonnées concordent. Toute référence contenue dans les faits figure également dans `evidence` et se résout à l’observation initiale ou à un retour déjà acquis. Aux huit fins, le résumé technique a `check:null` et l’export `nativeCheck:{}` ; le reçu explicite `official_boundary`. Cette différence de représentation n’est pas un conflit de preuve.

Le fichier [ss07-actions-review.json](ss07-actions-review.json) contient le manifeste de revue, les compteurs, le barème, les cas communs et les références des huit fichiers par niveau. Ceux-ci conservent les textes exacts, faits, références, hashes, offsets d’archive, preuve et verdicts indépendants de chacune des 549 actions. Les journaux complets restent dans l’artefact natif.

Le [candidat commun isolé](ss07-common-candidate.md) n’est importé par aucun producteur actif. Ses cas A5/A221/A416 et ses neuf tests n’améliorent **ni les textes natifs ni leur note** dans ce dossier.

## Lecture du parcours : premiers liens à reconstruire

Au début de L1, les quatre commandes servent à mesurer le contrôle. Le composé parle pourtant du mouvement mesuré dont la commande « a besoin », puis du rang de l’option. Le novice doit retrouver seul le fait décisif : cette commande n’a pas encore été mesurée. A2 conserve le contre-essai Down après Up, mais son résultat composé perd le retour au point d’avant Up.

A5 et A6 approchent la position du retrait. A7 réalise enfin le retrait d’orange ; l’objet ne suit pas. A8 approche un autre essai et A9 teste Space. Ces quatre horizons sont insuffisamment distingués. Le succès de garde à A7 ne confirme aucun suivi de l’objet : l’essai n’a pas de cible `to` et la garde accepte seulement le changement de frame.

La sélection A10 et le retrait de vert A11 montrent ensuite un effet différent. Le maintien du test après sélection est capturé. Son rang ne doit pas être réécrit comme un maximum de score : l’option conservée porte 201, des options fraîches 225. À A14, le Check précise utilement les deux mouvements ; le Why reste trop général sur l’effet à venir.

Lors des premières réflexions, l’action qui prépare le miroir, celle qui approche l’alignement et Space sont encore confondues. À A41, vert se dirige vers son but, tandis que la prochaine réflexion appartiendra à orange après A43. Le produit `relay.future` n’enregistre pas l’acteur futur ; `goalReason()` reprend pourtant la pièce actuellement sélectionnée. A70–A71 rend le manque causal particulièrement visible : aller puis retour changent la position du réflecteur, raison du détour, sans que le Why le raconte.

L3 à L7 multiplient les effets distants. À A115, A162, A174, A287, A293, A347 et A392, le Check « Reach… » vise la case de la pièce qui reste immobile, au lieu de l’arrivée du sujet réfléchi. A172 et A371 exigent de garder les deux côtés d’un échange. Un simple `landings[0]` ne permet pas d’identifier ces rôles.

L5 montre aussi la limite des faits capturés : A221 connaît l’arrivée de vert et l’acquis de Space, mais pas le miroir ni la transition du passage qui figurent dans l’hérité. Les recopier dans le nouveau texte ne fournirait aucune preuve nouvelle.

Trois états de but périmés apparaissent en A208, A320 et A390. `proposed()` construit les faits de toutes les étapes avec la scène de départ du plan ; `unoccupied` garde ce point de départ. Le forecast de l’étape montre pourtant une pièce déjà sur l’un des buts. La phrase « 2 matching destinations stay empty » présente cette ancienne valeur comme actuelle.

À L7, A367 et A368 constituent une amélioration nette de Why : entrer sur le contrôle, puis en sortir, sont deux tests distincts. Les attentes composées restent cependant absentes. À L8, les 52 gestes A445–A496 déplacent les poids pendant que vert tient le contrôle. L’hérité expliquait pourquoi ce travail doit précéder la libération ; le composé le remplace par la condition de contrôle et le contact suivant. À A498, la libération transforme successivement les trois poids en appuis : il faut distinguer cette vérification présente de la règle apprise à A25.

## Exemples avant / composé, même action

### A5 — L1, geste 5 : préparer le retrait

**Why hérité**

> At row 7, column 4, the piece will be beside the object at row 6, column 4. Follow this route to check whether the object follows a step away. It has 3 commands remaining.

**Why composé actif**

> The selected orange piece can reach the object at row 6, column 4 with the measured direction. Check whether the object at row 6, column 4 follows the withdrawal of the selected orange piece. The planned contact requires the position of the selected orange piece at row 7, column 4. The selected plan ranks first among 3 eligible options with the retained priority.

**Verdict : orange.** `from:[4,7]`, `to:[4,6]`, `next.command:ACTION3`, position du test `[3,6]`, objet `[3,5]`, index 0 d’un plan de trois commandes. Up approche ; Left doit encore atteindre la position avant le retrait. Le Check composé est absent. La preuve de décision est `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:54feff5f9890c77b`.

### A7 — L1, geste 7 : la garde ne confirme pas l’hypothèse

**Observed hérité**

> The orange piece moved from row 7, column 4 to row 8, column 4. The patterned object stayed at row 6, column 4.

Une alternative composée dit :

> The return supported the prediction after Down.

**Verdict : orange.** Le producteur crée le dernier test sans `to` ; le chemin de garde finit sur la comparaison des frames. Les trois frames exportées montrent orange retiré et l’objet toujours à sa case. La garde confirme une modification du retour, pas le déplacement de l’objet avec orange. Le cas négatif proposé exige cette séparation.

### A221 — L5, geste 7 : le miroir et le passage manquent aux faits

**Why hérité**

> From row 6, column 15, the reflection around the diagonal piece at row 6, column 14 projects the green piece to row 7, column 14.

**Check hérité**

> Check the green piece at row 7, column 14. Check whether the passage at row 8, column 6 closes.

**Check composé**

> Reach row 7, column 14.

**Verdict : orange pour les trois champs.** L’arrivée `[13,6]` est capturée, le miroir `[13,5]` et le passage `[5,7]` ne le sont pas. Le précédent de Space est `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:41:frame:6cccf617ccf240da`. Les quatre frames montrent la réflexion présente ; elles ne peuvent pas servir à inventer rétroactivement un motif absent du choix.

### A347 — L7, geste 19 : regarder l’objet déplacé

**Check hérité**

> The orange piece should stay on its present square. Check the reflected piece at row 3, column 13. Check which passages or platforms change while the control is held.

**Check composé**

> Reach row 5, column 16.

**Verdict : orange.** Orange reste en `[15,4]`. L’objet passe de `[15,5]` à `[12,2]` sur le contrôle, et les passages changent. Le Check composé nomme la case immobile d’orange ; l’image et les quatre frames de réflexion confirment que le sujet à suivre est l’objet. `reflection.landings` et `relay.future.objectFrom/objectTo` donnent les cibles à conserver, sans recopier l’hérité.

### A367 puis A368 — L7, gestes 39 et 40 : occupation puis libération

**Why hérité A368**

> Holding the control at row 10, column 16 lets SIC compare the passages before and after this test.

**Why composé A368**

> The marked control at row 10, column 16 and the passages share the color. Check whether the release of the marked control at row 10, column 16 changes the passages. The selected plan ranks first among 3 eligible options with the retained priority.

**Verdict Why : blanc proposé pour A367 et A368.** A367 amène vert sur `[15,9]` ; A368 va vers `[15,8]` avec `control.release:true`. Le nouveau texte distingue la libération de l’occupation, contrairement à l’hérité A368 qui dit encore Holding. Le lien du contrôle aux passages reste une question expérimentale. **Check et Observed restent orange** : l’un est absent, l’autre réduit l’effet à des pixels ou à une garde.

### A416 — L8, geste 1 : sélectionner avant de déplacer

**Why hérité**

> The planned route needs the green piece to act next. Right should move it from row 4, column 4 to row 4, column 5. The projected object position changes from row 4, column 3 to row 4, column 4.

**Why composé actif**

> The selected model requires the simultaneous occupancy of 2 matching destinations. The displacement of 1 movable object requires the contact of the selected green piece at row 4, column 4. The projected contact may prepare the clearance of the crossing. The next effect requires the control of the selected green piece. The selected plan ranks first among 4 eligible options with the retained priority.

**Verdict : orange.** Le clic sélectionne vert. Right arrive ensuite : vert `[3,3]→[4,3]`, objet `[2,3]→[3,3]`. `future.remaining:0` est l’index du premier mouvement dans le relais, pas la preuve que le clic déplace l’objet. L’unique frame A416 ne montre que la sélection ; les trois frames A417 montrent le mouvement suivant. Check composé absent.

### A498 — L8, geste 83 : le moment de relâcher la traversée

**Why hérité**

> The temporary crossing has been loaded. Releasing its control tests whether the weights turn into footholds that stay available.

**Why composé actif**

> The movable object formed the foothold. The selected crossing requires the foothold at row 6, column 9. The marked control at row 11, column 5 can keep the crossing open while the marked control at row 11, column 5 stays occupied. Check whether the release of the marked control at row 11, column 5 preserves the loaded footholds. The selected model requires the simultaneous occupancy of 2 matching destinations. The required crossing lacks the foothold at row 6, column 9. The placement of the movable object can supply the foothold.

**Verdict : orange.** La traversée chargée occupe `[8,5]`, `[9,5]`, `[10,5]` ; le contrôle est tenu avant et relâché après. La référence `supportKnown` mène à A25/L1, pas à une preuve de disponibilité actuelle en L8. Les six frames A498 montrent les poids disparaissant successivement et les appuis restant visibles. Le Check hérité nomme les trois emplacements à vérifier ; le Check composé est absent.

## Preuves visuelles et limites

Deux exports depuis l’artefact existant ont été utilisés, **sans rejouer le jeu** : run `48489912881`, job `148957994007`, puis complément run `48491795324`, job `148964244603`. Quatorze PNG sont conservés sous [ss07-visuals](ss07-visuals/) avec hashes dans le manifeste.

Les **24 comparaisons** concernent A1/5/6/7, A54/55/113/114, A141/142/214/215, A221/283/284/328, A347/367/368/498, A415/416/417/549. Toutes les **27 frames publiques** de A5, A7, A221, A347, A416, A417, A498 et A549 ont été vues. Pour les huit fins de niveau, les crops de preuve montrent les deux buts occupés dans le même frame ; le retour public peut déjà être le niveau suivant. Les colonnes B/R sont les observations publiques ; P/Q sont les comparaisons retenues, dont le frame gagnant aux transitions.

Cette inspection couvre les moments nommés. Elle ne prétend pas inspecter visuellement chaque plateau des 549 actions. Toutes les actions ont néanmoins leurs références, empreintes et offsets de preuve conservés.

## Note native sur 5

| Axe | Note | Appréciation |
| --- | ---: | --- |
| Clarté, vocabulaire | 2,5 | Checks ordinaires précis, mais gestes décisifs souvent exprimés par objectif global, rang opaque ou mauvais horizon |
| Fidélité au choix | 2,5 | Faits traçables, mais sujets de réflexion, compteurs initiaux et portée des acquis mal restitués |
| Enchaînement | 1,5 | Approche/essai, sélection/mouvement, détour/miroir et charge/libération restent à reconstruire |
| Utilité des preuves | 2,5 | Ancrages disponibles ; pixels et gardes ne racontent pas l’effet ni sa portée |
| Couverture décisive candidate | 3,3 | 65/99 moments possèdent triplet, faits et preuve préalable liée |
| **Total** | **2,5** | Moyenne 2,46, arrondie à un chiffre |

Barème : [explainability-rubric.md](../sic-choice-rationale-109/explainability-rubric.md), blob `66cab3708f9a0d1b17eeb8a39517089c6029d61b`.

La couverture mécanique est **48/74** sur 61 variantes. La lecture humaine ajoute **25 moments**, dont **17** possèdent les trois candidats : A6, A14, A44, A64, A70, A71, A115, A162, A172, A208, A216, A218, A244, A293, A320, A347, A367, A371, A390, A392, A417, A430, A444, A451 et A496. La couverture réunie est donc **65/99 = 3,3/5**. Un triplet présent peut avoir trois champs orange ; la qualification sémantique des moments reste distincte et vaut ici zéro triplet proposé blanc.

La note porte uniquement sur le candidat **natif a738**, avec la relecture déclarée. Le texte hérité affiché en orange ne lui donne pas de points. Le score historique F et le candidat isolé restent séparés.

## Intégration commune : cas et tests proposés

Les quatorze dossiers de cas dans le manifeste donnent les exemples littéraux, faits, ancrages et tests proposés. Les priorités communes sont : conserver l’acteur et l’horizon de chaque événement futur ; capturer la géométrie et les transitions effectivement utilisées ; séparer un succès de garde de la confirmation d’une hypothèse ; garder les positions réciproques des réflexions ; qualifier l’origine des acquis anciens ; rafraîchir ou qualifier les compteurs du début du plan ; rendre l’attente disponible pour les critères d’essai et de sélection.

Les tests de contre-exemple doivent couvrir : approche sans effet terminal, clic sans déplacement, acteur arrivé mais objet immobile, reflet d’un autre sujet alors que le sujet sélectionné reste en place, échange multiple sans appariement prouvé, but occupé puis quitté, ancien appui connu mais nouvel appui absent, poids chargés avant libération, commande inconnue et retour contradictoire. Le rapprochement commun devra vérifier SS06, SS07, SS08 et SS09 depuis L1, leurs traces et les trois champs séparément.

## Reprise et actions exactes à ouvrir

**SHA sauvegardé :** `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`. **Résultat vérifié :** 8/8 niveaux, 549 actions, trace/préfixes F exacts ; revue intégrale et note 2,5 ; producteurs partagés et admission inchangés. **Prochaine action exacte :** rapprocher ces quatorze cas avec le candidat SS07 isolé et les autres lots avant d’implémenter un producteur commun ; capter les faits manquants au moment réel de la décision, tester les quatre jeux partagés, puis relire seulement les textes natifs obtenus et leurs nouveaux parcours.

Dans Playground, ouvrir une session SS07 rattachée au reçu a738 et avancer aux actions suivantes :

| Niveau / geste | Action globale | Ce qu’il faut vérifier |
| --- | ---: | --- |
| L1 / 5 puis 7 | 5, 7 | Approche, retrait, objet immobile et portée de la garde |
| L1 / 41 | 41 | Identité de la pièce qui effectuera la réflexion suivante |
| L2 / 16 puis 17 | 70, 71 | Détour puis déplacement du réflecteur |
| L3 / 2 | 115 | Réflexion de l’autre pièce tandis qu’orange reste sur place |
| L5 / 7 | 221 | Miroir, arrivée de vert et passage attendu |
| L6 / 37 | 320 | But déjà occupé malgré le compteur périmé du plan |
| L7 / 19 | 347 | Objet réfléchi sur le contrôle ; cible Check incorrecte |
| L7 / 39 puis 40 | 367, 368 | Occupation puis libération, Why améliorés seulement |
| L8 / 1 puis 2 | 416, 417 | Sélection actuelle puis déplacement du prochain Right |
| L8 / 15 puis 30 | 430, 445 | Traversée tenue, puis début du placement avant libération |
| L8 / 83 | 498 | Libération et trois appuis persistants à vérifier |
| L8 / 134 | 549 | Deux buts occupés dans le même frame gagnant |
