# PIPE, HPDL et TICT · Reconnaître un effet avant de le réutiliser

La [revue antérieure](../pass-5/transformations.md) fournit les comparaisons anglaises de départ. Les décisions ci-dessous sont des recommandations avant contrôle des matrices définitives.

### PIPE

- **A1.** Le sens est inconnu. Pour les ouvertures haute et droite, un quart de tour horaire donnerait droite et bas, l’autre sens donnerait haut et gauche. Le premier ensemble correspond à la cible. Le Why exprime cette correspondance au conditionnel. Le Check compare les deux projections. Si les deux sens conduisent aux mêmes ouvertures, la comparaison ne tranche rien.
- **A13.** L’essai est un clic au niveau d’un intervalle, sans preuve de rotation. Garder le Check, le Why et l’Observed restent réservés. Le total de 152 pixels modifiés ne démontre pas un déplacement.
- **A14–17.** L’essai en (51, 11) distingue les sens, alors que l’ouverture gauche n’est pas encore atteinte. À A17, le premier clic des trois nécessaires s’appuie sur cet ancien constat. La cible diffère du résultat intermédiaire. Pour annoncer cette étape, il faut le témoin situé et une prédiction compatible avec un quart de tour mesuré. Conserver les trois propositions si le rejeu les confirme.

### HPDL

**A24–25 et A32–33.** Le premier réglage prépare la couleur voulue. La nouvelle conclusion de l’Observed reprend le nombre de changements encore prévus et leur cible. Elle ne se déclenche que pour le champ de recoloration et après un contrôle réussi du bon récepteur, des deux valeurs, des autres réglages et de la séquence. Le violet à A24 précède le bleu à A25. Le rouge à A32 précède le vert clair à A33. La correspondance du réglage ne garantit aucune capture au lancement. Conserver les trois champs de ces gestes après comparaison avec la palette.

### TICT

**A16.** Le rôle des couleurs est à revérifier. Sept placements sont à égalité dans le modèle. Le choix garde le nombre de lignes possibles et, entre trois solutions, l’ordre des colonnes puis des lignes. Les positions concurrentes sont listées sans répéter le nom du placement. La réponse en ligne 1, colonne 3 reste une prédiction avant de devenir observable. Garder les trois champs.

**A23–26.** Pour justifier le transfert du clic sur la pièce, la position ancienne doit appartenir à l’ancienne zone de la pièce et la nouvelle commande doit viser le centre calculé de la pièce actuelle. Le geste appris porte sur la pièce, les coordonnées changent. Les retours où elle reste en place ne valident pas le transfert. Le nouveau couple testé à A26 est distinct du précédent. Garder les quatre Why et les huit réserves Check et Observed tant que le suivi des autres pièces ne suffit pas.

### Contrôles locaux

77 tests réussis sur dix fichiers, dont les [nouveaux cas](../../../../tests/sic-lot4-settings-pass6.test.ts) de sens inverse, symétrie, cible intermédiaire et clic hors de la pièce témoin. Les sept producteurs des deux séries passent le contrôle sémantique ciblé de TypeScript. Le contrôle général appartient au gel GitHub Actions.
