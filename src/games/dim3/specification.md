# Dimensions III — DIM3 : îlots et appuis

Fiche de jeu reliée à la [spécification commune ARC-AGI-3](../../../docs/creation-jeux-arc-agi-3.md).

## Objectif du jeu

DIM3 reprend le rangement de caisses et les changements de rôle des couleurs de DIM2. Il supprime les sols communs et ajoute l'appui sur les corps des autres curseurs. Les puzzles combinent une préparation des passages avec l'ordre de rangement des caisses. Le jeu est intégré dans la catégorie Experimental de SRA-Playground. Le HTML autonome de la démo approuvée est conservé séparément dans `demo.html`.

## Image et couleurs

Le moteur fournit une image indexée de 64 × 64 pixels. La grille occupe 10 colonnes et 12 lignes de cellules de 5 × 5 pixels, à l'origine (14, 1). L'image native ne contient aucun texte. Les informations explicatives, titres et boutons sont dans la page de démonstration, en dehors du plateau.

La palette ARC contient exactement :

`#FFFFFF`, `#CCCCCC`, `#999999`, `#666666`, `#333333`, `#000000`, `#E53AA3`, `#FF7BCC`, `#F93C31`, `#1E93FF`, `#88D8F1`, `#FFDC00`, `#FF851B`, `#921231`, `#4FCC30`, `#A356D6`.

Le noir est réservé au fond et au mur universel, le blanc aux marqueurs et retours d'action. Les quatorze autres couleurs sont attribuées aux jetons sémantiques par une permutation. Une nouvelle graine change les associations visuelles, pas la géométrie ni les possibilités du niveau. La graine est conservée lors des reprises et changements de niveau.

Les légendes à gauche utilisent des cellules de référence 4 × 4. Pour chaque curseur : les murs sont à gauche, les caisses à droite et les sols sous sa couleur. Une, deux ou quatre possibilités occupent des bandes alignées ; quatre couleurs ne sont jamais disposées en quadrants. Les huit barres inférieures montrent les ateliers terminés.

## Sols exclusifs et rôles de couleur

Chaque curseur définit trois listes disjointes : murs, sols et caisses. Sa propre couleur ne figure pas dans ses listes. Une liste comporte une, deux ou quatre couleurs. Les couleurs non associées bloquent.

DIM3 impose également une propriété globale : les ensembles de sols de deux curseurs quelconques sont disjoints. Le chargement refuse un niveau qui ne respecte pas cette règle. Il n'existe donc pas de couleur de sol neutre utilisable par plusieurs curseurs.

La même couleur garde des fonctions différentes selon la dimension sélectionnée. Une surface peut être un mur dans une dimension et un sol dans une autre ; une caisse manipulée par un curseur peut être parcourue par un autre. Une case de couleur reconnue comme caisse peut être poussée si sa destination est un sol compatible. Un corps occupant cette case protège la tuile contre la poussée.

Les cibles sont des marques. Elles ne rendent jamais un terrain incompatible traversable. Le curseur doit pouvoir atteindre la case en respectant son terrain ou en prenant appui sur un autre curseur.

## Appuis vivants

Le corps d'un curseur est un sol pour un autre exactement lorsque sa couleur figure dans les sols de ce dernier. Il peut alors remplacer une surface autrement infranchissable : le curseur passager entre sur sa cellule et peut en sortir dans toute direction autorisée.

Le porteur accueille un seul passager ou une seule caisse. Il est immobilisé tant que cet élément repose sur lui. Aucun passager n'est emporté automatiquement et il n'existe pas de chaîne de porteurs. Quitter un appui libère immédiatement son déplacement.

Un curseur sur un appui peut pousser une caisse voisine. La caisse peut également être poussée sur un porteur compatible et libre. Pour la retirer, le curseur qui pousse doit pouvoir occuper sa position de départ, y compris en prenant lui-même appui sur le porteur découvert. Une poussée est refusée si son origine laisserait le pousseur sans surface compatible.

Les couches de terrain conservent l'interprétation de DIM2. Un porteur peut se tenir sur une tuile qui vaut caisse dans une autre dimension, lorsque cette tuile est un sol pour lui. Son corps protège cette tuile. La limite des appuis concerne les éléments portés et interdit les chaînes de curseurs ; elle ne transforme pas le terrain en un type universel d'objet.

Deux curseurs sur la même cellule restent reconnaissables : la couleur du porteur forme un anneau, celle du passager une croix intérieure. Un point blanc indique la sélection. Lorsqu'on sélectionne le porteur, le point blanc se place sur son bord pour ne pas effacer la couleur du passager.

