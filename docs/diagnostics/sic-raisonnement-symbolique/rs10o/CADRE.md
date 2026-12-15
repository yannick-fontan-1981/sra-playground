# RS-10O · Contrôle du cadre après échange des axes

Avec le moteur `4dfbb410e`, l’ordinaire et le miroir atteignent chacun les six crédits en 153 gestes. Le troisième essai finit au plafond mural du L3 après 67 commandes, dont 27 au L3 en 23 secondes. La trace complète n’a pas été émise à l’arrêt du processus. Le [résultat partiel](axes-avant.json) conserve les deux crédits, les empreintes des niveaux et les dernières commandes. Ne pas compter ces commandes comme des tickets vérifiés.

## Première divergence explicable

On peut reconstruire la mémoire disponible après les 24 premières commandes sur les images publiques transformées du témoin. La seconde forme prise au L1 occupe une fenêtre de quatre pixels de large et cinq de haut. À l’entrée L3 la fenêtre retrouve exactement l’ancien motif vide, et seule une bordure de cinq par cinq contient cette fenêtre. L’ancien lecteur exige deux dimensions égales à la largeur de la forme transférée. Le rejet du premier plan peut ainsi précéder la recherche. Tester cette cause séparément sur l’entrée publique du L3.

## Prévision

C01 suggère la correspondance avec le témoin antérieur si le motif de la région observée à vide se retrouve. C03 et P03 éprouvent le contour sur les deux axes avec les marques mesurées. La région où la forme est apparue peut être plus petite que son cadre. L’appartenance suppose un contour complet, compatible et unique. Un cadre non fermé, deux cadres possibles, une marque absente, un déplacement du témoin non expliqué ou une confusion entre objet et cadre doivent entraîner l’abstention. Les accès doivent ensuite être confirmés sur les pixels après chaque opération.

Comparer la décision obtenue au retour de l’ancien lecteur avec sa condition de largeur. Garder les deux parcours réussis, puis comparer leur chemin au moteur révisé à partir de toutes leurs observations publiques. Pour le nouveau moteur, vérifier la vue à axes échangés depuis L1 et les témoins ordinaires selon les mêmes limites. Aucune dimension, position, palette ou orientation absolue n’est imposée au moteur.
