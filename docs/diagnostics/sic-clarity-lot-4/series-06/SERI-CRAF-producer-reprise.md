# SERI / CRAF — corrections propres, en attente du rejeu L1

Base source vérifiée : branche `codex/sic-clarity-lot-4`, producteurs inchangés depuis `822f7bb72ed008baf0704e9d6761283b1546147c`. Le SHA du gel de ces corrections sera ajouté par le commit parent. Aucun ref modifié par l’agent.

## Propriété et périmètre

Le comptage des 109 compacts F trouve 21 actions `patterns.unique_compatible_option`, toutes SERI ; 106 actions `symbols.*`, toutes CRAF. `visual-pattern.ts` utilise désormais un module propre, tandis que `fallback-projections.ts` conserve l’ancien helper de `choice-family-rationales.ts`. Les deux appels de `symbol-contribution.ts` utilisent le module propre CRAF. Aucun moteur de choix, recherche, classement, commande, retour natif, producteur public-input ou rendu commun n’est modifié.

Le contrôle de propriété a aussi trouvé **109 actions SKBN +1 action SK48 L2 A52** dans `transport-contact.*`. Ce producteur reste inchangé ; les cas SKBN sont remis à l’intégration commune, sans aiguillage par jeu.

## Corrections SERI

`choice-visual-pattern.ts` utilise les lois retenues par `explainVisual`, sans nouvelle recherche de modèle. Il reconnaît `law: finite_cyclic_value` pour la couleur, conserve les phases et les témoins `support_ranks`, et les rattache aux boîtes des cartes du layout réellement choisi. Il distingue rotation horaire, antihoraire et demi-tour. Largeur et hauteur sont séparées ; leurs prévisions utilisent `featureValue`, l’évaluateur déjà employé par la source. Les comptages indépendants et les lois imbriquées contour/remplissage sont conservés. Le Check nomme le véritable espace manquant et l’option choisie, puis demande que les autres cartes restent identiques, conformément à `fillsTarget`.

Exemple A1, ancien composé : “The shape stays unchanged among the visible cards and 1 of 3 cards fits the measured pattern.” Le nouveau candidat ajoute le cycle de couleur de deux cartes et le témoin de même phase. Les coordonnées des tests unitaires sont explicitement synthétiques ; les coordonnées définitives doivent venir du nouveau reçu L1, pas de cette fixture.

A4 garde désormais le sens horaire. A12 prédit séparément largeur et hauteur de trois pixels, sous les lois bornées retenues. A20 garde la progression bleue `start=0, step=1` et jaune `start=6, step=-1`, donnant respectivement cinq et une pièces au rang manquant.

## Corrections CRAF

`choice-symbol-contribution.ts` sépare la valeur du pixel cliqué, celle du symbole sous l’unique contour serré de sélection et celle du job transféré. La mesure guidée réutilise le même objet `FrameGrid` et le même filtre de contour déjà consommés par `measureDiagramCandidate`; la géométrie est en cache. Une sélection absente ou ambiguë ne devient jamais la couleur du fond de l’emplacement. La preuve de la sélection est liée à l’observation courante. Le clic d’activation n’est plus utilisé comme couleur du produit.

Exemple exact A2 sur le tableau F : l’ancien candidat nommait un “selected black symbol”, en lisant la case vide de valeur5. Le nouveau candidat est : “The slot of the operand at pixel (47, 15) requires the selected yellow symbol at pixel (5, 12) to test the indicated operation.” Le Check demande l’apparition du jaune dans cet emplacement et la disparition du contour. Le symbole jaune vaut11 ; sa boîte et son centre appartiennent à l’unique contour de sélection. A4 conserve de même le bleu9 ; A7 le vert14 ; A9 le cyan10, en gardant le fond4 des requêtes creuses comme un fait distinct.

A94 conserve les deux sorties bleues du job : “1 pink symbol matches the input of the visible recipe. The operation at pixel (53, 22) may produce 2 blue symbols. 2 blue symbols do not match the open requests.” Le Check conserve cette multiplicité. Les produits restent une prévision avant le retour.

Le planificateur ne retient pas le chemin complet après le premier job. Aucun consommateur ultérieur précis n’a été inventé pour A91/A94/A99 ; la relation à la recette suivante reste un cas ouvert. Le nouveau candidat conserve le job exact et l’absence de correspondance directe avec une requête lorsqu’`intermediate` le prouve. Le texte reste à qualifier sur la trace.

## Validation effectuée

28 tests passent : 8 nouveaux tests SERI, 6 nouveaux tests CRAF et 14 tests existants du helper commun. Les fixtures retiennent les 21 ensembles de lois SERI et neuf tableaux/jobs natifs CRAF, avec SHA source et localisateurs de preuve. Les tests couvrent changement causal de direction, phase et coordonnées, lois différentes en largeur/hauteur, comptages opposés, couleur sélectionnée contre fond cliqué, sélection ambiguë, valeur transférée incompatible et multiplicité des produits. Ils vérifient la capture des certificats et ne modifient pas les commandes des fixtures.

Le journal est conservé dans l’artefact `SERI-CRAF-producer-tests.log`. Le typecheck local n’a pas terminé : première tentative tuée avec code137 ; tentative bornée à384Mo arrêtée avec code134 et diagnostic explicite de mémoire épuisée. Le typecheck du SHA gelé reste une porte GHA requise. Ces échecs d’environnement ne sont pas comptés comme une validation TypeScript.

Aucune note de qualité ni admission blanche mise à jour à partir de tests unitaires. Les notes historiques SERI2,3/54actions et CRAF1,5/63actions conservent leur périmètre. Observed n’est pas modifié.

## Prochaine action exacte

Intégrer les huit fichiers du manifeste dans le gel de branche, avec CN04 dès remise de son producteur. Exécuter le typecheck, les deux nouveaux fichiers de tests et les tests communs, puis rejouer SERI et CRAF depuis L1. Comparer commandes, budgets, préfixes, niveaux, retours et empreintes au reçu F. Relire les nouveaux Why/Check/Observed séparément, avec les coordonnées issues du nouveau reçu.

Dans Playground, ouvrir SERI globales A1, A4, A11–A12, A16, A18, A20 et A29 ; CRAF L1 A1→A2→A3→A4, A6→A7, A8→A9 puis L6 globales A91, A94, A99, A104→A106. Ces numéros doivent rester identiques après comparaison du parcours. Les anciennes formulations sont conservées en orange jusqu’à la qualification de chaque champ au nouveau SHA.

## Cas communs rencontrés et contournés sans mutation commune

Le rendu d’une liste contenant un seul terme pluriel traite cette liste comme singulière : un AST liste contenant `2 blue symbols` produisait “2 blue symbols appears”. Le producteur retourne directement le terme lorsqu’il n’y a qu’une couleur. Test commun proposé : liste singleton contenant un comptage pluriel, singleton nominal pluriel et liste de plusieurs termes ; l’accord doit suivre le contenu réel.

Le comptage négatif `-1` se pluralise en “-1 pieces”. Le producteur exprime la diminution avec `reduce` et une grandeur positive. Test commun proposé pour les grandeurs négatives seulement si la grammaire les conserve comme quantités affichables.
