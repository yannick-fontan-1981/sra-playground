# Lot 3 — cas attestés pour l’intégration commune

Date de la revue : 10 décembre 2026. Branche : `codex/sic-clarity-lot-3`.

Cet index transmet les défauts qui touchent la composition, la grammaire, les repères visuels ou le rendu des retours communs. Les exemples sont ceux des reçus indiqués, comparés à leur propre texte hérité sur la même action. Il ne modifie ni producteur commun, ni registre, ni admission. Les corrections propres aux jeux restent dans les rapports de série.

## Sources et portée

| Repère | Source effectivement relue | Exécution | Portée de cet index |
| --- | --- | --- | --- |
| **F** | `4f9d2632957dfafcb9752a870435ca91d6ac4bc4` | GitHub Actions `48395000648` ; reçus historiques archivés sous le main `966661d1a2537918c5bb9be20f980efafdabd2ef` | Comparaisons historiques exactes des six petites séries. Elles ne prouvent pas le comportement du code courant. |
| **51b3** | `51b3e647199084b91c6d11f389c343887aaac0ab` | GitHub Actions `48466033980` ; rejeux PRTL, KA59, LF52 depuis L1 | Texte natif, faits retenus, vérifications et parcours des trois jeux prioritaires. |
| **150118** | `150118b7dbe828c7945341929228fd9991abbf41` | GitHub Actions `48469925609`, natif réussi | La [revue KA59](ka59-native-review-150118.json) relit les 107 actions de L7 dans l’ordre et les 11 paires d’images modifiées. Elle confirme les cas communs KA59 C03, C09 et les pertes d’Observed. Les autres exemples de l’index gardent leur propre source F/51b3 ; ce reçu ne les approuve pas rétroactivement. |

`A<n>` désigne la séquence globale du journal, pas le numéro local dans un niveau. Le niveau est donné quand il est nécessaire pour ouvrir l’exemple. Les rapports JSON liés contiennent les textes entiers, les `decisionRef`, les références de preuve et les lieux d’archive ; les paquets natifs 51b3 ajoutent les offsets, les empreintes du résumé et celles des images avant/après.

| Rapport de preuve | Exemples dans l’index | Localisation de la preuve exacte |
| --- | --- | --- |
| [PRTL natif 51b3](prtl-native-review-51b3.json) | PRTL | `commonIntegrationCases`, actions et images examinées ; [chronologie](evidence-51b3/PRTL/chronological-reading.jsonl.gz) |
| [KA59 natif 51b3 et certificat candidat](ka59-relay-review.json) | KA59 | `commonIntegrationCases`, `consumerProofs`, `exactComparisons` ; [chronologie](evidence-51b3/KA59/chronological-reading.jsonl.gz) |
| [LF52 natif 51b3](lf52-native-review-51b3.json) | LF52 | `commonIntegrationCases`, `level1Review`, preuves des animations ; [chronologie](evidence-51b3/LF52/chronological-reading.jsonl.gz) |
| [Série 02, F](series-02-prereview.json) | AMZE, CAVA, CLRS | `games[].exactComparisons[]`, `sourceProof`, `proposedCommonTests` |
| [Série 03, F](series-03-prereview.json) | DAME, ELAS, LIFE | `games[].samples[]`, `evidence`, `analysis` ; reçu et heading historiques exacts |
| [Série 04, F](series-04-prereview.json) | LKEY, LP85, POLA | `examples[]`, `sourceLocations`, `decisiveFactPaths`, `findings` |
| [Série 05, F](series-05-prereview.json) | SIGN, SMLP, SS01 | `games[].chronologicalSamples[]`, `locations`, `fields`, `commonIntegrationCases` |
| [Série 06, F](series-06-prereview.json) | SS05, STCK, SU15 | `games[].exactComparisons[]`, `sourceProof`, `proposedCommonTests` |
| [Série 07, F](series-07-prereview.json) | SYME, TN36, WEAV | `examples[]`, `sourceLocations`, `decisiveFactPaths`, `findings` |

## 1. Identité de ce qui bouge et repères visibles

### C01 — PRTL : deux couleurs distinctes portent le même nom

**Source et action : 51b3, PRTL L1 A1. Canaux : Why et tout nom de couleur partagé.** Le portail d’encre 9 (`#679DEB`, bleu clair dans l’image) et le repère de charge d’encre 10 (`#63D5D6`, cyan) deviennent tous deux « cyan » par le calcul actuel de proximité des couleurs. La preuve est `prtl_palette_blue_cyan_collision` dans le rapport natif, avec la palette et les images relues. Le cas concerne `src/sic/contact-discoveries.ts:91–102`, appelé par `reasoning-english.ts`.

**Test proposé :** composer les deux noms avec cette palette conservée ; vérifier des désignations fidèles et distinguables, ou un repli visuel fidèle. Une permutation des deux encres doit changer l’objet nommé. Éviter une exception codée pour PRTL. Relire ensuite le symbole, le portail et la charge dans la phrase entière.

### C02 — LF52 : une case du modèle est présentée comme une position visible

**Source et actions : 51b3, LF52 L8 A520→A521 ; L10 A712→A713. Canaux : Why, Check.** À A521, `pendingJump.source=[9,12]` et `landing=[7,12]` passent directement à `cell()` : le composé annonce ligne 13, colonne 10→8. La conversion du producteur hérité, liée à la grille et au viewport, donne les positions visibles ligne 51, colonne 57→45. Les sept déplacements de rail, les 34 commandes modélisées et les six débuts comparés restent des faits distincts. À A713, source, pièce franchie et arrivée visibles sont ligne 61/colonne 45, ligne 55/colonne 45 et ligne 49/colonne 45 ; le composé perd ces trois repères. Preuves : cas A521/A713 du rapport, paquets `action-521.json.gz` et `action-713.json.gz`, captures publiques associées.

**Test proposé :** appliquer deux offsets de viewport aux mêmes cases logiques et obtenir deux positions publiques correctes. Sans liaison grille/viewport, ou pour une case hors champ, ne pas fabriquer de repère visible. Le Check d’A521 doit porter sur les quatre contours de rail et les pièces/supports attendus, pas sur un seul motif traduit ; celui d’A713 doit distinguer arrivée et disparition de la pièce franchie. Interface à rapprocher : `choice-structure-rationales.ts:carrierChoiceRationale` et les faits de `observed-carrier-reduction.ts`.

### C03 — KA59 : une extension est attribuée à la pièce contrôlée alors qu’elle transporte un autre corps

