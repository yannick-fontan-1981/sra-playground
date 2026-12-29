# PicoKosmos · PICO

Les vingt dessins originaux d’Aymeric du Peloux sont conservés dans leur ordre et avec leur notice dans levels.ts. Voir la [spécification commune](../../../docs/creation-jeux-arc-agi-3.md).

Les actions 1 à 4 déplacent le pion bleu vers le haut, le bas, la gauche ou la droite. Une caisse peut être poussée seule vers une case libre. Mur, bord ou deuxième caisse laissent le plateau et l’historique intacts. Le sol des cibles reste visible sous le pion. Une caisse placée devient verte. Aucun budget de jeu ni échec automatique. Une impasse peut être annulée ou réinitialisée.

Annuler restaure le dernier déplacement du niveau. Recommencer le niveau conserve le crédit des niveaux précédents. Recommencer la série repart de 1. La dernière poussée crédite le niveau et affiche le plateau terminé avant le passage automatique au suivant. En entraînement par sélection directe ou en fin de série, le plateau terminé reste affiché avec WIN.
