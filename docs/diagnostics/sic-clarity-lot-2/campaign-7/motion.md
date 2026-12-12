# Série 3 · De la mesure au constat

46 retours proposés après lecture chronologique des trois champs. Les Why et Check de cette série restent inchangés. Les [reçus](../campaign-4/sources.json) de `bdb3c184` fournissent déjà les rôles, les gardes, les grilles publiques et les animations. La [mesure C6](../campaign-6/checks/motion.json) localise des déplacements possibles. Le [lecteur commun](../../../../src/sic/observed-motion.ts) confronte le choix antérieur aux preuves du retour sous les mêmes conditions dans le panneau et sur les archives. Aucun calcul de route, apprentissage ou fait natif ne change.

## RE86 · A263–265 puis A269–274

En L6 A263, Up prépare le prochain contact. Le contrôle cible le centre jaune, les dimensions, la couleur et les autres pièces. Le texte hérité distingue le contour des autres formes, tandis que le candidat se limite à 82 pixels modifiés. La sélection et la pose attendue désignent un cadre de 19 × 19 pixels. On vérifie le périmètre de 72 pixels, le motif intérieur complet et le déplacement de la marque centrale. Le centre public passe de (16, 49) à (16, 46). Les deux segments de la croix restent en place. A264 peut reprendre la même direction. L’effet du contact reste à établir.

Les suites citent le dernier retour concordant. Les deux fenêtres restent disjointes au changement de forme. L7 A356 conserve le texte hérité. Une extrémité de la croix à la dernière ligne est masquée. La garde native de pose ne suffit pas pour attester la visibilité de tous ses traits.

## BP35 · A1–2, A9, A20, A22, A30, A32, A34, A49, A51, A53, A55

La première commande Right teste un rapprochement vers l’ouverture (46, 40). La garde latérale confirme uniquement la colonne. Le candidat suit le coin d’une vignette, du pixel public (20, 38) au (26, 38). Le texte hérité donne l’ancre native finale (27, 39), alors que Check attend (28, 40) dans le repère public.

La vignette complète de 5 × 5 a pour origines natives (19, 37) puis (25, 37). Elle contient les composantes de six et deux pixels, toutes deux décalées de six pixels. Le point suivi par SIC correspond au centre de cette vignette, distinct du coin de chaque composante. Une seule occurrence est visible sur chaque image. Les abscisses publiques passent de 22 à 24, 25, 27, 27 puis 28, à ordonnée 40 constante. La pause est admise. Un doublon, une inversion, une image absente ou une autre ordonnée invalide la lecture.

> The piece moved from pixel (22, 40) to pixel (28, 40) over 5 frames.

A2 réutilise Right pour poursuivre l’approche. Aucune suppression de bloc ne découle de cette mesure.

## M0R0 · A48–58, A60–64, A66–71 puis A106–108

La sélection à A47 précède l’essai de déplacement indépendant. Le contrôle cible l’obstacle et les deux pièces. À A48, les dix pixels modifiés du candidat masquaient trois faits déjà distingués dans le constat hérité. L’encart de 2 × 2 et sa bordure passent d’une tuile de 4 × 4 à sa voisine de gauche. Les coordonnées du jeu désignent l’origine de la tuile, de (31, 15) à (27, 15) en pixels publics. La tuile libérée montre intégralement la couleur du sol. Les deux pièces conservent leur aspect sur les tuiles (23, 47) et (39, 47). A49 poursuit le déplacement vers le bas. Le futur franchissement reste une projection.

La garde du couple peut accepter plusieurs obstacles sans vérifier le sol découvert. Le lecteur exige en plus la tuile libre avant le déplacement, le sol complet après, les deux encarts et la stabilité des deux pièces. Le même contrôle s’applique au pas de cinq pixels de L4. Les sélections intermédiaires sont exclues.

## Contre-épreuves

Les [tests](motion.test.mjs) font varier les directions, les tailles, les couleurs et les emplacements. Ils attaquent séparément la garde, la référence de continuation, la marque centrale, les autres traits du dessin, l’origine de la vignette, le trajet animé, le sol et les deux pièces fixes. Le détail des décisions est lié à [la sélection](readings.json) et au corpus de lecture C7.