**Source et actions : 51b3, KA59 L7 A235–A237 et A252–A256. Canal : Why ; propagation possible dans Check/Observed à éviter.** Dans le préfixe réellement retenu à A220, l’extension de source 1 à A237 déplace le transporteur inactif 0, tandis que le transporteur sélectionné 1 agit sur l’autre front. À A256, l’extension de source 0 déplace la charge 0 de la cellule 66 à 150 ; le transporteur sélectionné 0 n’est pas son destinataire. La branche commune traite la présence d’une source automatique comme le transport de l’acteur contrôlé. A235/A236 lui attribuent même un transport vers sa position inchangée. Preuve : `ka59-automatic-recipient-identity`, `consumerProofs`, `route.planned` conservé dans [A220](evidence-51b3/KA59/action-220.json.gz), puis retours natifs correspondants. A237 et A256 sont les deux consommateurs décisifs ; les actions précédentes les anticipent.

**Test proposé :** quatre trajectoires retenues séparées : extension sur la pièce sélectionnée, sur l’autre transporteur, sur la charge, et extension sans corps déplacé. Comparer les identités et les deltas avant/après de chaque corps ; `automatic.length` seul ne prouve pas le destinataire. Inclure une commande qui déplace manuellement un front pendant qu’une autre source s’étend. Rapprochement : `choice-route-rationales.ts`, `translate-coupled-pieces.ts:periodicChoiceWindow`, `periodic-payload-motion.ts`. Le nouveau certificat propre à KA59 ne corrige pas cette branche commune.

### C04 — Repères et identités perdus dans les comparaisons de forme

**Source : F. Canaux : Why, Check ; Observed détaillé en section 4.** Ces pertes sont attestées dans l’interface faits→composition. Les rapports indiquent quels faits doivent d’abord être fournis par le producteur propre ; cet index n’autorise pas à reconstruire les identités depuis le texte hérité.

| Actions exactes | Fait retenu et détail perdu | Test d’intégration proposé |
| --- | --- | --- |
| LKEY L1 A1 ; L2 A15 ; L6 A119 | A1 : deuxième ligne et hauteurs ordonnées `3,1,4`. A15 : profil `3,1,2`, prise à tester, deux commandes jusqu’à l’ajustement. A119 : troisième ligne réceptrice et hauteurs `1,1,2,4,4`. Les comptes/compatibilités seuls ne permettent pas de regarder la bonne pièce. | Changer la ligne réceptrice ou l’ordre des hauteurs sans changer leur nombre ; le texte doit suivre ces faits. Enlever la marque de prise : aucune prise observée ne doit être affirmée. |
| POLA L1 A1→A2 ; L6 A40 | Corps choisi, face marquée, orientation et cible ne restent pas identifiables. Une sélection, un quart de tour et une occupation de cible sont trois événements différents. | Sélectionner l’autre corps puis changer seulement l’orientation retournée. Why/Check restent liés à l’état avant commande ; Observed nomme le corps et le tour réellement observés. |
| LIFE L1 A1→A2 ; L6 A139 | A1 n’explique plus le test de sélection ; A2 cite une marque que le retour A1 n’a pas décrite. La compatibilité porte sur les **comptages** de chaque couleur de bord, pas sur leur arrangement spatial. A139 perd le cadre destination courant malgré une compatibilité apprise. | Deux bords ayant les mêmes comptages mais des dispositions différentes restent distingués ; ajouter un deuxième partenaire compatible invalide « seul ». Déplacer le cadre en gardant son descripteur doit déplacer le repère courant sans falsifier la preuve ancienne. |
| SYME L1 A1 ; L3 A27 ; L6 A78 | Les cellules source/cible de couleur disparaissent. A27 doit relier le choix à la réécriture antérieure ; A78 possède trois cellules sources concrètes, pas seulement trois accords abstraits. | Changer une cellule correspondante ou retirer la preuve de sa réécriture ; la justification doit changer ou garder l’incertitude. Ne pas confondre une différence hors champ utile et une différence dans une autre cellule du champ. |

## 2. Séparer ce geste, son consommateur futur et le coût du plan

### C05 — L’arrivée de la commande actuelle se confond avec le but ultérieur

**Source : F. Canaux : Why, Check.**

| Actions exactes | Preuve et défaut attesté | Test proposé |
| --- | --- | --- |
| ELAS L5 A92 | `from=(3,7)`, `next=(2,7)`, stationnement `goal=(2,5)`, route de trois mouvements et alternative de même longueur. Le composé attache la position actuelle et le stationnement à la même proposition ; l’étape Up vers `(2,7)` disparaît. | Imposer `from != next != goal` et deux coûts égaux. Le Check nomme `next` ; Why peut expliquer le stationnement futur et l’ordre de recherche à égalité. Une arrivée au but au lieu de `next` ne confirme pas cette étape. |
| SIGN L1 A1 ; L3 A105 ; L6 A271 | A1 donne `2 < 3` sans la cible ni l’arrivée. A105 : cible `[31,25]`, `markerChoice.moves=4`, `movesCompleted=1`, donc trois mouvements restants ; l’approche actuelle ne presse pas encore le compteur. A271 perd la case de compteur encore à remplir. | Déplacer cible/arrivée en conservant les distances. L’approche doit garder le compteur inchangé ; la seconde pression exige la préparation réellement modifiée. Le départage de routes égales reste un ordre de recherche, sans gain inventé. |
| SS01 L2 A39 ; L8 A444 | A39 : `step.op=ACTION4`, distinct du `baseExperiment.a=ACTION1` futur ; l’approche et la pièce stationnaire sont masquées par le résumé abstrait. A444 : `step.to=148`, `target=114` ; la case intermédiaire ligne 7, colonne 17 est perdue au profit du but ligne 6, colonne 5. | Garder la commande actuelle, la préparation future et la cible dans des champs distincts. Un Check d’approche ne promet ni expérience exécutée ni cible atteinte. Geler Why avant le résultat officiel de la commande. |
| SS05 L3 A103 | Acteur `[23,35]→[23,32]`, `composition.target=["44,20","47,20"]`, échec de recherche de sortie puis interaction trouvée. Les deux sites de contact et l’étape courante disparaissent ; l’effet conjoint reste non mesuré. | Deux sites distincts doivent rester localisables ; des sites identiques ne justifient pas « contact de deux pièces ». Le Check ne doit vérifier que le déplacement courant, sans transformer l’effet prévu en fait acquis. |
| TN36 L5 A65 | Modification actuelle : instruction 6, réglage 1, `off→on`. Six modifications restent, le plan d’origine en avait quatorze. Les propositions répétées sur la destination masquent le réglage qui change maintenant. | Changer uniquement l’instruction ou le bit choisi. Le Check porte sur ce bit et la stabilité des autres réglages et de la pièce ; il ne décrit pas encore l’exécution du programme. |

