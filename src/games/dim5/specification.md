# Dimensions V — DIM5 : traction et portes d'échange

Fiche de jeu reliée à la [spécification commune ARC-AGI-3](../../../docs/creation-jeux-arc-agi-3.md).

## Objectif du jeu

DIM5 reprend les sols exclusifs, les rôles de couleur, les appuis vivants et les entrepôts encombrés de DIM4. Ses cellules mesurent 7 × 7 pixels. Chaque curseur possède soit la capacité de pousser, soit celle de tirer. Deux portes liées transportent les curseurs et les caisses ; lorsque la sortie est occupée, elles échangent leurs contenus.

Le jeu comprend six niveaux, avec respectivement deux, trois, trois, trois, quatre et cinq curseurs. Chaque curseur dispose d'au moins deux caisses physiques. Les deux mesures de surface initiale restent équilibrées à deux cases près. Les niveaux associent extraction, appui arrière, stockage temporaire, transport et récupération des porteurs. Certains échanges avec une sortie occupée font partie du problème à résoudre.

DIM5 appartient à la catégorie Experimental de SRA Playground. La démo autonome approuvée est conservée séparément dans `demo.html`. Ses instructions restent hors de l'image native et ne sont pas importées par le lecteur du Playground.

## Image et couleurs

Le moteur renvoie une image indexée de 64 × 64 pixels. La grille comporte 7 colonnes et 9 lignes de cellules de 7 × 7 pixels, à l'origine (14, 1). Le plateau n'affiche ni texte ni consigne écrite. Les six barres sous les légendes représentent les niveaux terminés.

La palette ARC contient exactement :

`#FFFFFF`, `#CCCCCC`, `#999999`, `#666666`, `#333333`, `#000000`, `#E53AA3`, `#FF7BCC`, `#F93C31`, `#1E93FF`, `#88D8F1`, `#FFDC00`, `#FF851B`, `#921231`, `#4FCC30`, `#A356D6`.

Le noir est le fond et le mur universel. Le blanc sert aux sélections, aux objectifs et aux retours d'action. Les quatorze autres couleurs sont attribuées aux jetons sémantiques par une permutation déterministe. La reprise, l'annulation et les changements de niveau conservent cette attribution.

Les légendes à gauche utilisent des cellules de référence de 4 × 4 pixels. Elles occupent chacune 12 × 8 pixels, avec une rangée tous les neuf pixels. Les murs restent à gauche et les sols sous les deux autres cases. Les listes d'une, deux ou quatre couleurs utilisent des bandes verticales pour murs et caisses, horizontales pour sols.

- **Poussée :** le curseur occupe le centre, la caisse la droite.
- **Traction :** la caisse occupe le centre, le curseur la droite.

Le point blanc et le repère supérieur de sélection suivent la position réelle du curseur dans sa légende. Une marche fait clignoter le sol employé, une poussée ou une traction la caisse, un refus par un mur le mur. Lorsqu'un corps sert de sol, sa couleur clignote dans la liste des sols.

## Rôles et surfaces exclusives

Chaque curseur possède des listes disjointes de murs, sols et caisses. Sa propre couleur en est exclue. Chaque liste comporte une, deux ou quatre couleurs. Les couleurs non associées bloquent ce curseur.

Les ensembles de sols de deux curseurs sont toujours disjoints. Une même couleur peut servir de mur, de corps ou de caisse dans une dimension et de sol dans une autre. Les cibles ne changent pas le rôle de la surface qu'elles marquent.

Une caisse physique initiale est une case reconnue comme caisse dont la couche immédiatement inférieure est un sol compatible. Le chargement refuse un curseur ayant moins de deux caisses, une couche inférieure incompatible ou des surfaces déséquilibrées. Les mesures initiales sont le nombre de cases de sol visible et ce nombre augmenté des sols immédiatement sous les propres caisses. Pour chacune, l'écart maximal entre curseurs est de deux cases.

Les couches recouvertes sont conservées pendant les manœuvres. Le déplacement d'une caisse révèle son sol compatible, ou restaure le terrain du porteur qu'elle quitte. Ces surfaces peuvent évoluer au cours du jeu ; l'équilibre concerne la configuration initiale.

## Appuis vivants

Le corps d'un curseur devient un sol pour un autre si sa couleur appartient aux sols de ce dernier. Il permet de franchir une interruption de terrain, de prendre position derrière une caisse ou de recevoir une caisse.

Un porteur accueille un seul curseur ou une seule caisse. Il ne peut pas se déplacer tant qu'il est chargé. Aucun passager n'est transporté par une marche ordinaire et les chaînes de porteurs sont refusées. Quitter l'appui libère immédiatement son porteur.

Un corps posé sur une tuile en protège le déplacement. Un pousseur qui retire une caisse d'un appui doit lui-même pouvoir occuper l'origine libérée. Un tracteur quittant un appui peut y laisser la caisse qu'il tire si le porteur est compatible. Le corps du tracteur ne peut jamais servir d'appui à sa propre caisse après son départ.

Un porteur et son passager restent visibles avec un anneau de la couleur du porteur et une forme intérieure de celle du passager. La sélection se place au bord lorsque le porteur est sélectionné afin de préserver les deux couleurs.

## Poussée et traction

Un pousseur déplace une caisse adjacente vers la cellule suivante si cette destination est un sol compatible disponible. Il avance sur la case libérée et ne tire jamais. Il n'existe pas de poussée en chaîne.

Un tracteur refuse d'avancer contre une caisse. Lorsqu'il se déplace sur une surface libre, une caisse compatible immédiatement derrière lui le suit sur la cellule qu'il quitte. L'origine libérée est vérifiée sans le corps du tracteur. Une caisse chargée, une destination incompatible ou une collision refuse l'action entière. Un mouvement latéral détache le tracteur sans déplacer la caisse.

