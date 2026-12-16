# DIM2 — Entrepôts dimensionnels

DIM2 est un jeu expérimental de rangement de caisses combinant les changements de rôle de couleur de Dimensions avec les contraintes de poussée de Sokoban. Cette intégration reprend les huit dispositions et le moteur approuvés de la démo DIM2-01, selon la [spécification commune de création de jeux ARC-AGI-3](../../../docs/creation-jeux-arc-agi-3.md). Cette fiche décrit le contrat du moteur ; elle n'est pas un tutoriel affiché sur le plateau.

## Image native et palette

Le moteur produit des images indexées de 64 × 64 pixels. La grille contient 10 colonnes et 12 lignes, avec des cellules de 5 × 5 pixels à l'origine `(14, 1)`. Elle occupe les pixels 14 à 63 horizontalement et 1 à 60 verticalement. Aucun texte ni numéro n'est dessiné dans l'image native.

La palette et ses indices sont les seize couleurs ARC-AGI-3 :

`#FFFFFF`, `#CCCCCC`, `#999999`, `#666666`, `#333333`, `#000000`, `#E53AA3`, `#FF7BCC`, `#F93C31`, `#1E93FF`, `#88D8F1`, `#FFDC00`, `#FF851B`, `#921231`, `#4FCC30`, `#A356D6`.

Le noir, indice 5, représente le fond et le mur universel. Le blanc, indice 0, sert à la sélection, aux destinations et aux clignotements. Les quatorze autres indices sont affectés aux jetons sémantiques par une permutation issue d'une graine. Le backend choisit cette graine au chargement ; elle reste inchangée pendant la campagne, la sélection de niveau, l'annulation, le reset et le restart. Les RGB, la géométrie et les règles restent fixes.

Chaque niveau comporte deux à cinq curseurs de couleurs distinctes. Chaque curseur possède trois listes disjointes de une, deux ou quatre couleurs : murs, sols et caisses. Sa propre couleur n'appartient pas à ses listes ; la couleur d'un autre curseur peut notamment être un sol secondaire. Une carte de correspondance géométrique représente ces associations à gauche de la grille, selon la disposition demandée pour Dimensions.

Les cartes de légende mesurent 12 × 8 pixels, aux ordonnées `1 + 9*i`. Leurs cellules de référence mesurent 4 × 4 pixels. Les murs occupent la région gauche de 4 × 8 ; le curseur le carré central supérieur de 4 × 4 ; les caisses la région droite de 4 × 4 ; les sols la région inférieure de 8 × 4. Les alternatives sont disposées en bandes verticales pour les murs et caisses, horizontales pour les sols. Quatre couleurs utilisent quatre bandes d'un pixel ; elles ne sont jamais réparties en quadrants.

Le curseur sélectionné porte un point blanc central et sa carte une marque blanche. Son corps est une forme de 5 × 5 aux coins tronqués. Une case reconnue comme caisse dans la dimension active porte quatre encoches internes ; lorsqu'elle devient un sol pour un autre curseur, elle est affichée comme une surface plate.

Huit barres de neuf pixels, aux abscisses 2 à 10 et aux ordonnées 47, 49, …, 61, montrent les crédits de niveau. Une barre devient verte après la réussite correspondante. Une marque blanche indique la salle courante tant qu'elle n'est pas créditée. Les barres ne recouvrent ni le plateau ni les légendes.

## Déplacement et poussée

Le premier curseur est sélectionné au chargement. Un déplacement orthogonal vers une couleur de sol déplace son corps d'une cellule. Les couleurs de mur, les couleurs non associées, le noir et les bords de grille bloquent. Les corps des curseurs sont des obstacles physiques, quelle que soit l'interprétation de leur couleur ailleurs sur le plateau.

Une case classée comme caisse peut être poussée d'une cellule si la case suivante est un sol compatible libre de curseur. Il n'y a ni tirage ni poussée en chaîne de plusieurs cases classées comme caisses. On ne pousse pas un curseur, et on ne pousse pas une case occupée par un curseur qui la traverse depuis une autre dimension.