Ces cas viennent notamment de `choice-spatial-rationales.ts`, `choice-route-rationales.ts`, `choice-prepared-rationale.ts`, `choice-transport-rationales.ts` et des composeurs de programmes. Vérifier les appels réels indiqués dans chaque prérevue avant de modifier un helper partagé.

### C06 — Total d’origine, reste courant et nombre de couches n’ont pas le même sens

**Source : F. Canal : Why.**

| Actions exactes | Preuve du défaut | Test proposé |
| --- | --- | --- |
| CLRS L6 A84 | `selected.plan=[Right]`, `routeLength=1` ; `minimumCost=9` appartient au plan engagé à A76. « over 9 commands » laisse croire à neuf commandes restantes. | Même plan au début et à sa dernière commande : conserver coût initial 9 et reste 1 avec des portées explicites. |
| SS05 L8 A393 | `bridge.commands=5`, `index=4` : il ne reste que la commande actuelle. Le texte répète cinq commandes sans qualifier le total. | Comparer indices 0 et 4 du même pont ; qualifier total et reste séparément. Les deux marques conservées doivent venir des états avant/après, pas d’un compte de toutes les marques visibles. |
| STCK L6 A52 | `round.initialLayers=2→0` est la réduction des couches restantes dans le tour ; `word.length/layersBefore=8` est une autre grandeur. La borne utile sur les essais ne doit pas changer de référent. | Varier le mot de huit couches sans changer les deux couches du tour, puis l’inverse. Une même valeur numérique n’autorise pas à fusionner les deux quantités. |
| TN36 L5 A65 | Six éditions restantes et quatorze éditions du parcours d’origine sont toutes deux conservées. | Modifier l’index du même parcours et contrôler que le reste diminue tandis que le coût initial reste stable. |

### C07 — Expérience inconnue, hypothèse et mesure accomplie

**Source : F. Canaux : Why, Check, Observed selon le cas.** À LP85 L1 A1, `phase=measure`, `projected=false` et le contrôle n’a pas encore de réarrangement mesuré ; « projected route requires the measured effect » peut faire croire le contraire. À LP85 L8 A110, le retour inchangé du sondage doit conserver les **douze possibilités** ; la simple mention de l’absence de changement perd cette conséquence. À WEAV L1 A1, le clic choisit une ligne pour le test directionnel suivant ; l’absence de déplacement ne prouve pas l’échec de cette sélection. Preuves : exemples exacts des séries 04 et 07 et leurs références acquises.

**Tests proposés :** même contrôle avant et après acquisition de sa mesure ; un sondage sans réponse ne retire aucune des douze possibilités ; une sélection sans animation reste distincte d’un mouvement tenté. Ne pas écrire la réponse de l’expérience dans Why avant son exécution.

### C08 — SMLP : consensus de modèles et temps observé

**Source : F, SMLP L1 A1 et L6 A59. Canaux : Why, Check, Observed.** A1 mesure deux arrivées différentes, aux images 49 et 65 ; les 207 pixels modifiés n’expliquent pas ce résultat. A59 conserve huit modèles prédisant l’arrivée de cinq acteurs au pas de mouvement 24. La répétition `8=8` et du classement perd ce contexte. Le pas du modèle n’est pas une image d’animation sans correspondance explicite. Le retour terminal contient la dernière approche des cinq couleurs puis leur effacement.

**Test proposé :** deux trajets de longueurs différentes ne suffisent pas à conclure sur les vitesses ou les temps. Conserver les traces d’arrivée. Perturber un modèle, puis retirer le cinquième acteur de l’image : la garantie de consensus et l’observation des cinq arrivées doivent chacune échouer sur leur propre preuve. Le Check reste une demande d’inspection d’animation.

## 3. Grammaire et nombres, sans altérer la preuve

### C09 — Infinitif de but suivi d’un modal

**Source : 51b3, KA59 L7 A298–A307 ; notamment A298. Canal : Why.** Le composé produit « to may transfer ». Le certificat retient la pièce à `(28,28)`, le contributeur à `(25,25)` et l’arrivée à `(28,43)` ; l’incertitude est utile, la construction grammaticale est incorrecte. Preuve : `ka59-purpose-modal-grammar`, texte exact de la chronologie native. Liaison : `choice-route-rationales.ts` → `reasoning-english.ts`.

**Test proposé :** composer la proposition entière avec un but modal, puis avec un but certain. Conserver « may/can » à une place grammaticale valide et vérifier les trois repères. Ne pas supprimer la modalité pour faire passer un test lexical.

### C10 — Accord, prépositions et comparaison de couleurs

**Source : F. Canal : Why.** CLRS L5 A60 et L6 A84 portent la tournure « agrees the same transform ». SYME L1 A1 et L3 A27 exposent « agrees the blue color », « differs the blue color » et « the equal support » ; L6 A78 conserve les défauts de préposition avec trois modèles. Les faits derrière ces phrases sont des accords de modèles ou des comparaisons de couleurs, pas des raisons de changer la certitude.

**Test proposé :** composer un modèle puis plusieurs, une couleur identique puis différente, un support égal puis inégal, et relire les phrases entières. Vérifier en même temps que les positions de référence et les domaines de comparaison restent explicites. Un changement de grammaire ne doit pas convertir une transformation occluse/non mesurée en observation certaine.

### C11 — Précision numérique excessive et égalité de classement

**Source : F, SU15 L2 A9 et SS01 L2 A39. Canal : Why.** SU15 affiche l’écart `2.8284271247461903` pour une portée 11, avec des rangs abstraits qui masquent la recette mesurée : cyan `1×1` vers magenta `2×2`, encore intermédiaire face à une demande de côté 4. SS01 rend un score à seize décimales alors que les options sont à égalité. La recette et la position doivent venir des faits propres ; le formateur commun doit rendre la comparaison intelligible.

**Test proposé :** deux valeurs de part et d’autre du seuil, deux valeurs quasi égales mais distinctes, puis une égalité réelle. L’arrondi visible ne doit jamais modifier la relation mathématique ni inventer une préférence. En cas d’égalité, nommer l’ordre réellement employé. Comparer la phrase entière, pas seulement le format du nombre.

## 4. Check autonome et Observed physique

