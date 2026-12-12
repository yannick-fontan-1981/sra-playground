# Série 4 · Que peut-on réellement observer ?

**Quatre contre-épreuves, aucune nouvelle signature.** Cette passe examine la perte d’information du constat. Elle ne réévalue pas les jeux entiers. Les instantanés décisionnels et les retours sont confrontés séparément. Les trois premières recherches gardent leur note de campagne 5. SS07 est noté sur la série 1.

## Une variation de pixels suffit-elle ?

Le [diagnostic](checks/motion.py) compare les composantes connexes de même couleur qui gardent exactement leur forme et dont le masque est unique dans chaque image. Il rejette les doublons et lie les deux images aux références de la commande. Les [mesures](checks/motion.json) sont en coordonnées natives à partir de zéro. Dans Playground, les coordonnées en anglais commencent à un.

| Action | Pourquoi et contrôle attendus | Constat hérité et perte dans le candidat | Décision |
|---|---|---|---|
| RE86 A263 | Approcher les marques. Contrôler le centre du contour jaune. | Le texte hérité distingue le contour mobile et les autres formes. Le candidat compte 82 pixels. Le contour de 72 pixels se décale de trois vers le haut. Son intérieur suit le même décalage. | Garder le texte hérité. Une translation ne suffit pas pour identifier la forme. |
| BP35 A1 | Essayer Right vers l’ouverture. Le point suivi doit atteindre le pixel public (28, 40). | Le constat hérité suit la colonne de la pièce, avec des coordonnées natives. Le candidat suit un motif décalé. Deux petites composantes se déplacent de six pixels. Le retour comporte cinq images. | Garder l’orange. Aligner l’origine du repère et le centre suivi avant de parler d’une même pièce. |
| M0R0 A48 | Déplacer l’obstacle vers la gauche, garder les deux pièces fixes. | Le candidat compte dix pixels. Un carré de quatre pixels est décalé de quatre vers la gauche. Le constat hérité décrit aussi le sol découvert et les deux positions inchangées. | Garder l’orange. Exiger la preuve des invariants et de l’identité de l’obstacle. |

Un masque peut décrire le fond. Même une correspondance unique ne garantit donc ni la sélection ni le rôle de la pièce. Les reçus de ces trois commandes ne contiennent pas de `nativeCheck.observationFacts` utilisable directement. Une correction du producteur natif devra être suivie d’un rejeu depuis L1.

## Une mesure existe déjà à SS07 A28

Le trajet appelle Down. Le contrôle cible la pièce orange et les passages. Le constat hérité indique le mouvement de la pièce orange et la stabilité de la verte. La première composition ne donne que 31 pixels modifiés. Le reçu contient les positions avant et après sous `relay_pair`. Dans [observed-relay-pose.ts](../../../../src/sic/observed-relay-pose.ts), la branche de mouvement requiert actuellement un appui maintenu ou une réflexion. Les deux sont absents ici. La première action du trajet suivant peut donc être préparée avec plus d’information que le candidat n’en expose.

[Le filtre](checks/relay.py) trouve [34 retours à relire](checks/relay.json) parmi les 99 Observed orange de SS07. Il écarte notamment les nouveaux appuis, les charges déplacées et les passages qui changent. Une mesure des deux positions n’autorise aucune conclusion sur la solidité du sol. Commencer à A28, confronter à A25 et A314 et vérifier A216, puis A333–345 et A349–366. Aucune admission automatique sur cette liste.

Pour reproduire ces recherches, passer à `motion.py` le répertoire des reçus natifs décompressés. Pour `relay.py`, ajouter en second argument le dossier extrait de l’artefact Chromium de campagne 6.