Les tuiles sont des couleurs avec une pile de couches sous-jacentes. Les caisses initiales portent explicitement un sol dans `underlays`. Une tuile poussée conserve sa couleur et mémorise la couleur et les couches qu'elle recouvre à destination. À sa position de départ, la première couche mémorisée réapparaît lorsqu'elle constitue un sol pour le curseur qui pousse ; sinon le premier sol de ce curseur est utilisé. Les couches restantes sont conservées. La règle garde un sol compatible sous la caisse tout en conservant l'interprétation de la couleur selon la dimension.

Une couleur peut ainsi être une caisse pour un curseur, un sol pour un autre et un obstacle pour un troisième. Une zone de sol peut porter la couleur d'un autre curseur sans rendre le corps de ce curseur traversable.

## Cibles de curseurs et de caisses

Un curseur peut avoir une cible ou n'en avoir aucune. Le niveau contient également des cibles de caisses par couleur. Il existe au moins un objectif total ; les positions de cibles sont distinctes.

Une cible de curseur est un X de la couleur du curseur sur une cellule blanche de 5 × 5 pixels. Une cible de caisse est un X intérieur de 3 × 3 entouré d'un cadre de la couleur recherchée. Les deux silhouettes restent distinctes lorsque la même palette est réaffectée par une autre graine.

Une cible de curseur est remplie uniquement par ce curseur. Une cible de caisse est remplie lorsque sa case porte la bonne couleur sur une couche de caisse et qu'aucun curseur ne se tient dessus. Le sol nu de la bonne couleur ne suffit pas ; les caisses de même couleur sont interchangeables. Un curseur arrivé porte quatre coins blancs. Une caisse arrivée montre un carré blanc central de 3 × 3 pixels.

Les cibles sont des marques fixes et non des objets poussables. Une tuile transportée peut recouvrir une cible ; sa marque réapparaît lorsque la tuile est retirée. Une cible propre découverte est accessible à son curseur, mais une caisse la recouvrant reste soumise à sa couleur et aux conditions de poussée. Il n'existe aucun passage automatique à travers une caisse sur sa cible.

Toutes les cibles doivent être remplies simultanément. Les caisses supplémentaires et les curseurs sans cible n'ajoutent aucune obligation de position finale. Les objets arrivés restent mobiles. Une livraison trop tôt peut donc fermer un accès utile, et une caisse sans cible peut devoir être déplacée ou garée ailleurs.

## Les huit dispositions

Le premier entrepôt présente ensemble une livraison de caisse, une destination de curseur, une caisse sans cible qui obstrue l'unique passage et un sol secondaire portant la couleur de l'autre curseur. Les deux types de cible sont découverts au départ. Les entrepôts suivants augmentent les familles de caisses et leurs croisements, avec des baies qui se remplissent depuis le fond, des côtés de poussée à préserver et du fret sans destination imposée.

Le quatrième entrepôt comporte uniquement des cibles de caisses. Le dernier comporte cinq curseurs et huit caisses pour deux cibles de curseurs et six cibles de caisses. Les dispositions natives conservent exactement les huit cartes approuvées ; les titres, conseils et parcours constructifs de la démo ne font pas partie des données envoyées au runtime.

## Actions publiques

| Action | Effet |
| --- | --- |
| `ACTION1` | Déplacement du curseur sélectionné vers le haut. |
| `ACTION2` | Déplacement vers le bas. |
| `ACTION3` | Déplacement vers la gauche. |
| `ACTION4` | Déplacement vers la droite. |
| `ACTION5` | Sélection circulaire du curseur suivant. |
| `ACTION6` | Sélection du curseur cliqué ou de sa carte de légende ; coordonnées entières de pixels entre 0 et 63. |
| `ACTION7` | Annulation de la dernière modification enregistrée. |

Un clic sur un espace sans curseur ni légende, ou sur la sélection actuelle, ne modifie pas la partie. Un refus de déplacement ne crée pas d'entrée d'annulation. Une sélection effective est annulable. Le jeu n'impose ni limite de coups ni état d'échec terminal : les blocages locaux conservent la position et laissent disponibles les autres actions, l'annulation et la réinitialisation.

