# Glissades et arrêts observés

Le groupe AS66 et LS19 compare ce que le modèle anticipe à ce que les images permettent de dire. Les essais temporels du premier jeu et les réserves du second posent le même problème de lecture. Une prévision ne donne pas la mesure suivante. Voir aussi la [revue des rotations](transformations.md).

## AS66 · quatre gestes du premier niveau

| Geste | Information disponible au choix | Ce que permet le retour |
|---|---|---|
| A1 Up | Quatre directions neuves. L’ordre des entrées place Up en tête. | 48 pixels changent. Aucune traduction de masque unique utilisable. L’hérité conserve la région et l’incertitude. |
| A2 Down | Il reste trois entrées jamais essayées. A1 n’identifie pas de pièce. | Les centres verts (32, 6) et (32, 55) sont appariés. Pour le rouge, les centres sont (42, 16) et (42, 28). Lequel répond directement reste à vérifier. |
| A3 Left | Deux directions neuves. La forme rouge est maintenant suivie en (42, 28). | Un masque rouge correspondant apparaît en (26, 28). Les deux positions partagent la même ordonnée. Le retour ne certifie aucun trajet intermédiaire à lui seul. |
| A4 Down | La pièce est alignée avec l’ouverture (26, 40). Il reste une commande sur la route calculée. | La progression est officielle. L’hérité mentionne aussi le recouvrement pendant l’animation. Le seul score perd ce détail. |

Les positions indiquent les centres entiers des rectangles englobants, en pixels à partir de 1. Pour chaque forme il faut une seule occurrence du même masque coloré sur chacun des deux plateaux. Deux silhouettes égales rendent l’identité ambiguë. Les surfaces stables et les déplacements nuls n’ajoutent aucun couple. Un échantillon de plus de trois couples conserve le rendu antérieur. Les observations sont liées aux deux références, à la commande et au niveau puis recalculées avant affichage. Les tests couvrent l’arrivée déjà occupée, l’ambiguïté, l’absence d’image, la commande différente et la preuve manquante.

## Décomposition des 90 choix

Les 18 recherches de contrôle, six glissades mesurées, neuf glissades minutées, 53 comparaisons d’ouvertures et quatre essais après déplacement d’obstacle appellent des explications différentes. Les 53 comparaisons nomment les entrées candidates sans répéter « the opening » devant chaque position. Quand plusieurs entrées restent plausibles, l’orange protège la question du rôle mécanique et le départage des essais. Le mot « first » devient peu naturel lorsqu’il ne reste qu’une direction.

Pour une ouverture unique à une commande, le Check relie directement le centre de la pièce à celui de l’ouverture. Les arrêts minutés utilisent les coordonnées prédites, l’évolution de l’obstacle et la comparaison avec l’ouverture. Leur Why ne retrouve pas systématiquement la précision de l’hérité sur les deux réactions possibles de l’obstacle.

## Contre-épreuves

- A91, A95 et A110 montrent déjà un désaccord de couleur au départ. A99 et A103 présentent d’abord un accord puis un écart à l’arrêt prévu. Dans les cinq cas le moteur a clos la route. L’orientation observée d’un obstacle ne répare pas un désaccord de position.
- À A126 seule la deuxième pièce passe de (39, 23) à (39, 15). L’autre reste en (47, 39). À A127 le centre d’arrivée avait déjà la couleur attendue et reste stable pendant l’animation. Le franchissement demeure inconnu même si le contrôle natif global réussit.
- À A147 les deux carrés correspondent à la projection. À A153 seul le passage de la pièce bleue est étayé. La deuxième traversée reste ouverte. Le sens de l’obstacle doit être lu sur le retour de chaque geste, même si son centre est identique aux deux instants.

## Décisions après rejeu

Sept Why gagnent un repère concret avant le geste. Les essais qui ne localisent pas encore la pièce restent réservés, ainsi que le classement maladroit d’une seule entrée. Vingt Check localisent le contrôle, l’ouverture ou l’arrêt minuté. Trois Observed sont proposés à A62–64, où les centres situent le décalage et le contrôle reste incertain. Aux actions 2 et 3, le candidat montre les extrémités mais ne reprend pas le mouvement pendant l’animation. Conserver l’hérité tant que le lecteur perd cette preuve. L’ouverture de A4 est localisée dans le Check. Le résultat conserve l’hérité.

GARE A52 et A53. Les deux charges ont maintenant des provenances distinctes. A52 s’allonge de 30 caractères et A53 n’en économise qu’un. L’identité justifie cette place supplémentaire. A33 reste à alléger. Les sept changements ne diminuent pas les 23 Why de plus de 500 caractères.