## Poussées et objectifs

On pousse une caisse d'une cellule à la fois, sans traction ni poussée en chaîne. Le curseur avance sur la cellule libérée. Les couches de couleur recouvertes sont conservées afin qu'elles réapparaissent quand la caisse repart. Le terrain sous un porteur est restauré sans être remplacé par le sol du pousseur.

Les objectifs sont indépendants et facultatifs pour chaque élément. Un niveau peut demander des caisses, des curseurs ou un mélange. Les caisses de même couleur sont interchangeables. Un sol nu de la bonne couleur ne suffit pas à remplir un objectif de caisse : il faut une couche de caisse. Un curseur situé au-dessus de cette caisse empêche la validation ; un porteur situé sous la caisse ne l'empêche pas.

Les objectifs de curseurs ont un X simple. Les objectifs de caisses ont un X encadré. Une caisse arrivée montre un carré blanc central de 3 × 3 pixels ; un curseur arrivé a des coins blancs. Tous les objectifs doivent être remplis simultanément. Les objets arrivés restent mobiles. Aucune protection automatique ne corrige les impasses Sokoban créées par une mauvaise poussée.

## Commandes, animation et progression

| Action | Effet |
| --- | --- |
| ACTION1 | Haut |
| ACTION2 | Bas |
| ACTION3 | Gauche |
| ACTION4 | Droite |
| ACTION5 | Curseur suivant |
| ACTION6 | Sélection par coordonnées de pixels, ou par sa légende |
| ACTION7 | Annulation |
| ACTION0 | Reprise de la salle |

Un mouvement produit deux images intermédiaires, à 2 et 4 pixels, puis la position d'arrivée à 5 pixels. Les durées sont 40, 40 et 0 ms ; le mouvement dure donc 80 ms. Le clignotement de la légende désigne le sol parcouru, la caisse poussée ou le mur rencontré. Lorsqu'un corps sert de sol, le clignotement porte sur sa couleur dans la liste des sols. Les refus restent réversibles et n'ajoutent pas d'état à l'historique d'annulation.

En campagne, la réussite crédite un atelier puis ouvre automatiquement le suivant, après une courte pause d'arrivée. Après le huitième, le moteur émet WIN ; le plateau natif conserve les cibles remplies et les huit barres de progression. La démo autonome ajoute son écran de victoire hors du plateau. En exploration, une salle réussie émet WIN sans changer de salle. Z restaure aussi l'état précédent après WIN ou après une transition, avec ses supports et ses crédits.

## Vérification de conception

Chaque carte possède un parcours constructif conservé dans les sources d'auteur. Les auteurs le résolvent avec la transition du moteur DIM3 et consignent les poussées et prises d'appui réellement rencontrées. Les témoins sont retirés du HTML destiné au joueur.

Les contrôles ciblés du moteur portent sur les sols exclusifs, les appuis, les collisions, le dépôt et le retrait d'une caisse, la protection du terrain, les objectifs, les retours d'action et les reprises. Ils concernent la conception de cette démo. Ils ne lancent aucune campagne SIC ni aucune régression du catalogue SRA.

## Adaptateur natif du Playground

Le moteur et le rendu proviennent sans modification de la démo DIM3-01 approuvée. Les huit cartes natives conservent leur géométrie, leurs règles de couleurs, leurs couches et leurs objectifs. Les titres, indices et parcours témoins des données d’auteur ne sont pas importés dans le moteur natif du lecteur.

L’adaptateur ne transmet que les images, les durées, la palette ARC, les actions disponibles, les droits d’annulation et de sélection de niveau, l’état officiel et la progression. Les coordonnées d’objets, rôles de couleurs, relations de portage, diagnostics internes et solutions ne sont pas exposés à l’agent. La géométrie générale indique une grille de 10 × 12 cellules de 5 × 5 pixels, à l’origine (14, 1). Le lecteur utilise `framesOnly: true`.

Un nouveau chargement choisit une permutation de palette. La reprise, l’annulation et la sélection d’un niveau conservent cette permutation. Un chargement au niveau 1 lance la campagne ; une ouverture directe d’un niveau supérieur lance son exploration. Les contrôles généraux appellent les opérations de reprise et de redémarrage du moteur.

L’intégration suit le parcours léger défini par `AGENTS.md` : compilation, inscription Experimental et ouverture native initiale. Les vérifications de conception de la démo ne sont pas relancées en campagne lors de la fusion et de la publication.
