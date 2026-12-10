# GIGO — Quand déplacer une salle et quand la sélectionner

Le [run 48474411488](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48474411488) a exécuté les six niveaux depuis L1 sur `1cbf184b1993db969491a811fd242a7ecadd962f`. [Les préfixes, la trace et les limites](../native-1cbf184b/GIGO-route-comparison.json) correspondent à F. Le [reçu](../native-1cbf184b/GIGO-receipt.json) comporte 70 commandes, sans récupération.

Le [catalogue](GIGO-editorial-1cbf184b.json) relie chaque paire exacte aux événements de la [preuve native](../native-1cbf184b/GIGO-source-proof.json.gz). **25 admissions sur 210 champs, 185 orange et aucun triplet admis.** Les Why admis sont A14–15 et A66–70. Les Check admis sont les seize sélections et les deux essais A25–26. Les 70 Observed restent orange.

| Niveau | Actions | Why admis | Check admis | Décision à suivre |
| --- | --- | ---: | ---: | --- |
| 1 | A1–6 | 0 | 1 | La grande salle emporte deux salles. Après A3, A4 sélectionne celle dont l’ouverture doit encore se déplacer. |
| 2 | A7–15 | 2 | 2 | A9 et A13 placent les ouvertures. A14 sélectionne la salle 9 × 7 pour libérer la case du trajet à A15. |
| 3 | A16–24 | 0 | 2 | Quatre Right après A16 placent la première ouverture. A21 sélectionne la salle qui emporte la source. |
| 4 | A25–37 | 0 | 4 | Deux essais de Down échouent. A27–29 déplacent quatre salles avec leur enveloppe. A31–32 déplacent le mur avant le dégagement A33. |
| 5 | A38–56 | 0 | 5 | A48–49 libèrent des cases du passage. A50 déplace une section du mur. A52 réserve de la place à une autre salle. |
| 6 | A57–70 | 5 | 4 | A65 place la source à sa position finale. A66–68 alignent la salle 19 × 34. A69–70 règlent séparément la salle 13 × 13. |

## Les trois positions à distinguer

**A1.** L’hérité dit où va l’ouverture au prochain pas et où elle devra se trouver pour laisser passer la ligne. Le candidat conserve ces deux positions et ajoute le départ, le transport de deux salles et le coût de six commandes.

> This step may move the opening of this room at pixel (10, 24) to pixel (10, 26). The remaining route may bring this opening to pixel (12, 28).

Mais il associe ensuite la connexion à la source en (40, 30), son emplacement avant Down. La ligne projetée part de (40, 32). La source se déplace avec les salles. Dans **59 des 68 décisions de salle**, `choice.facts.source.before` diffère du départ de `connection.projection.projectedPaths.paths[0]`. L’emplacement initial est exact. Le lecteur doit cependant deviner que ce point change avant la connexion. À A2 et A7 il coïncide avec le départ final mais la source bouge entre les deux. Les Why restent orange dans ces 61 cas.

**A25–27.** Le témoin d’A23 lie Down à une arrivée antérieure. Les deux Why perdent cette relation et le second laisse inexpliqué le nouvel essai. Le premier vise (24, 27), le second (23, 28). Les deux Check sont admis car `preview.peers=[]` écarte la comparaison héritée avec des pièces inexistantes. Chaque retour montre une région temporaire de 143 pixels connectés à la première image, puis un plateau identique au départ. L’Observed candidat perd cette animation. A27 reprend la connexion par Left, avec une ouverture attendue en (51, 41), à deux gestes de (49, 41). Le lien avec les deux essais réfutés manque encore.

**A52.** La salle 26 × 17 occupe encore une partie de l’emplacement futur de la salle 28 × 17. Down dégage la ligne 32, colonnes 17 à 42, avant la sélection A53. Le texte de 117 mots répète les coordonnées des deux salles et perd le fil du choix. Le fait décisif est dans `clearance.conflict`, `clearance.footprint` et `laterRoom.opening`.

**A69–70.** Le Check de sélection distingue le nouveau surlignage du déplacement physique. Le Why de Down nomme l’ouverture à déplacer de (23, 26) à (23, 27), la source désormais fixe en (43, 22), la sortie en (7, 24) et l’unique commande restante. Le coût garde son statut de trajet retenu. Le Check de mouvement perd la direction explicite de l’hérité, comme pour les 51 autres translations. L’Observed “SIC completed level 6.” perd la preuve de la ligne continue à l’image 43.

## Vérifications et note

Les 140 observations et les 69 raccords consécutifs ont été comparés par empreintes. Les ancrages de murs, couleurs du surlignage et positions de la source ont été confrontés aux pixels. Aux six fins de niveau, le premier témoin retrouvé combinant les parois attendues et un chemin de même couleur de la source à la sortie est respectivement l’image 30, 44, 25, 42, 33 et 43 de `publicAfter.frames`, numérotées à partir de 1. Les 68 décisions de salle sont reconstruites par le producteur du lot. Les deux essais préparés conservent seulement le rendu exact des clauses capturées. L’installation isolée du catalogue vérifie les données, sans inspection du navigateur.

**3,0/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **2,5** pour les lieux identifiables mais les séries de coordonnées trop longues. Fidélité **2,5** pour la distinction entre trajet minimal et retenu, limitée par l’ambiguïté sur la source et la perte de direction. Enchaînement **2** car les deux refus et les retours physiques disparaissent. Preuves **3** avec les trois positions de l’ouverture, insuffisamment exploitées après l’action. Couverture candidate **5**, avec 29/29 moments mécaniques sur 21 variantes de Why, les bornes et les deux réfutations. La couverture reste entière sur 48/48 moments en ajoutant chaque sélection et le pas suivant. La note historique F de 2,1/5 porte toujours sur ses trois échantillons.

**Suite exacte** — À A1 et A27, distinguer la source actuelle, sa translation immédiate et le départ de la ligne dans la configuration finale. Remettre le sens du déplacement dans chaque Check de translation. Comparer les Observed à la preuve physique à A25–26, A33, A52 et A70.
