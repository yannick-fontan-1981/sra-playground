# Handle Interlock — HDL3

HDL3 est un jeu expérimental d'emboîtement physique, troisième jeu de la famille Handle. Sa publication applique la [spécification commune de création de jeux ARC-AGI-3](../../../docs/creation-jeux-arc-agi-3.md). Ce document décrit le moteur et son intégration ; il ne constitue pas un tutoriel affiché sur le plateau.

## Plateau et informations observables

Le moteur produit des images de 64 × 64 pixels, avec une palette de 16 couleurs. Le plateau contient 12 × 12 cellules de 5 × 5 pixels. Son origine est le pixel `(2, 2)` ; ses cellules occupent les coordonnées 2 à 61 incluses. Le rail de crédits, de hauteur un pixel, se trouve sur la ligne 63 et ne recouvre aucune pièce active. Il comporte un segment par niveau, coloré en vert lorsque le moteur accorde le crédit correspondant.

Le sol est gris clair (`#CCCCCC`) et le vide gris foncé (`#333333`). Les acteurs orange portent un point blanc de sélection d'un pixel au centre de leur corps. Les caisses vertes, bleues et brunes possèdent des cibles de leur couleur, représentées par un contour de cellule. Une caisse placée sur sa cible reçoit un carré blanc central de 3 × 3 pixels, limité à sa matière réelle : une cavité reste visible.

Les prises font partie des pixels solides de la pièce. Une prise mâle ajoute de la matière au-delà de son corps ; une prise femelle retire de la matière. Les cavités des caisses sont dessinées en gris intermédiaire (`#999999`, index 2), différent du sol. Ce gris est uniquement un fond visuel, sans collision ; il est dessiné avant les autres pièces pour ne jamais masquer une dent emboîtée. Il se déplace avec la caisse pendant l'animation. Les cavités des acteurs conservent le fond du plateau.

Les contacts valides colorent uniquement les pixels mâles engagés : jaune pour une caisse verte, cyan pour une caisse bleue et rouge pour une caisse brune. Le rendu ne remplit jamais une cavité pour simuler un contact. Les mécanismes conservent leur petit motif géométrique blanc sur une pièce qui les couvre, uniquement sur ses pixels solides. Les motifs ne sont ni des lettres ni des instructions écrites.

Les huit dispositions approuvées ne présentent ni mécanisme ni cible recouverts au départ et ne commencent avec aucun emboîtement imposé. Les premières salles rassemblent les profils et ateliers élémentaires ; les suivantes combinent contraintes d'accès, transformations et coopération. HDL3 n'utilise ni porte ni téléporteur.

## Actions publiques

| Action | Effet |
| --- | --- |
| `ACTION1` | Déplacement d'une cellule vers le haut. |
| `ACTION2` | Déplacement d'une cellule vers le bas. |
| `ACTION3` | Déplacement d'une cellule vers la gauche. |
| `ACTION4` | Déplacement d'une cellule vers la droite. |
| `ACTION5` | Activation simultanée de tous les mécanismes. |
| `ACTION6` | Sélection de l'acteur dont la cellule de corps contient le pixel cliqué ; coordonnées entières de 0 à 63. |
| `ACTION7` | Annulation de la dernière modification enregistrée. |

Un clic hors d'une cellule d'acteur conserve la sélection. La sélection ne libère aucune prise. Une action bloquée conserve entièrement la géométrie. Un mécanisme vide clignote sans transformer de pièce. Le moteur ne fixe ni limite de coups ni état d'échec terminal : un blocage local peut être défait par une autre approche, l'annulation ou la remise à zéro.

## Emboîtements et mouvement

Les profils disponibles sont une paire de dents, une tige droite, un crochet en L et son miroir. Le T n'est pas utilisé. Chaque profil existe dans les deux genres et dans les quatre orientations. Une seule prise peut occuper un côté d'une pièce. Un contact stable réunit un acteur et une caisse adjacents, avec côtés opposés, même profil, genres complémentaires et aucune intersection de matière.

La collision est calculée sur les masques de pixels réels. Pour un déplacement d'une cellule, le moteur vérifie les positions intermédiaires à 1, 2, 3, 4 et 5 pixels, y compris celles que le lecteur n'affiche pas. Ainsi, une position finale compatible ne suffit pas si les dents se rencontrent sur le trajet. Le L et son miroir exigent une approche par leur ouverture. Les rotations changent l'orientation des prises sans changer leur genre ni leur profil.

Le corps de 5 × 5 pixels doit rester intégralement sur le sol pendant le trajet ; les extensions des prises peuvent surplomber le vide. Aucune partie solide ne peut traverser une autre pièce ou quitter le cadre réservé au plateau. Les évidements ne permettent pas au corps de traverser une cellule de vide.

Le déplacement part de l'acteur sélectionné. Une liaison qui retient cette direction transmet le déplacement à la caisse, puis aux autres acteurs effectivement retenus par l'assemblage. Une sortie libre déplace l'acteur seul et libère la prise ; le simple fait d'avoir tenu une caisse ne l'oblige pas à suivre. Les acteurs qui ne sont pas reliés n'apportent aucune force.

