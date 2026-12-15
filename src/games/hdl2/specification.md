# HDL2 — Handle Labyrinth

Jeu expérimental original de Yannick Fontan, suite de [Handle — HDLE](../hdle/specification.md). Il suit la [spécification commune du Playground](../../../docs/creation-jeux-arc-agi-3.md). Le jeu et ses huit salles sont indépendants de HDLE et n'en modifient aucun fichier. L'identifiant du catalogue est `HDL2`, catégorie **Experimental**. Il s'agit d'une expérience indépendante au format d'observation ARC-AGI-3, pas d'un environnement officiellement enregistré auprès d'ARC Prize.

## Observation et commandes

L'image est une grille de **64 × 64** indices de palette ARC à seize couleurs. Le plateau comprend 12 × 12 cases de 5 × 5 pixels, d'origine `(2,1)`. Le centre de la case `(x,y)` est `(4 + 5x, 3 + 5y)`. Aucun texte, nombre, flèche typographique, bouton ou conseil de résolution ne figure dans l'image. La ligne 62 porte huit indicateurs passifs de progression. Les commandes générales du lecteur restent hors du plateau.

| Action | Effet |
| --- | --- |
| ACTION1 / ACTION2 / ACTION3 / ACTION4 | Haut / bas / gauche / droite |
| ACTION5 / Espace | Déclencher tous les mécanismes simultanément, dont la paire d'échangeurs |
| ACTION6 / Clic | Sélectionner l'acteur de la case cliquée ; un second clic sur l'acteur sélectionné touchant une poignée alterne lâcher et reprendre |
| ACTION7 / Annuler | Annuler le dernier changement effectif de la salle courante |
| Reset | Recommencer la salle courante |
| Restart | Recommencer la campagne au niveau 1 sans crédit antérieur |

Les clics utilisent les coordonnées de l'image native de 0 à 63. Les commandes valides sans effet comptent comme commandes soumises ; les entrées invalides sont rejetées avant mutation. Annuler ne diminue pas le compteur d'actions et ne franchit pas la frontière d'une salle.

## Caisses, poignées et acteurs

Les règles physiques de HDLE sont conservées : pousser vers la caisse, tirer en s'en éloignant, traîner selon les deux directions perpendiculaires à la poignée. Les caisses vertes demandent un acteur, les bleues deux, les brunes trois ; les acteurs comptés doivent tenir des poignées compatibles avec la même direction. Les porteurs compatibles et la caisse se déplacent ensemble. Les corps restent sur du sol praticable, les poignées peuvent surplomber le vide et les portes fermées, mais jamais une autre caisse ni le bord extérieur de la grille.

La prise est géométrique et demeure lorsqu'on change d'acteur sélectionné. Un acteur peut lâcher explicitement au second clic. Si une caisse ne peut pas suivre, l'acteur sélectionné peut aussi quitter sa poignée latéralement vers une case libre. Les collisions sont transactionnelles : aucun objet n'est partiellement déplacé et les objets impliqués clignotent.

Une caisse posée sur une cible de sa couleur montre un **carré blanc central de 3 × 3 pixels** ; cette marque disparaît lorsqu'elle quitte la cible. Les cibles de même couleur sont interchangeables.

## Plaques de pression et portes de sol

`K` représente le rose, indice 7. `X` est la couleur d'association d'un circuit : cette couleur est identique sur chaque plaque et sur chaque porte du circuit. Plusieurs circuits peuvent coexister. La couleur d'association n'est ni la couleur rose de la structure ni une indication de poids de caisse.