Le défaut commun attesté est une perte d’information : un compte de pixels, un motif anonyme ou `matched=true` remplace une observation structurée disponible dans le vérificateur hérité. L’attendu avant commande et le constat après commande demandent chacun leur preuve. Le compositeur ne doit pas reconstituer une observation en recopiant la prédiction.

| Source et actions exactes | Fait à conserver séparément dans Check / Observed | Test proposé pour le producteur ou rendu commun |
| --- | --- | --- |
| **51b3 — PRTL L1 A1–A5 ; L6 A100–A107** | Placement du symbole, sélection, franchissement, charge transportée et supports conservant le passage de sortie ouvert. Les vérifications natives portent `opening_symbol_observed`, `control_selection_observed`, `linked_crossing_observed`, `loads_hold_exit_passage_open`. | Retour identique en nombre de pixels mais différent en identité/support ; une référence acquise étrangère ou périmée ne peut appuyer le texte. |
| **51b3 — LF52 L1 A1–A7 ; L8 A521** | Sélection sans déplacement, départ/arrivée du sauteur et seule pièce franchie retirée. A521 : deux positions de rail vacantes et deux nouvelles positions, dont ligne 39, colonne 15 ; le Check attend quatre contours. | Une translation isolée ne confirme pas tous les supports. Modifier une pièce portée ou garder la pièce franchie doit contredire le fait correspondant malgré `matched=true`. |
| **51b3 — KA59 L5 A145 ; L7 A220, A223, A229, A237, A251, A256, A285** | Détour et phase du front, corps effectivement déplacé, contact, charge et ajustement. Un « pattern moved » ne nomme pas le destinataire ni la phase qui rend possible le prochain contact. | Deltas identiques d’un autre corps, front dans une autre phase, ou charge non ajustée : chaque constat doit suivre son objet et sa preuve. Le nouveau Check propre à KA59 ne change pas ce rendu Observed commun. |
| **F — AMZE L1 A1 ; L6 A26/A34** | Flèche courante et suivante, arrivée du contour, direction offerte pour la suite. Les faits `face/nextFace` et la position doivent rester distincts de leur observation. | Modifier seulement la direction suivante ou le point d’arrivée ; tester connu/inconnu indépendamment. Les changements du producteur propre ne valent pas admission du retour commun. |
| **F — CAVA L2 A8 ; L6 A74/A83** | Marque provisoire, marque confirmée et test au départ. A74 possède l’entrée et la sortie appariées ; A83 n’observe qu’un recouvrement partiel, voir section 5. | Retirer le départ ou un pixel de marque ; ne pas promouvoir une marque provisoire en confirmée. Garder attendus et retours distincts. |
| **F — DAME L1 A1** | Deux cases d’arrivée offertes apparaissent après sélection ; les positions des pièces restent fixes. Les 97 pixels modifiés ne disent pas quelles possibilités seront utilisées ensuite. | Deux sélections différentes exposent deux ensembles de cases différents. Les cases observées ne doivent pas être annoncées comme déjà connues dans Why. |
| **F — ELAS L1 A1 ; L5 A92** | Bordure confirmant la sélection sans déplacement ; puis arrivée effective ligne 2, colonne 7. Les 22/72 pixels ne décrivent pas ces deux événements. | Sélection avec bordure absente, mouvement au mauvais lieu ou mouvement d’une autre pièce : constater séparément sélection, déplacement et stabilité des autres pièces. |
| **F — LIFE L1 A1→A2** | Marque extérieure sélectionnant la première pièce, marques internes conservées, puis disparition des deux sources et remplacement portant leur ascendance. | Une modification dans le cœur ou une pièce nouvelle sans les marques anciennes ne confirme pas la même opération. Le lecteur doit pouvoir suivre la marque de A1 dans la cause de A2. |
| **F — LKEY L1 A1 ; L2 A15** | Ligne de profil choisie, hauteurs fixes, puis marque de prise. Un seul pixel changé ne prouve pas à lui seul quelle prise a été acquise. | Modifier un pixel sans marque de prise ; aucun transport acquis ne doit être déduit. Le Check garde la conservation des hauteurs. |
| **F — LP85 L1 A1 ; L8 A110** | Positions des couleurs après réarrangement ; sans réponse, maintien des douze possibilités du sondage. | Retour inchangé : aucune possibilité éliminée. Même compte de pixels avec permutation différente : observation différente. |
| **F — POLA L1 A1→A2** | Marque de sélection, poses conservées, orientation et occupation réelle de cible. | Tourner le mauvais corps ou sans atteindre la cible ; ni sélection correcte ni arrivée ne doit être déduite d’un score. |
| **F — SIGN L1 A1 ; L3 A105** | Arrivée du curseur à la case courante et compteur inchangé pendant l’approche. | Cinq/huit pixels changés ailleurs ne prouvent pas l’arrivée ; un compteur modifié doit rester une observation distincte. |
| **F — SS01 L1 A1 ; L2 A39** | Transfert de la marque entre deux pièces semblables, puis déplacement de la pièce contrôlée avec la pièce préparée fixe. | Deux pixels sans transfert de marque ne confirment pas la sélection ; le déplacement ne prouve pas encore l’accès futur. |
| **F — SS05 L1 A1** | Le motif bouge de `[15,39]` à `[15,36]`, mais l’attribution à une commande directe reste incertaine. L’acteur encadré et sa couleur doivent être liés à l’acquisition. | Même translation d’un motif sans preuve de contrôle direct : conserver cette limite. Un retour physique ne doit pas promouvoir automatiquement le modèle de commande. |
| **F — STCK L1 A1 ; L2 A5** | Après la suppression testée, la séquence passe de quatre couches à trois. A5 ajoute l’instruction ligne 57, colonne 17 ; vecteur mesuré `[4,-2]`, deux couches affichées et pile ligne 24, colonne 33 encore fixe. | Même 211/52 pixels modifiés dans une autre région ; ne pas confondre édition du programme et mouvement de la pile. |
| **F — SU15 L1 A1 ; L2 A9** | Coût observé de deux pixels de réserve, puis produit exact de la fusion mesurée. | Changement identique hors réserve, ou fusion donnant une autre taille/couleur : ne pas annoncer le coût ou le produit prévu. |
| **F — SYME L1 A1 ; L3 A27** | Réécriture de la couleur dans la cellule choisie, conservation des autres cellules du champ et éventuelle différence séparée hors champ. | Perturber une autre cellule dans le champ puis un pixel hors champ ; les deux constats ne sont pas équivalents. |
| **F — TN36 L1 A1 ; L5 A65** | Trace ordonnée des deux mouvements vers le bas dans l’animation ; puis réglage précis `off→on`, autres réglages et pièce fixes. | Un retour final identique avec ordre différent ne prouve pas la même mesure. Une édition de bit n’est pas l’exécution du programme. |
| **F — WEAV L1 A1** | Sélection de ligne avant le test de direction, sans déplacement immédiat. | Aucune différence visible ne suffit pas à déclarer la sélection impossible ; conserver l’expérience directionnelle à venir. |

