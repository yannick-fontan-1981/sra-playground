# CGWL · Le même geste teste deux marques différentes

Les trois essais A32, A126 et A127 avaient leurs neuf champs orange. Les 14 gestes relus figurent dans [readings.json](readings.json). Archive 16460431831, source bdb3c184. L’image avant commande et le retour de l’essai ne sont jamais interchangeables.

| Essai | Why, témoin antérieur | Check après Right | Observed après les 22 images |
|---|---|---|---|
| L3 A32 | L2 A23, une forme avait couvert une marque semblable | Depuis la colonne 13, entre les lignes 28 et 29, regarder le pixel (17, 27) | Même centre final, la marque n’a pas prédit un déplacement durable |
| L6 A126 | L5 A104, même commande et même décalage relatif entre centre et marque | Colonne 13, entre les lignes 12 et 13, regarder (17, 12) | Même centre et mêmes commandes disponibles. Cette marque ne justifie pas la suite envisagée. |
| L6 A127 | L5 A103, témoin distinct pour la marque voisine | Depuis le même centre, regarder une ligne plus haut en (17, 11) | Retour final identique, cette seconde marque ne prédit pas non plus une arrivée durable |

**Avant le geste**, l’ancienne attente demandait de vérifier que des pièces semblables restent immobiles. La liste des autres pièces suivies est vide. Le Check se concentre désormais sur le centre et la couverture de la marque quand l’image se stabilise. La coordonnée fractionnaire indique un centre entre deux lignes. Le Why donne le niveau où une commande a déjà permis de recouvrir un indicateur de même type. Le changement de repère explique la répétition de Right.

**Après le geste**, les 160 pixels connectés entre (1, 1) et (41, 41) et les deux autres zones de la première image sont conservés. Le texte distingue cette animation de la position finale. Le retour réfute localement la prédiction et laisse les commandes disponibles. A33 et A128 montrent une approche différente. Rien ne permet de condamner Right partout ni de déduire une nouvelle règle de déplacement.

Les témoins A31 et A125 bornent les changements de niveau. A76–77 et A93–94 restent intacts. Les [contre-épreuves](preview.test.mjs) déplacent et tournent la scène, modifient la couleur, retirent une preuve et contredisent le verdict. Le contrôle refuse aussi de conclure sur une seule image d’animation.