La porte a une bordure alternant `X` et `K`. Son intérieur de 3 × 3 pixels est gris clair lorsqu'elle est ouverte et gris foncé lorsqu'elle est fermée. La plaque a une bordure de sol et un centre de 3 × 3 pixels : quatre coins `X`, le reste rose. Lorsqu'un acteur occupe la plaque, une poignée tenue est dessinée au premier plan, par-dessus le motif de pression ou de station. Les pixels non recouverts du circuit restent visibles, ainsi que le point central de sélection. Une poignée libre conserve la priorité normale du motif de pression. Si une caisse atteint une cible superposée à une plaque, le carré blanc central reste intégral ; les quatre coins de la bordure conservent la couleur du circuit et les milieux de ses côtés restent roses.

Une plaque est pressée par **le corps d'une caisse ou un acteur**, quelle que soit sa couleur. Une poignée seule ne presse rien. Une porte est ouverte si, et seulement si, **toutes les plaques de son circuit sont occupées simultanément**. Toutes les portes d'un même circuit utilisent cette condition. Les plaques sont évaluées après chaque transaction ; Espace n'est pas nécessaire pour ouvrir une porte.

Les portes fermées bloquent les corps comme le vide. Une action ne peut pas laisser un acteur ou une caisse sur une porte qui se referme : cette action est rejetée et le circuit concerné clignote. Quitter une porte reste possible lorsque la position finale est valide. Il n'y a ni verrou mémorisé, ni écrasement, ni maintien artificiel de l'ouverture. Annuler et Reset rétablissent donc les portes à partir de l'occupation restaurée.

## Téléporteurs échangeurs

Chaque salle possède **exactement deux** dalles d'échange, reliées entre elles, de type `exchange`. Leur tuile est violette ; la marque blanche est un anneau de 3 × 3 pixels entourant un pixel violet. La marque reste visible sous une caisse et peut être partiellement recouverte par une poignée tenue. Aucun clic sur la dalle n'est une commande : **Espace** l'active avec les autres mécanismes.

Les occupants des deux centres sont échangés simultanément. Un centre vide est un emplacement d'arrivée possible ; deux centres vides produisent seulement le clignotement des mécanismes. Un acteur placé au centre d'un échangeur est transporté seul, même lorsqu'il tient une ou plusieurs poignées : ses prises sont automatiquement libérées à l'arrivée. La caisse tenue reste en place si elle est extérieure aux deux échangeurs.

Cette priorité de l'acteur centré s'applique aussi lorsqu'il tient une caisse posée sur l'autre échangeur : il est exclu des porteurs de cette caisse et suit son propre transfert solitaire. Une caisse conserve sa couleur, son orientation et ses poignées ; ses autres porteurs sont transportés avec elle en conservant leur position relative. Un acteur ne peut pas recevoir deux déplacements incompatibles dans le même échange.

Un porteur qui accompagne une caisse échangée et tient également une caisse extérieure à l'échange doit d'abord lâcher cette prise. La caisse extérieure ne doit pas être entraînée implicitement. Le second clic sur l'acteur sélectionné permet toujours de libérer ses prises manuellement.

Les destinations doivent respecter toutes les règles : sol praticable pour les corps, bords, autres caisses, autres acteurs, poignées et circuits de portes. Les anciennes positions des deux groupes sont libérées simultanément avant le contrôle des destinations. Le lâcher automatique fait partie de cette transaction. Un échec bloque **toute la transaction Espace**, conserve les positions et les prises de départ et fait clignoter les éléments en conflit. Aucune téléportation partielle n'est autorisée.

Les stations de rotation et de changement de poignée sont celles de HDLE. Tous les mécanismes ciblent les positions d'avant la commande ; leurs effets sont composés dans une unique transaction. Une arrivée sur une autre station ne déclenche pas cette station une seconde fois pendant la même commande. Les inversions blanc/violet rendent le déclenchement visible.

## Progression et intégration

Les huit salles utilisent des couloirs, des embranchements, des emplacements de stockage provisoire et des passages commandés. La difficulté combine progressivement appuis simultanés, séparation des acteurs, transport de caisses, manœuvres coopératives et ordre des livraisons. Les couloirs d'accès et de dégagement des porteurs font partie de la conception.