## Animation et retours visuels

Une action se résout complètement avant que le moteur rende la main. Un mouvement produit deux positions intermédiaires à 2 et 4 pixels, puis la position d'arrivée à 5 pixels, avec les durées `[40, 40, 0]` ms. La position de départ est déjà affichée. Ces images n'ajoutent aucune commande.

Le fragment de légende concerné clignote en blanc : sol traversé, caisse poussée ou obstacle rencontré. Pour un rôle possédant plusieurs couleurs, seule la bande correspondante clignote. Une couleur non associée, le noir ou la limite de grille utilisent toute la région mur. Une collision avec un autre curseur est signalée sur le plateau sans lui attribuer un rôle de couleur.

Une action bloquée fournit un clignotement blanc du curseur et de l'obstacle, puis la même image stable, avec les durées `[75, 0]` ms. Après la réussite d'une salle intermédiaire en campagne, l'image d'arrivée et de crédit reste affichée 240 ms, puis le moteur fournit le plateau initial suivant. La dernière durée d'une réponse vaut toujours zéro.

## Campagne, victoire et reprises

Le moteur accorde le crédit lorsque toutes les cibles sont simultanément remplies. En campagne, il charge automatiquement la salle suivante. Après la huitième, il émet l'état officiel `WIN`. En entraînement, la réussite de la salle choisie émet `WIN` sans progression supplémentaire.

Un chargement normal, y compris avec `level=1`, commence une campagne. Un chargement demandé à un niveau supérieur à 1 ouvre un entraînement indépendant. Le contrôle `selectLevel` ouvre toujours un entraînement, y compris pour le niveau 1.

`reset` reprend la salle courante, retire son éventuel crédit et vide son historique. `restart` reprend la campagne au niveau 1 avec crédits, compteurs et historique remis à zéro. La permutation de couleurs est conservée.

L'annulation restaure les tuiles et leurs couches, les positions, la sélection, le niveau, les crédits, les compteurs de déplacements et poussées du parcours et l'état officiel. Elle fonctionne après une transition ou après `WIN`. Les compteurs d'actions envoyées conservent les tentatives et annulations réellement exécutées ; ils ne sont pas transmis comme indices au worker.

## Frontière du backend natif

Le backend annonce `framesOnly: true` dès le chargement. L'image de jeu, les marques d'objectifs, les animations, les huit barres, les crédits et la progression appartiennent au moteur. Le lecteur préserve la dernière image native et n'ajoute ni tutoriel ni solution au plateau.

Le backend publie uniquement le code du jeu, les images, leurs durées, l'état officiel, les actions disponibles, les droits d'annulation et de sélection de niveau, le niveau courant, le nombre de niveaux, les crédits, la palette et la géométrie générale de la grille. Il ne transmet ni positions de curseurs ou d'objectifs, ni listes de rôles, ni compteurs internes d'objectifs, ni sélection interne, ni événements de diagnostic, ni graine, ni permutation, ni témoin de résolution.

`levels.mjs` contient seulement `id`, `grid`, `cursors`, `underlays` et `crateTargets`. La démo HTML approuvée est conservée dans `demo.html` pour les itérations, séparément du backend ; elle n'est pas importée par celui-ci.

## Périmètre de cette intégration

Le moteur et le rendu sont des copies exactes du prototype DIM2-01. La géométrie, les règles de couleurs, les objectifs mixtes, les huit cartes et les durées d'animation restent ceux de la démo approuvée. Les parcours ont été vérifiés pendant la conception du prototype ; ils ne sont pas rejoués pour l'intégration.

Conformément à [AGENTS.md](../../../AGENTS.md) et à la consigne de Yannick, la fusion et la publication utilisent les contrôles ciblés de compilation, d'inscription dans la catégorie expérimentale et d'ouverture initiale. Cette livraison ne lance ni campagne SIC, ni rejeu des huit niveaux, ni régression du catalogue. Le classificateur doit reconnaître le périmètre `new-game` avant le push.
