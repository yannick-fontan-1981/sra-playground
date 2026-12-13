# RS-05 · Construire une hypothèse avant de connaître le rôle

13 décembre 2026. Point de départ expérimental `36fb06237`. Le banc [SS12 à SS25](../rs04/transferts-ss12-25/README.md) a conservé les traces des deux témoins.

SS15 est le cas de développement. Au L1 du témoin F, le geste 6 sélectionne le second acteur. Au geste 7, la commande 4 déplace cet acteur d’une case et une charge située à deux cases dans la même direction. La charge devient un motif alterné sur la bande qui coupe la route (image `3d5c1e43bf663e1b`). Au geste 8 ce motif suit encore l’acteur. Au geste 9 la sélection revient au premier acteur sans avoir testé l’accès. La suite répète des sélections et des déplacements. La garde a accepté le contact. Le raccord de RS-04 exige des rôles vérifiés absents au départ. SIC sait déjà lire un groupe sélectionnable et traiter des déplacements parallèles dans `observed-actor-composition.ts`.

## Prédictions avant modification

- Envisager une translation solidaire quand une commande et une charge proche peuvent produire un mouvement commun. Comparer avec une poussée de contact, la traction, un échange en ligne et la marche indépendante. Un déplacement libre de l’acteur sans mouvement de la charge attendue contredit la liaison à cette distance si sa destination est praticable.
- Une charge devenue appui pourrait rester utilisable et changer de place. Vérifier son occupation, son changement de position et les accès des autres acteurs. Distinguer l’appui posé, l’entrée effective et le crédit. Suspendre la conclusion en cas de retour illisible.
- Déclencher la BCA à partir des relations visibles. Utiliser les hypothèses concurrentes, le coût des gestes et le retour public de l’essai pour choisir la suite. Conserver les preuves par rôle séparément du trajet. Aucun numéro de jeu, couleur absolue, coordonnée fixe, solution ou état interne dans le décideur.

## Mesures

Comparer le pilote et RS-04F en partant du L1, plafond de 240 gestes par niveau. Contrôler le crédit et les images sur le jeu natif. Tester le retrait de l’arbitrage BCA et de la révision par Inner Voice, expliciter les autres contributions. SS13 (eau, autres objets) et SS18 (trois acteurs, passages étroits) sont les deux premiers transferts désignés sur grilles publiques déjà vues. Distinguer toute retouche après essai. Vérifier deux transformations de l’interface et du plateau, une lecture ambiguë et un retour contraire. Aucune variante ne rapporte de crédit officiel. Aucun déploiement de production dans ce banc.