Les points d’entrée communs recensés comprennent `resolution-language-en.ts:resultClauses`, les producteurs de retour public et les composeurs de Check. Les descriptions physiques héritées sont des éléments à rattacher à leurs données de vérification ; elles ne doivent pas devenir des chaînes copiées ou des preuves autonomes.

## 5. Réussite officielle, image finale et limites de la preuve

Le tableau ci-dessous ne conteste pas les réussites des reçus. Il constate que le seul message « SIC completed level … » perd soit une explication physique déjà observée, soit une limite explicitement présente dans le retour hérité. Les tests doivent comparer le même instant terminal ; le plateau du niveau suivant ne prouve pas le mouvement gagnant.

| Source et action exacte | Preuve physique ou limite conservée dans le reçu | Test proposé |
| --- | --- | --- |
| **51b3 — PRTL L1 A6 ; L6 A108** | A6 : adjacence sans pixel vide, contact exact encore indéterminé. A108 : recouvrement visible avec une partie du contour de sortie restante. | Garder séparément réussite, adjacence/incertitude et recouvrement ; aucune relation physique ne vient du score seul. |
| **51b3 — LF52 L1 A8 ; L10 A713** | Animation du saut gagnant ; A713 image 10 montre la pièce verte à l’arrivée, source et pièce franchie vides, une seule pièce restante. | Sans l’image, aucune arrivée/retrait observé ; si la pièce franchie demeure dans une image gagnante, conserver la contradiction physique. |
| **51b3 — KA59 L7 A311** | Le retour hérité constate les ajustements finaux ; la composition conserve seulement le niveau terminé. | Exiger la preuve du placement des corps nommés. Une réussite officielle avec un corps non visible ne doit pas certifier simultanément tous les ajustements. |
| **F — AMZE L6 A34** | Contour à la sortie et réussite restent deux constats. | Retirer l’image d’arrivée : conserver le score sans certifier le contour. |
| **F — CAVA L6 A83** | Seulement **13 pixels sur 19** coïncident ; l’arrivée physique complète reste non établie. | Ne jamais convertir ce recouvrement partiel en arrivée complète, même avec réussite. |
| **F — DAME L6 A65** | Arrivée de capture et survivants de la couleur cible observés dans l’animation. | Retour avec score seul, ou survivant de mauvaise couleur : ne pas certifier les survivants attendus. |
| **F — ELAS L6 A268** | Image 1 : les seize pièces visibles correspondent aux couleurs et cellules de l’exemple. | Retirer/occulter l’image ou modifier une pièce : ne pas conserver « les seize correspondent ». |
| **F — LIFE L6 A139** | Transfert des marques internes vers le cadre choisi et conservation des cadres déjà remplis. | Une réussite sans transfert visible ne prouve ni livraison ni stabilité des autres cadres. |
| **F — LKEY L6 A119** | Le texte hérité conserve explicitement l’incertitude sur l’effet final d’insertion. | Retirer la preuve physique finale ne doit pas être masqué par le score. |
| **F — LP85 L8 A189** | Trois positions présentent la couleur cible après le dernier clic. | Changer une des trois couleurs : conserver réussite et limite du constat `3/3` séparément. |
| **F — POLA L6 A40** | Quart de tour horaire et cellule marquée occupée, avec l’identité du corps. | Une mauvaise orientation ou un autre corps invalide le constat concerné malgré le score. |
| **F — SIGN L6 A271** | Dernière case du compteur remplie dans l’animation, curseur maintenu sur le repère. | Score seul ne prouve pas le dernier remplissage ; déplacement du curseur doit être dit. |
| **F — SMLP L6 A59** | Dernière approche contenant cinq couleurs d’acteurs, puis effacement. | Une cinquième couleur absente interdit le constat d’approche de tous les acteurs. |
| **F — SS01 L8 A444** | Forme conservée, déplacement de trois pixels à droite, sept pixels changés ailleurs ; condition gagnante exacte toujours ouverte. | Ne pas transformer le but prédit en lieu d’arrivée observé ni fermer la règle gagnante depuis le score. |
| **F — SS05 L8 A393** | Retour physique de sortie, perdu dans la seule réussite. | Exiger les faits de retour correspondants et leur instant ; un niveau terminé ne prouve pas chaque relation de contact prévue. |
| **F — STCK L6 A52** | Retour vers `(35,27)` et réduction des deux couches du tour à zéro. | Les huit couches du mot ne doivent pas remplacer les deux couches observées dans ce tour. |
| **F — SU15 L9 A122** | Seulement **15 pixels orange sur 25** recouvrent le récepteur ; la règle exacte de placement reste non vérifiée. | Ne pas remplacer le recouvrement partiel par l’occupation complète prédite de trois récepteurs. |
| **F — SYME L6 A78** | Couleur réécrite et reste du champ conservé. | Modifier une autre cellule : la réussite ne certifie pas un champ inchangé. |
| **F — TN36 L7 A138** | Exécution ordonnée `left, down, left, wait, left, up`, quatre étapes bloquées mesurées, arrivée animée. | Permuter deux commandes ou omettre une image transitoire : ne pas prétendre avoir observé la même exécution. |
| **F — WEAV L6 A199** | Les seize centres sont comparés aux cibles dans la même image ; il faut atteindre le croisement avant d’en comparer la couleur. | Modifier un centre ou comparer avant l’arrivée : refuser le constat global, conserver la réussite séparée. |

## 6. Reprise exacte pour l’intégration commune

Commencer par C03 (identité du corps transporté à KA59 A237/A256), C02 (coordonnées LF52 A521/A713) et C09 (phrase complète KA59 A298). Ce sont des contresens ou des défauts de grammaire directement attestés sur le natif 51b3. Lire chaque action avec sa préparation, puis modifier le composant commun seulement après rapprochement des cinq lots. Rejouer depuis L1 les jeux affectés ; comparer la commande, les preuves citées, le parcours et les budgets au reçu de départ. Why, Check et Observed gardent chacun leur décision d’admission.