| Salle | Construction |
| --- | --- |
| The replacement | Caisse à tirer sur la plaque pour libérer les deux acteurs, puis transfert vers une chambre séparée |
| Two weights | Deux plaques d'un même circuit et récupération du poids temporaire |
| Opposite banks | Échange réel entre deux caisses et passage coopératif |
| The two locks | Deux circuits successifs et détour autour des caisses servant de poids |
| The service gallery | Transport horizontal, échange et voie de sortie des deux porteurs |
| The turning shaft | Rotation obligatoire, descente et remontée dans deux puits |
| The three-porters foundry | Ajout de poignée, transport à trois et rotation avant livraison |
| The interlocked depot | Quatre quartiers, échange bleu/brun, parking intermédiaire et ordre des livraisons |

Les [notes de conception des salles](../../../docs/games/hdl2-design.md) documentent les accès prévus et les dépendances. Elles ne sont pas chargées par le jeu. Les [témoins de résolution](../../../docs/games/hdl2-witnesses.json), séparés des données de production, ont été rejoués à la demande explicite de Yannick ; leur [bilan](../../../docs/games/hdl2-feasibility.md) distingue cette preuve de faisabilité de toute qualification SRA.

Le chargement normal ou `level=1` commence la campagne entière. Lorsque toutes les cibles sont occupées par la bonne couleur, le moteur attribue le crédit et produit la dernière image de la salle puis la première image de la suivante dans le même appel. La huitième réussite produit `WIN`. Un choix de salle dans le sélecteur ou un chargement explicite avec `level>1` ouvre une salle d'entraînement indépendante, dont la réussite seule produit `WIN`. Restart revient toujours à la campagne entière. Aucun chronomètre ni limite de coups n'impose un échec automatique.

Le backend expose uniquement les images et les métadonnées publiques de progression. Aucune solution, aucune coordonnée d'entité cachée et aucune explication du moteur n'est communiquée à l'agent. Les fichiers de conception restent séparés des données jouables.

`framesOnly: true` conserve l'intégralité de la grille native. Chaque commande retourne ses images intermédiaires et sa grille stable ; chaque délai intermédiaire vaut 160 ms et le dernier vaut 0 ms. `frame` est exactement la dernière image de `frames`. Toute animation et tout passage de salle appartiennent au moteur, sans action corrective ou minuteur dans l'interface.

## Livraison sans campagne

Conformément à la consigne permanente de Yannick, la fusion et la publication de ce nouveau jeu reposent sur la compilation, l'inscription dans Experimental et le chargement initial. Aucune campagne SIC, aucun rejeu intégral des niveaux et aucune qualification du catalogue n'est requis ni lancé. La conception des salles ne constitue pas une preuve de résolution par SRA.

## Itération et faisabilité — 15 décembre 2026

À la demande explicite de Yannick, les huit salles corrigées ont été résolues en une campagne continue de 451 commandes publiques, depuis le niveau 1 jusqu'à `WIN`, sans chargement intermédiaire ni état injecté. Au niveau 1, le transfert solitaire se produit à la commande 33 pendant que l'acteur tient encore la caisse voisine : le moteur libère sa prise automatiquement et laisse cette caisse immobile. La salle se termine à la commande 51. Les sorties latérales de deux porteurs sont effectivement exécutées dans chacune des salles 5 à 8. Au niveau 7, la fermeture du circuit sous une poignée de la caisse brune est également acceptée : seules les présences de corps sur les portes peuvent bloquer la fermeture.

La [démo HTML autonome](../../../public/demos/HDL2-demo.html) embarque exactement le même moteur, les mêmes salles et le même rendu. Ses commandes et explications restent hors du plateau. Le panneau facultatif de vérification contient les parcours témoins ; le backend natif du Playground ne les charge pas. Le bouton d'export conserve les commandes d'une partie pour reproduire un blocage sans transmission réseau.
