# Poignées et dimensions — HDDM

Jeu expérimental en huit salles conforme au [contrat commun](../../../docs/creation-jeux-arc-agi-3.md). Le moteur et les salles proviennent de la [démo originale](demo.html).

La grille de 64 × 64 pixels contient sept colonnes et neuf rangées de cases de sept pixels. La partie conserve sa permutation des couleurs. Chaque curseur interprète les sols, les murs et les caisses selon ses propres couleurs. Les poignées définissent les faces utilisables. Le poids peut exiger plusieurs porteurs. Les plaques commandent les portes.

- Les actions 1 à 4 déplacent le curseur vers le haut, le bas, la gauche ou la droite. Un refus laisse le plateau en place et produit un retour visuel.
- Espace (action 5 du lecteur, 8 dans la démo) déclenche les mécanismes puis inverse la prise du curseur actif, même en cas de refus du mécanisme.
- Un clic (action 6) sélectionne un curseur sur la grille ou dans la colonne de gauche. Cliquer sur le curseur actif du plateau inverse sa prise seule. Cliquer sur une caisse tenue sans occupant libère les prises. Un clic sans cible ne modifie pas le plateau.
- Z (action 7) restaure le dernier état mémorisé, y compris à travers un passage de salle. R reprend la salle et vide cet historique. Un redémarrage complet revient à la première salle.

Les compteurs de gestes ne limitent pas la partie. Tous les objectifs doivent être satisfaits ensemble. Le moteur crédite la salle et charge la suivante après 240 ms de retour visuel. Il déclare la victoire à la dernière salle ou dès la réussite de la salle choisie en entraînement.