Le nouveau natif KA59 150118 retrouve les mêmes 311 actions et les budgets respectés, avec les 11 Why auparavant absents et 11 Check composés. La revue conserve cependant les neuf Why d’approche en orange tant que l’utilité du changement temporaire de sélection reste à deviner ; les onze Check perdent encore l’avancement des fronts demandé dans l’hérité. Seuls les Why des deux détours A288/A289 constituent des [candidats d’admission](ka59-admission-candidates-150118.json), limités aux actions exactes et sans activation. Ces deux lacunes restantes relèvent du helper propre à KA59 ; elles ne sont pas transférées à la correction commune.

Les lacunes F ci-dessus restent historiques jusqu’à un nouveau reçu. Les changements propres à AMZE/CAVA/CLRS ou aux priorités ne constituent pas une validation rétroactive de leur rendu commun. L’index ne modifie aucune note sur 5.

Deux ensembles déjà favorables sont expressément exclus de la file de défauts : **SMLP L2 A13**, dont les trois champs gardent une portée prudente après une absence de réponse, et **SS01 L6 reset A279 Check/Observed**, déjà admis séparément dans la revue de récupération. Le Why du reset reste à relire selon sa revue existante. Le cas PRTL A7 à ensemble de pairs vide est une garde de conservation à tester, pas une perte commune démontrée : la composition actuelle exige déjà des pairs conservés avant d’en affirmer la stabilité.

## Complément natif des séries 04b et 05

Les lectures sont liées à [26a616e9](series-04b-verification.json) et [804e4edd](series-05-verification.json). Les formulations proposées restent hors du registre. Le dossier LF52, AMZE et KA59 demeure indépendant.

| Décision | Fait à préserver et contrôle demandé |
| --- | --- |
| [LP85 A182](evidence-26a616/LP85/action-182.json.gz) et [A189](evidence-26a616/LP85/action-189.json.gz) | Pour Observed, rattacher la réfutation au carré (19,19), jaune attendu et gris clair obtenu. À la fin, comparer les trois carrés jaunes au lieu de s’en tenir au score. Garder séparées la projection de A182 et sa révision à A183. |
| [SIGN A270](evidence-804e4e/SIGN/action-270.json.gz) et [A271](evidence-804e4e/SIGN/action-271.json.gz) | Mesurer les deux voyants séparément des quatre cases du compteur. Vérifier le clignotement de A270 et la stabilisation à trois cases avant le gain de la quatrième, à l’image 4 de A271. Tester également une disparition temporaire du mobile sous le curseur. |
| [SMLP A12](evidence-804e4e/SMLP/action-12.json.gz), [A13](evidence-804e4e/SMLP/action-13.json.gz) et [A17](evidence-804e4e/SMLP/action-17.json.gz) | Le nom « light gray » recouvre à tort le mauve `#BAA0E8` et le vert menthe `#8CCDAB`. Vérifier les couleurs du point choisi et de l’autre option. Pour une sonde sans réponse, condenser les répétitions de « stayed unchanged » en conservant le point, la portée de la seule image reçue et les commandes disponibles. Tester aussi une animation transitoire dont la dernière image revient au départ. |
| [SMLP A59](evidence-804e4e/SMLP/action-59.json.gz) | Distinguer le pas 24 prévu des images 72 et 73. Conserver le voisinage des cinq couleurs à un pas de grille du récepteur puis leur disparition. La proximité seule ne démontre pas le mécanisme de victoire. |
| [SS01 après A279](ss01-recovery-804e4e.json) | Le plateau offre Undo. La politique de récupération automatique le réserve à une perte de matériel imprévue. Nommer le miroir poussé de la ligne 7 à la ligne 6, colonne 5, et expliquer le reset pour ce blocage. Protéger les deux validations de `recovery-f-ss01-279`. Vérifier une disposition identique mais une autre cause de récupération. |
| [SS01 A39 et A442–444](ss01-native-review-804e4e.json) | Confronter le [prototype isolé](ss01-prepared-physical-step.patch) aux [faits disponibles](evidence-804e4e/SS01/frontier.json.gz). À A39, Right prépare le contact. À A442 le pair rejoint 114. Aux deux pas suivants le pair reste en 114 et le marcheur atteint 147 puis 148. L’hérité et le candidat confondent les destinataires. Rejeter les rôles intervertis, la cible locale absente et le témoin étranger. |

Le [rapport du prototype](ss01-source-review.json) donne le blob de départ du producteur partagé et l’empreinte du patch. L’application à blanc, TypeScript et 83 tests ont réussi dans un arbre isolé. Pour le rapprochement des lots, vérifier `git apply --check docs/diagnostics/sic-clarity-lot-3/ss01-prepared-physical-step.patch` sur la base commune. Seul un rejeu de la source intégrée permettra de juger ses nouvelles formulations. La série 05 a utilisé le producteur partagé inchangé.

## Retours à préserver après 05d et 06c

- [SMLP A42–43](smlp-native-review-7bd42b.json). Le passage en (35,49) s’ouvre et celui en (41,31) se ferme. Le même clic inverse les deux. Avant le clic, les deux effets constituent une prévision. Lors de la décision suivante, la référence du retour doit justifier les deux. Contrôler un retour où seule la première porte a changé.
- [SS05 A139](ss05-native-review-8618ee.json). La différence de 81 pixels ne décrit ni le contact ni la disparition. Tester deux motifs qui se touchent puis restent distincts.
- [STCK A9–10 et A50–52](stck-native-review-7aa72b.json). Avant la transition de plateau, contrôler les emplacements du porteur et de la voisine dans la même image. Le [contrôle des images](verify-stck-frames.mjs) distingue le compte initial de A41, la superposition des motifs, les 17 couches détectables avant A50 et les 16 au retour.

## Série 07 · source e88dfd2b

Les propositions de la [série 07](series-07-verification.json) ne modifient pas les admissions. Voici les points à reprendre sur la base commune.

