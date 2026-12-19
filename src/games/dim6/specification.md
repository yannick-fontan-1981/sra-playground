# Dimensions VI — DIM6 : plaques et portes

Fiche reliée à la [spécification commune ARC-AGI-3](../../../docs/creation-jeux-arc-agi-3.md). Jeu expérimental indépendant, issu de la démo DIM6 fournie par Yannick.

## Plateau et rôles

Image native 64 × 64, palette ARC à 16 couleurs, grille 7 × 9 de cellules 7 × 7 à l'origine (14, 1). Les règles de couleur sont propres à chaque curseur ; aucun sol commun. La permutation des couleurs est déterministe à partir d'une graine conservée durant toute la partie. Chaque curseur dispose d'au moins deux caisses physiques et les surfaces initiales de sol (visibles et sous caisses) diffèrent de deux cases au maximum. Le plateau ne comporte aucun texte.

Le curseur au centre de la légende pousse une seule caisse ; celui à droite tire une seule caisse derrière lui. Une action impossible est refusée intégralement. Un corps compatible peut servir de sol à un autre curseur ou à une caisse ; un porteur chargé reste immobilisé. Deux couches au maximum.

## Plaques et portes

Une plaque est pressée si elle est occupée par un curseur ou une caisse. Toutes les plaques de la même couleur doivent être occupées simultanément pour ouvrir toutes les portes liées. Les couleurs de mécanisme sont distinctes des sols, curseurs et caisses. Une porte ouverte expose son sol, qui reste soumis aux règles de dimension ; une porte fermée refuse l'arrivée d'un curseur ou d'une caisse. L'ouverture est évaluée sur l'état résultant du déplacement : quitter la dernière plaque pour entrer dans la porte ne fonctionne pas. La porte se referme sans consommer de geste supplémentaire.

## Progression

Les huit niveaux fournis sont conservés : Le passage prêté, Tirer sur l'autre, À tour de rôle, Le relais, La frontière, La ronde, L'anneau des retours et Les deux fils. Ils combinent appuis vivants, traction, pression maintenue et coopération de deux à cinq curseurs. Les objectifs simples désignent un curseur, les X encadrés une caisse ; toutes les cibles doivent être satisfaites ensemble. Une caisse sur cible porte un carré blanc de 3 × 3. Les portes n'ont pas à rester ouvertes à la victoire.

Actions 1–4 : directions haut, bas, gauche, droite ; 5 : sélectionner le prochain curseur ; 6 : sélectionner par clic ; 7 : annuler. Réinitialisation et reprise complète via le lecteur. Le moteur produit les images intermédiaires, les délais et l'image finale stable (dernier délai zéro), gère la progression automatique et la victoire finale. Le mode pratique isole le niveau choisi. La démo autonome est conservée séparément : ses instructions textuelles ne sont pas exposées au lecteur natif ni à SIC.

## Livraison

Vérifications ciblées : classification de l'ajout isolé, compilation, catégorie Experimental et chargement initial natif. Aucune campagne de résolution.