Le premier niveau commence avec le tracteur sélectionné, sa case à droite dans la légende. Une caisse bouche l'unique passage vers la première porte. Il faut la tirer pour ouvrir ce passage : la traction constitue une étape obligatoire de cette introduction. Les portes, objectifs et acteurs apparaissent séparément au départ.

## Portes liées et échange

Chaque niveau possède exactement deux portes distinctes. Elles reposent sur la même couleur de sol stable, qui n'est reconnue comme caisse par aucun curseur. Elles sont initialement dégagées : aucun curseur, aucune caisse, aucun objectif et aucune couche cachée ne les recouvre.

Une porte vide forme trois rectangles imbriqués : un carré de 7 × 7 de la couleur du sol, un anneau blanc de 5 × 5 décalé de (1, 1), puis un centre noir de 3 × 3 décalé de (2, 2).

Après une action réussie, l'arrivée du curseur ou de la caisse déplacée sur l'une des portes provoque une seule permutation atomique des deux contenus. Une sortie vide reçoit l'entrant. Une sortie occupée renvoie son contenu à l'entrée. Les colonnes portées voyagent ensemble, avec leurs couches, leurs corps et leurs identifiants d'appui. Les coordonnées des portes et des cibles restent fixes.

L'apparition à la sortie ne déclenche pas un second transport. Une caisse restée hors de la porte ne suit pas un curseur qui y entre. La sélection, un déplacement refusé, l'annulation et la reprise ne déclenchent aucun échange. Toute la transition physique est résolue par le moteur avant que le lecteur affiche l'animation.

## Objectifs, animation et progression

Les objectifs de curseur utilisent un X simple ; ceux des caisses, un X encadré. Une caisse arrivée montre un carré blanc central de 3 × 3 pixels, un curseur arrivé des coins blancs. Toutes les cibles doivent être remplies simultanément. Les autres objets n'ont pas de destination imposée et les objets arrivés restent mobiles.

Une cible de caisse demande une véritable couche de caisse de la bonne couleur. Un sol nu ne la valide pas. Un curseur posé sur la caisse empêche sa validation ; son porteur en dessous ne l'empêche pas. Les mauvaises manœuvres Sokoban ne sont pas corrigées automatiquement.

| Action | Effet |
| --- | --- |
| ACTION1 | Haut |
| ACTION2 | Bas |
| ACTION3 | Gauche |
| ACTION4 | Droite |
| ACTION5 | Curseur suivant |
| ACTION6 | Sélection du corps ou de sa légende par coordonnées de pixels |
| ACTION7 | Annulation |
| ACTION0 | Reprise de la salle |

Le déplacement ordinaire produit deux images intermédiaires aux décalages 2 et 5 pixels, puis l'arrivée à 7 pixels. Les durées sont 40, 40 et 0 ms, soit 80 ms. Un refus produit un clignotement blanc de 75 ms puis l'image stable ; il ne crée pas d'entrée dans l'historique d'annulation.

Un passage de porte ajoute l'arrivée physique avant transport (35 ms), la contraction (40 ms), l'éclair (40 ms) et l'apparition à la sortie (45 ms). L'action renvoie sept images et dure 240 ms. La dernière image est toujours stable et son délai nul.

En campagne, la réussite crédite un niveau et charge automatiquement le suivant après une pause d'arrivée de 240 ms. Après le sixième, le moteur renvoie `WIN`. En exploration, la réussite du niveau choisi renvoie `WIN` sans changer de niveau. L'annulation restaure l'état, les couches, les appuis, la sélection, les compteurs de manœuvres et les crédits, y compris après un changement de niveau ou `WIN`. Le compteur d'entrées du joueur continue à compter les actions effectuées.

## Adaptateur natif du Playground

Le moteur et le rendu sont copiés sans modification depuis la démo DIM5-01 approuvée. Les six cartes natives conservent exactement leur géométrie, leurs rôles, les modes `push` ou `pull`, les couches, les objectifs et les coordonnées des portes. Les titres, tutoriels, indices, parcours témoins et preuves d'auteur sont absents des données importées par le lecteur natif.

`createDim5Backend` adapte `DIM5Game` au contrat du Playground. Il transmet les images, leurs durées, la palette ARC, les actions disponibles, les droits d'annulation et de sélection de niveau, l'état officiel et la progression. Les coordonnées d'objets, listes de rôles, relations d'appui, diagnostics de transport, compteurs de conception et solutions restent internes. La seule géométrie générale exposée décrit la grille de 7 × 9 cellules de 7 × 7 pixels à l'origine (14, 1). Le lecteur emploie `framesOnly: true`.

Un nouveau chargement tire la graine de permutation des couleurs. Un chargement au niveau 1 ouvre la campagne ; l'ouverture directe d'un niveau supérieur ouvre son exploration. Les commandes générales de reprise et de redémarrage appellent les opérations du moteur. La sélection explicite d'un niveau lance l'exploration, y compris pour le premier.

Les images intermédiaires, le transport, l'annulation, la progression et `WIN` restent produits par le moteur. Le navigateur n'envoie aucune action corrective et n'exécute aucune logique de niveau.

## Portée de l'intégration

Les parcours constructifs et les vérifications des règles nouvelles appartiennent à la conception de la démo approuvée. Ils ne sont pas relancés pour l'intégration. Conformément à `AGENTS.md`, la fusion et la publication utilisent le parcours léger : compilation, inscription Experimental et ouverture native initiale. Aucune campagne SIC, campagne de niveaux ou régression du catalogue n'est ajoutée.