- **SYME et DNOI.** Le [prototype isolé](syme-field-repair.patch) distingue le premier choix d’une série et les preuves de couleur disponibles pour chaque clic. Vérifier sur [SYME A26, A31 et A71](syme-native-review-e88dfd.json) qu’une couleur établie pour la première étape ne soit pas attribuée aux autres. Conserver en A27 la source restée intacte et distinguer, en A78, la correspondance des trois sources et l’effet encore inconnu sur le vert. Appliquer le patch sur une branche d’essai commune, rejouer les deux jeux depuis L1 et contrôler les préfixes avant d’envisager une admission.
- **TN36 A50 et A98.** Les deux formulations confondent le changement de contour bleu autour du bouton et le mouvement de la pièce. À A98, distinguer la colonne 36 du témoin du niveau précédent de la colonne 16 du geste courant. Vérifier les deux boutons, le contour et la pièce séparément. Pour [A138](tn36-native-review-e88dfd.json), mesurer l’arrivée à l’image 7 avant de citer le score.
- **WEAV.** [Les images des trois fins de colonne et du niveau 3](weav-centers-e88dfd.json.gz) montrent que les neuf centres peuvent correspondre tant que le jeu reste ouvert. A16, A19, A23 et A75 l’illustrent. A27 et A79 confirment aussi le gain de niveau. À A199, distinguer l’arrivée de la colonne, la teinte du centre, les seize correspondances simultanées et le score officiel.

## WEAV · série 08 après la PR #319

Au contrôle de main `8ba33093`, le composeur du choix `choice-crossing-step.ts` du lot est absent. Pour le rapprochement, conserver les changements de main sur les autres producteurs et réintégrer le choix de la ligne avec sa preuve de sélection de `46096e1e`. Dans le registre des constats physiques de main, brancher le lecteur et le composeur de `sic.crossing-return.v1` sur les familles concernées en conservant les deux références et la vérification de l’image terminale. Ne pas remplacer le fichier partagé de main par celui du lot. Vérifier dans le viewer les paires A16–17, A19–20, A23–24, A75–76 et les fins A27, A79 et A199. Le clic peut recouvrir une couleur qui était conforme juste avant.

## TN36 · préparations et bordures

Les trois producteurs partagés de sélection ont les mêmes blobs sur main `8ba33093` et le lot avant 09. La mesure des contours demande deux anneaux disjoints entourant chacun un symbole. Le retour vérifie séparément leur permutation de couleurs et les deux intérieurs. Une pièce pleine ne suffit pas. La démonstration peut faire bouger un autre sujet. Conserver ce cas lors de la reprise SS01. Pour les programmes, reporter le producteur de 07 avec les ajouts de 09. Raccorder les mesures `sic.program-return.v1` sans écraser le routage des observations de main. Les commandes et leurs critères de sélection restent inchangés.

## SYME et DNOI · écart de la PR #319

Le producteur de départ est identique (blob `10c4cfbd`). Le composeur spatial de main tient déjà compte des coordonnées humaines de DNOI. La variante du lot conserve ces repères, les preuves propres à chaque couleur et les contrôles de la zone extérieure. À la reprise, conserver les autres travaux du composeur de main et contrôler dans le viewer les coordonnées affichées à partir de 1. Ainsi, les points bruts (16,30) et (44,26) de SYME A27 se lisent (17,31) et (45,27). DNOI reste un témoin extérieur aux 21 jeux et aux sommes éditoriales.

## Retours et cibles · préparation 11

Le producteur des essais préparés reçoit les corrections du contour (09) et de la marche de deux pièces (11). Conserver les deux témoins. L’ancienne erreur de test du contact final est reproductible sur le texte de main et sur le lot avant 11. L’assertion actualisée vérifie le dernier pas projeté et l’absence de confirmation physique du contact. Le texte en production n’a pas changé.

Pour POLA, autoriser les sens de rotation dans le type de l’adverbe de manière. Le lecteur de retour refuse le passage de plusieurs pièces sur la même cible, l’occupation interrompue et la validation sans image probante. Dans STCK, le retrait de la dernière couche et le retour de la pile contrôlée peuvent relever de deux images distinctes. Porter les mesures des deux familles dans le routage des observations de main, en conservant les preuves du choix initial et des retours de la commande courante.

## 10 décembre · Sources 09 et 10

Les deux formes de continuité ont des implications différentes pour le texte. Sur TN36 A124 et A132 la pièce reste sur le relais, le programme reste disponible et le trajet suivant commence à cet endroit. Sur SYME A27, A31, A71 et sur dix continuations de DNOI, les preuves qui justifiaient le plan sont figées à sa création. Le joueur vient de voir un retour intermédiaire de plus. Dater le décompte avant le premier geste du plan, conserver l’identité du clic de chaque preuve et différencier une prévision d’un changement vérifié. Le témoin couvre 59 gestes, sans décision d’admission pour l’autre lot. Voir les [mesures physiques](verify-repairs-10.py) et [les 16 Why retenus en orange](series-10-SYME-review.json).

Les deux contrôles de sélection de TN36 montrent les deux symboles immobiles et les contours inversés. Une projection commune de déplacement ne doit pas identifier le composant mobile d’après la seule couleur du contour. Les essais A50 et A98 gardent leur Why en orange. Les preuves de contrôle et de retour sont séparées dans [la revue TN36](series-09-TN36-review.json).

## Série 12 · Clics, teintes et preuves physiques

Les noms de teintes claires sont précisés uniquement si le terme demande de distinguer la nuance visible. La palette numérique, les rôles et les noms des clauses antérieures restent intacts. Une animation passagère interdit le résumé de clic sans effet visible. Pour un contact, attester séparément la position des deux motifs puis les images de disparition. Pour les combinaisons, compter les centres visibles et la surface dans le cadre de réception séparément. La présence de couleurs autour d’un récepteur ne permet pas de localiser les pièces superposées. Contrôler ces cas sur les producteurs des autres lots avant toute reprise commune.

## Série 11 · Mesures qui ne sont pas interchangeables

Les observations doivent distinguer les pixels hors silhouettes et les pixels hors cases (SS01 A444), une occupation fugitive et un maintien sur plusieurs images (POLA A38 et A40), les couches encore visibles et les couches réellement retirées (STCK A50). Les preuves de chaque retour sont indexées dans [le manifeste 11](series-11-manifest.json). Le passage au départ après A279 est une récupération comptabilisée. Aucun de ces constats ne doit apparaître dans le choix antérieur.

## Série 13 · Portée temporelle et consigne mesurée

Le complément temporel du composeur borne les essais cités par une continuation à ceux connus avant le plan. La clause conserve le même jeu de preuves indépendantes et l’identité de la couleur. Le nouveau repère de commutateur est numéroté à partir de 1 depuis le haut de la colonne contrôlée. Son numéro et son activation voulue viennent du même mot mesuré que le trajet. La grammaire de l’état inactif exige de confronter les deux images pour affirmer un changement. Le témoin DNOI reste exclu des propositions du lot.

## Revues 12 et 13

