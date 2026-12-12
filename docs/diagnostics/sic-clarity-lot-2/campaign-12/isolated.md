# Quatre gestes isolés

Chaque ligne est relue entre le geste précédent et le suivant. Le retour est utilisé exclusivement pour Observed. Les trois signatures sont indépendantes. Les [tests](isolated.test.mjs) changent les preuves et les positions pour contrôler ce qui doit rester indéterminé.

| Geste | Why | Check | Observed et portée pour la suite |
|---|---|---|---|
| BP35 L9 A361 | Une tuile semblable a déjà inversé la chute. Le trajet demande maintenant une chute vers le bas. | Comparer la pièce en ligne 7, colonne 1 et son appui en ligne 8 avec la nouvelle vue. Surveiller la tuile en ligne 1, colonne 6 si elle reste visible. | Les repères remontent ensemble de deux lignes dans l’image. La pièce reste sur son appui. La tuile sort du champ. Il faudra un mouvement pour confirmer l’inversion. |
| COLM L3 A39 | Up a laissé les deux carrés en place. Down est le premier essai restant pour prévoir comment les réunir. | Partir des coins (38, 3) et (44, 3) des deux carrés de 2 × 2 pixels, en ordre colonne puis ligne. | Trois carrés correspondent en (41, 3), (47, 3) et (35, 9). Retenir les deux plus proches fabriquerait un mouvement non prouvé. |
| CWSE L3 A10 | Au L2 A8, le clic en (62, 56) a amené une pièce sur la marque. Essayer la nouvelle marque en (56, 50). | Suivre la pièce centrée en (50, 56) jusqu’à la fin de l’animation. | La pièce recouvre la marque. Une marque apparaît à l’ancienne position. La prédiction vaut dans cette disposition. |
| CATR L5 A110 | Comme à A109, modifier une bande orange en conservant les deux bandes cyan du bas. | Clic en (11, 48). Vérifier les cinq pixels des lignes 46 à 50 en colonne 11 et les bandes des colonnes 11 et 32 aux lignes 54 à 58. | La bande devient cyan. Les deux bandes du bas sont restées cyan sur les huit images. Les trois bandes surveillées concordent. |