| Couleur de la caisse | Acteurs nécessaires |
| --- | --- |
| Verte | 1 acteur emboîté, capable d'agir dans cette direction. |
| Bleue | 2 acteurs distincts emboîtés, capables d'agir dans cette direction. |
| Brune | 3 acteurs distincts emboîtés, capables d'agir dans cette direction. |

Cette condition est vérifiée séparément pour chaque caisse du déplacement. Un assemblage trop faible, une sortie de sol ou une collision refuse toute l'action.

## Mécanismes

Un atelier violet ajoute ou remplace une prise mâle ; son pendant magenta ajoute ou remplace une prise femelle. Le profil et le côté sont indiqués par le petit motif géométrique. L'atelier peut transformer un acteur ou une caisse. Il remplace seulement la prise du côté concerné et conserve les autres côtés.

Le mécanisme de rotation violet fait tourner les prises de 90° dans le sens horaire. Une pièce engagée dans un contact ne peut pas être tournée. Tous les ateliers répondent au même `ACTION5` et sont résolus comme une transformation simultanée. Si l'état obtenu contient une collision, un dépassement du cadre ou un autre état géométrique invalide, toutes les transformations sont refusées ensemble.

## Animation et refus

Le calcul de l'action est synchrone. Les trois images d'un mouvement montrent les décalages 2, 3 puis 5 pixels ; avec la position initiale déjà affichée, cela donne quatre positions. Les délais natifs sont `[50, 50, 0]` millisecondes. Le lecteur n'a pas à interpoler les masques ou à exécuter une action supplémentaire.

Un refus produit un clignotement **rouge** sur les pièces concernées, suivi de l'image stable inchangée, avec les délais `[75, 0]`. Le blanc reste réservé aux marques de sélection, de mécanisme et de destination. Une activation valide d'atelier échange brièvement son fond coloré et son motif blanc, avec les délais `[50, 0]`.

Après une livraison qui termine une salle de campagne intermédiaire, l'image d'arrivée est maintenue 200 ms, puis le moteur ajoute l'image initiale de la salle suivante avec un dernier délai nul. Cette transition est distincte des trois images de mouvement. Toute réponse fournit `frames`, `frameDurationsMs` et la dernière image stable `frame` ; le dernier délai vaut toujours zéro.

## Victoire, campagne et reprise

Une salle est réussie lorsque chaque caisse occupe une cible de même couleur et que chaque cible est occupée par une telle caisse. Le moteur accorde alors son crédit, actualise le rail visible et passe immédiatement à la salle suivante en campagne. La huitième réussite donne l'état officiel `WIN`. En entraînement, la réussite de la salle choisie donne `WIN` sans charger une autre salle.

Un chargement normal, y compris avec `level=1`, commence une campagne complète. Le contrôle `selectLevel` ouvre un entraînement indépendant, y compris lorsqu'il désigne le niveau 1. Un chargement avec un niveau supérieur à 1 ouvre également cet entraînement. `reset` recommence la salle courante, supprime son éventuel crédit et vide son historique ; les crédits antérieurs et les compteurs de coups sont conservés. `restart` recommence la campagne au niveau 1 en effaçant crédits, compteurs et historique.

L'annulation restaure la disposition, la sélection, le niveau, les crédits et l'état officiel avant la dernière modification. Elle reste disponible après `WIN` et peut revenir avant un passage de niveau. Les refus et activations sans changement ne créent pas de nouvelle entrée d'historique. Les compteurs décrivent les commandes exécutées, donc l'annulation ne les rembobine pas. Une annulation sans historique est sans effet.

## Frontière du moteur natif

Le backend publie `framesOnly: true` dès le chargement. Le plateau entier, ses animations, les crédits et le passage de niveau appartiennent au moteur. Le lecteur ne remplace pas la grille par un bandeau de victoire et n'injecte aucune commande de progression. Omettre les animations dans le lecteur conserve le même état stable et les mêmes crédits.

Seules les images et les métadonnées publiques traversent le worker : code du jeu, état, actions disponibles, capacité d'annulation et de sélection de niveau, niveau courant, nombre de niveaux, crédits, délais, palette et géométrie générale de la grille. Les positions des acteurs et caisses, leurs liaisons, les diagnostics internes et les parcours gagnants ne sont pas transmis à l'agent. Le module de niveaux natif contient uniquement les identifiants et les dispositions ; les champs de solution, leçons, tutoriels, titres et sous-titres de la démo sont retirés. La démo d'itération et ses documents sont conservés séparément.

## Périmètre de livraison

Cette intégration reprend les huit dispositions et la géométrie du prototype approuvé HDL3-03. Les durées rapides approuvées sont placées dans le moteur natif au lieu de dépendre du multiplicateur de lecture de la démo HTML. Conformément à [AGENTS.md](../../../AGENTS.md), la fusion et la publication utilisent les contrôles ciblés de compilation, d'inscription dans la catégorie expérimentale et d'ouverture ; elles ne lancent pas de campagne de tests, de rejeu des huit salles ou de régression du catalogue.