Le repère temporel résout les 16 réserves de la première revue de SYME. Refaire le contrôle des 392 images avec le script de réparation et l’argument 13. Les comptes sont bornés au début du plan dans les 32 continuations des deux jeux. Les seules preuves indépendantes demeurent celles dont le retour est déjà établi au moment du choix. Pour les essais de clic, la même exigence d’explication locale ou distante vaut pour toutes les teintes. La revue [SMLP 12](series-12-SMLP-review.json) maintient en orange 18 Why de plus pour ce motif. Les revues demeurent des propositions sans effet sur le registre global.

## Série 14 · Projections et retours

Un état prédit sur le plateau stabilisé laisse ouverte l’occupation intermédiaire. Le choix peut citer un franchissement prévu à partir de deux positions sur le même axe. L’Observed ne peut lui attribuer une durée qu’après lecture des images. Un saut de deux cases invalide l’hypothèse de vacance continue. Préserver le témoin négatif de POLA A23. Pour les clics de comparaison, indiquer ce qui peut répondre sous le clic et ce qui peut changer ailleurs, indépendamment du départage par la taille ou l’ordre de test.

## Série 15 · Effet immédiat d’une combinaison

Un choix de rapprochement n’établit pas que la fusion sera terminée au prochain clic. Les contrôles de préparation, de fusion, de conservation des motifs et d’entrée dans une boîte de réception restent distincts. Le motif rose supplémentaire d’A97 est recherché sur toutes les images par son empreinte et sa position, indépendamment du contrôle des deux motifs sélectionnés.

## 14 · Limites de la comparaison par champ

Les réglages de SMLP perdent le nombre de pauses même quand le motif du clic précédent est devenu plus clair. Le lecteur ne devrait pas avoir à recomposer ce nombre en remontant la chronologie. Pour les objets qui changent de place, le repère qui reste occupé peut avoir changé d’occupant, comme en POLA A38. Préciser la provenance de la nouvelle pièce si l’identité est confirmée. Une mention du retour doit être datée à la première image qui la prouve.

Les nombres d’actions relues et de moments décisifs doivent rester séparés. Le [recalcul](decisive-coverage.json) traite les premières variantes, bornes des niveaux, reprises et contradictions sur le rejeu entier. Il ne donne aucun droit d’admission.

## 15 · L’état initial détermine le verbe

Le [rejeu SU15](series-15-SU15-review.json) montre un carré déjà entièrement à l’intérieur de sa zone avant A107. Une attente d’entrée demande de vérifier l’état de départ. Une couverture partielle demande de préciser quelle partie reste dehors. Si deux objets de même couleur peuvent se déplacer, une référence au seul mobile ne permet pas de les distinguer. Le repère doit venir de l’objet choisi avant le geste.

## 16 · Attentes avant le mouvement et pluriel anglais

Le contrôle d’un déplacement vers une position de contact exige une preuve de contact déjà disponible. La destination du marcheur, celle de l’objet poussé et la case de la pièce qui reste immobile sont des repères distincts. Une sélection échange la marque et laisse les deux pièces en place. Le transport par la commande de transfert laisse l’acteur sur place.

Le raccord de `choice-prepared-rationale.ts` est limité à deux appels de `preparedContactCheck` et un import. Il demande un précédent dans les preuves et écarte les expériences `test_contact`. Les deux états archivés de SC25 A152 restent hors du cas. La non-régression de CASC A67–68 repose sur le contrat de `shortest_contact` et un contre-exemple synthétique. Rapprocher ces appels avec les lots 4 et 5 et relire les reçus courants de CASC avant admission commune. Conserver les raccords existants de chaque branche.

Pour le transport de SS05, l’identité des pièces vient de leur trajet. Deux pièces peuvent avancer en chaîne et n’occuper qu’une seule nouvelle case au total. Pour les instructions de TN36, compter les commutateurs depuis le haut de la colonne. La démonstration doit préserver la pièce principale. Ajouter au dictionnaire commun le pluriel irrégulier `switches` pour `switch`, notamment pour TN36 A128 et A129. Cette correction ne qualifie pas le motif du choix. Les ajouts propres à la grammaire des autres lots restent à conserver.

### Résultats du gel a6e4699b

Le [rapprochement 16](review-progress.json) confirme la stabilité des champs Observed et des parcours. Le pluriel anglais de TN36 a été corrigé sur deux Why qui restent incomplets. Sur SS01, conserver les réserves de A376 et des 23 marches ambiguës, dont A435–437. Les A438–440 situent indépendamment l’objet, la pièce qui le pousse et la pièce qui reste en arrière. Les 975 décisions et le reset sont distincts. Le run 48617406350 ne couvre pas les scénarios de CASC et de SC25 des autres lots. Sur les versions déjà intégrées, rapprocher le lexique et les deux points d’appel avec les producteurs existants avant le contrôle commun.

## Série 17 · Contrôles partagés

Le [dossier de comparaison](series-17.md) distingue une mesure de silhouette et le contrôle de la marche. Un écart entre centres peut rester dans la case. Une sélection exige deux marques échangées sans translation. Une poussée exige la forme aux deux destinations et une troisième pièce immobile. La paire de SS05 est suivie à chaque image, même quand un mobile prend la place de l’autre. Le résultat du contact est disponible à A139. Seule la décision suivante dispose de la route de treize commandes.

Les deux appels de contrôle de contact partagent le même calcul avant le geste. Il requiert un contact antérieur et laisse de côté les expériences test_contact. Conserver les producteurs et le rendu de main, notamment measuredFinding. Garder le pluriel switches. Contrôler CASC A67–68, SC25 A152–153 et les deux blancs de SS01 A37. La revue de ces témoins n’autorise aucune admission supplémentaire.

### Rapprochement des sources de la PR 320

Le catalogue historique du lot référençait encore `choice-route-rationales.ts` de la branche du lot, SHA-256 `892d837b0c251528bcba662aff78e4683d29386fccd05d7cb99fede203d716c3`. Main sépare le producteur de chargement et a enrichi les choix de parcours. Le corps de `contactChoiceRationale` est identique octet par octet sur les deux versions, SHA-256 `322432e63d46bb72caf7789f5288eb591342bf8bc0d535bdb36908fd408aad56`. Le producteur de déviation dans `periodic-relay-dependency.ts` et les cinq autres empreintes sont inchangés. Le catalogue de vérification pointe désormais sur le fichier complet de main, SHA-256 `2e910fbb020a00e4b4094c1da82dfc5997ae3b1b7700599a545eaf587a82fba1`. Les 58 verdicts historiques et les contrôles de preuve sont conservés.
