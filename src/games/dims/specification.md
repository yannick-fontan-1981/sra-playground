# Dimensions — DIMS

DIMS est un jeu expérimental de coopération entre dimensions. Une même couleur peut être un sol, un mur ou une caisse selon le curseur choisi. Cette intégration reprend les neuf dispositions approuvées de la démo DIMS-02 et applique la [spécification commune de création de jeux ARC-AGI-3](../../../docs/creation-jeux-arc-agi-3.md). La présente fiche décrit le contrat du moteur ; elle n'est pas affichée comme tutoriel sur le plateau.

## Image native et associations de couleurs

Le moteur produit des images indexées de 64 × 64 pixels. Le plateau contient 17 colonnes et 21 lignes de cellules de 3 × 3 pixels, à l'origine `(13, 1)`. Il occupe les pixels 13 à 63 horizontalement et 1 à 63 verticalement. Aucun texte ni numéro n'est dessiné dans les images natives.

La palette RGB et ses indices restent ceux d'ARC-AGI-3 :

`#FFFFFF`, `#CCCCCC`, `#999999`, `#666666`, `#333333`, `#000000`, `#E53AA3`, `#FF7BCC`, `#F93C31`, `#1E93FF`, `#88D8F1`, `#FFDC00`, `#FF851B`, `#921231`, `#4FCC30`, `#A356D6`.

Le noir, indice 5, sert de fond et de mur universel. Le blanc, indice 0, est réservé aux marques de sélection, aux destinations et aux clignotements. Les quatorze autres indices sont attribués aux couleurs sémantiques par une permutation déterminée à partir d'une graine. Le backend choisit cette graine une fois au chargement ; elle reste identique pendant la campagne, la sélection de niveau, l'annulation, le reset et le restart. L'aléatoire ne modifie ni les RGB de la palette ni les règles et dispositions.

Chaque curseur possède une couleur distincte et trois ensembles disjoints de couleurs : murs, sols et caisses. Chaque ensemble contient une, deux ou quatre couleurs. Une carte géométrique de correspondance, sans texte, montre ces relations à gauche du plateau : murs à gauche, curseur en haut au centre, caisses à droite, sols sous le curseur et les caisses. Cette disposition répond à la représentation explicitement demandée pour DIMS.

Les cartes mesurent 12 × 8 pixels, aux ordonnées 1, 10, 19, 28 et 37 selon le nombre de curseurs. Leurs unités de référence mesurent 4 × 4 pixels. Les couleurs de mur se répartissent en colonnes verticales sur la région de 4 × 8 pixels ; les couleurs de caisse en colonnes verticales sur 4 × 4 ; les couleurs de sol en bandes horizontales sur 8 × 4. Avec quatre couleurs, chaque bande mesure un pixel sur l'axe de division. Elles ne forment jamais un pavage en quatre quadrants.

Le curseur sélectionné porte un point blanc central d'un pixel. Sa carte porte également une marque blanche. Une destination est une cellule dont les deux diagonales sont de la couleur de son curseur, les quatre pixels restants étant blancs. Un curseur à destination reçoit quatre coins blancs ; son éventuel point central de sélection reste visible.

Neuf barres de neuf pixels, aux abscisses 2 à 10 et aux lignes 46, 48, …, 62, indiquent les crédits accordés par le moteur. Une barre devient verte quand la salle correspondante est gagnée. Une marque blanche désigne la salle courante lorsqu'elle n'est pas encore créditée. Les barres ne recouvrent aucune cellule du plateau ni aucune carte de curseur.

## Déplacement et rôle des cases

Le premier curseur est sélectionné au chargement. Un déplacement vers une case classée comme sol pour ce curseur déplace son corps d'une cellule. Une couleur absente de ses associations est bloquante, tout comme ses couleurs de mur et le noir. Les bords du plateau sont également bloquants.

Une case classée comme caisse peut être poussée d'une cellule si la case suivante est un sol compatible et n'est occupée par aucun curseur. Les poussées en chaîne et le tirage ne sont pas disponibles. Les corps des curseurs se bloquent physiquement, indépendamment des rôles des couleurs ; on ne peut pas pousser une case occupée par un autre curseur.

La tuile poussée conserve sa couleur. Elle mémorise la couleur et les couches qu'elle recouvre à destination. À sa position de départ, le moteur rétablit la première couche mémorisée si elle est un sol pour le curseur qui pousse ; sinon il utilise la première couleur de sol de ce curseur. Les couches restantes sont conservées. Il y a donc toujours un sol compatible sous une caisse déplacée. Le déplacement d'une couleur peut retirer un obstacle dans une dimension et construire un passage dans une autre.

Les destinations sont des marques fixes, distinctes des tuiles. Une tuile transportée sur une destination masque sa marque ; celle-ci réapparaît lorsque la tuile est retirée. Une destination découverte reste accessible à son propriétaire même si le sol sous sa marque a changé de couleur. Tant qu'une tuile transportée la recouvre, le rôle de cette tuile demeure applicable. Les destinations d'autres curseurs ne changent pas l'interprétation de leur couleur sous-jacente.

Un curseur arrivé peut encore se déplacer. Aucune arrivée individuelle n'est verrouillée : tous les curseurs doivent se trouver simultanément sur leurs destinations respectives pour gagner la salle.

## Actions et commandes publiques

| Action | Effet |
| --- | --- |
| `ACTION1` | Déplacer le curseur sélectionné vers le haut. |
| `ACTION2` | Le déplacer vers le bas. |
| `ACTION3` | Le déplacer vers la gauche. |
| `ACTION4` | Le déplacer vers la droite. |
| `ACTION5` | Sélection circulaire du curseur suivant. |
| `ACTION6` | Sélectionner le curseur cliqué sur le plateau ou sa carte de correspondance. Les coordonnées sont des pixels entiers de 0 à 63. |
| `ACTION7` | Annuler la dernière modification enregistrée. |

