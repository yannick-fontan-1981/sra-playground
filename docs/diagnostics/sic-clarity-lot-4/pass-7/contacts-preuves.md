# Contacts, sélection et preuve de progression

Référence aa6ff4d0, comparaisons [SC25](../pass-6/examples/SC25.md) et [GABA](../pass-6/examples/GABA.md). Les conclusions éditoriales attendent les reçus du gel.

## SC25

A152. Le changement de l'objet reste incertain malgré la position mesurée du personnage. A153. La région héritée s'étend de la colonne 34 à 37 et de la ligne 14 à 17. Son centre est donc (35,5 / **15,5**). Le centre de départ de la projection est (35,5 / **14,5**). L'égalité exigée par la passe 6 est fausse. Le centre projeté se trouve dans la région changée. La position de grille et le centre d'une région de pixels changés n'ont aucune raison d'être identiques. Il suffit de localiser le changement sur le plateau final, sans attribuer la région à la pièce. Les révisions, le niveau, l'unicité de la région, les empreintes de plateau, le geste et le constat de contact absent restent nécessaires. Une origine hors de la région ou un reçu contradictoire empêche la composition.

Pour les copies, les indications visuelles demeurent au premier emploi. Une fois l'emplacement de la case indiqué, le rang porte sur cette même case. L'alignement et la couleur se rapportent à l'encart et au passage déjà situés. Le dernier clic teste séparément l'animation et l'ouverture.

## GABA

Les masques de largeur égale restent distincts uniquement si leur couleur ou leur nombre de pixels fournit un témoin lisible et unique. La distinction des indicateurs de cinq et un pixels reste celle de deux appariements. A346–347 ne démontre aucune variation de largeur.

A357. Une tuile sur quatre a changé de couleur à A356. Down est impossible immédiatement car la case de la tuile serait occupée. Left amorce le détour et la colonne 1 permet de prévoir Down. Le point de lâcher et la case de réception apparaissent ensemble. Les deux coûts de neuf pas sont des coûts d'approche vers la même position. Le meilleur coût parmi les routes complètes comparées porte sur 91 commandes, avec encore quatre groupes à traiter. Ce coût ne justifie pas à lui seul Left plutôt que Right.

## Tests locaux

43 tests dans sic-lot4-contact-evidence-pass5 et pass6, sic-choice-lot4-series5 et sic-cargo-expectation. Le dernier rejoue le reçu natif du changement de groupe, avec contrôle du point de lâcher et de la destination. L'épreuve du changement décentré est complétée par des origines hors région et contradictoires.