Un clic sur un espace sans curseur ni carte conserve la sélection. Un clic sur le curseur déjà sélectionné est également sans effet. Les refus et sélections sans changement ne créent pas d'entrée d'annulation, mais sont comptés parmi les commandes exécutées. Une sélection effective est annulable. Les compteurs d'actions ne sont pas publiés comme indices supplémentaires au worker.

Le jeu n'impose ni budget de coups ni état d'échec terminal. Un blocage local conserve les positions et les tuiles ; le joueur peut choisir une autre action, annuler ou recommencer.

## Images intermédiaires et clignotements

Chaque appel au moteur résout entièrement l'action avant de rendre la main. Pour un mouvement, les trois images montrent les décalages de 1, 2 puis 3 pixels ; avec la position de départ déjà affichée, cela donne quatre positions visibles. Les durées sont `[40, 40, 0]` millisecondes. Ces images n'ajoutent aucune commande.

La carte du curseur actif clignote en blanc sur la bande de sol parcourue, de caisse poussée ou de mur rencontré. Si le rôle possède plusieurs couleurs, seule la bande correspondante clignote. Le noir universel et les couleurs non associées utilisent toute la région mur. Si une destination propre découverte est devenue d'une couleur étrangère aux sols du curseur, l'entrée sur cette destination fait clignoter toute sa région sol.

Une action bloquée fait clignoter en blanc le curseur et l'obstacle, puis rend l'image stable inchangée, avec les durées `[75, 0]`. Lorsqu'une poussée échoue contre une autre caisse ou un mur, le retour de carte désigne le rôle de la case qui empêche la poussée. Une collision avec un autre curseur reste signalée sur le plateau sans lui attribuer artificiellement un rôle de couleur.

Après la réussite d'une salle intermédiaire de campagne, l'image d'arrivée et de crédit est maintenue 200 ms, puis le moteur fournit l'image initiale de la salle suivante. Toute réponse expose `frames`, `frameDurationsMs` et la dernière image stable `frame`, avec un dernier délai nul. Le lecteur n'ajoute aucun mouvement, crédit ou changement de niveau. Omettre les animations conserve les mêmes conséquences et droits d'action.

## Campagne, victoire et reprises

La campagne comporte neuf salles. La première enseigne une coopération simple entre deux curseurs. Les anciens ateliers de la première démo ont été condensés en trois salles, intercalées avec des cartes à pièces. La carte originale fournie par Yannick est conservée à la troisième position, avec ses 357 cases et ses cinq curseurs. Sa mention finale « X pour 4 » est interprétée comme la destination d'A, conformément à la liste et au placement des curseurs de cette carte.

Le moteur accorde le crédit dès que tous les curseurs occupent simultanément leurs destinations. En campagne, il charge automatiquement la salle suivante ; après la neuvième réussite, il rend l'état officiel `WIN`. En entraînement, la réussite de la salle choisie rend `WIN` sans passer à une autre salle.

Un chargement normal, y compris avec `level=1`, commence une campagne. Un chargement avec un niveau supérieur à 1 ouvre un entraînement. Le contrôle `selectLevel` ouvre toujours un entraînement indépendant, y compris lorsqu'il choisit le niveau 1.

`reset` reprend la salle courante, supprime son éventuel crédit et vide son historique. Les crédits précédents et compteurs sont conservés. `restart` reprend la campagne au niveau 1 en effaçant crédits, compteurs et historique. Ces reprises gardent l'affectation des couleurs de la partie.

L'annulation restaure les tuiles, positions, sélection, niveau, crédits et état officiel avant la dernière modification. Elle peut revenir avant un changement de niveau ou la victoire finale. Sans historique, elle est sans effet. Les compteurs continuent à décrire les commandes réellement exécutées et ne sont pas rembobinés.

## Frontière du moteur natif

Le backend annonce `framesOnly: true` dès le chargement. Les cartes colorées, les animations, les neuf barres, les crédits et la progression appartiennent au rendu du jeu. Le lecteur n'affiche pas un tutoriel ou une solution sur le plateau et ne remplace pas son dernier état par un bandeau de victoire.

Les humains et l'agent reçoivent les mêmes images et conséquences observables. Seuls traversent le worker : code du jeu, images, délais, état officiel, actions disponibles, droits d'annulation et de sélection de niveau, niveau courant, nombre de niveaux, crédits, palette et géométrie générale de la grille. Le backend ne transmet ni positions d'acteurs, ni cartes internes de rôles, ni sélection interne, ni événements de diagnostic, ni graine, ni permutation des couleurs, ni solution.

Le module natif `levels.mjs` contient uniquement les identifiants et dispositions des neuf salles. Les titres, descriptions et témoins ne sont pas incorporés à ces données. La démo approuvée est conservée séparément dans `demo.html` pour les itérations et n'est pas importée par le backend.

## Périmètre de livraison

Cette intégration reprend DIMS-02 sans modification de sa physique, de ses bandes de légende ou de ses dispositions. Les parcours constructifs de la démo ont déjà été vérifiés pendant sa conception ; ils ne sont pas rejoués pour cette livraison.

Conformément à [AGENTS.md](../../../AGENTS.md), l'intégration, la fusion et la publication utilisent les contrôles ciblés de compilation, d'inscription dans la catégorie expérimentale et d'ouverture du jeu. Elles ne lancent ni campagne SIC, ni rejeu des neuf niveaux, ni régression du catalogue. Le classificateur statique doit reconnaître le périmètre `new-game` avant le push.
