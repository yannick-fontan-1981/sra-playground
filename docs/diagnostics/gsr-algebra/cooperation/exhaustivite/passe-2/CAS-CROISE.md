# Épreuve croisée · Deux observateurs et une ouverture mobile

**Question.** Deux agents doivent faire passer une pièce, sans rotation, entre deux bords qui se rapprochent. L’instruction reçue est « conserver 20 mm de jeu ». Quelles décisions restent garanties si le sens du message et les instants de mesure sont incertains ?

Ce cas compose les cinq domaines. Il n’ajoute aucune ligne au score du catalogue.

## Données du problème

- La pièce est rigide, large de 100 mm. Son centre latéral x est fixe pendant le passage. Les deux bords occupent toute la profondeur du passage.
- Dans un même repère, le capteur gauche a lu 0 mm et le droit 155 mm. Ces deux lectures sont exactes à leurs instants respectifs, mais rien ne les dit simultanées.
- Chaque lecture a entre 0 et 2 secondes d’ancienneté au moment de la décision. Chaque bord se rapproche à une vitesse arbitraire comprise entre 0 et 2 mm/s, indépendamment de l’autre.
- La manœuvre immédiate dure 3 secondes. On exige la marge durant tout le passage, contacts à la marge admis.
- Deux conventions de communication sont admises. A impose 20 mm **au total**, sans chevauchement. B impose 20 mm **de chaque côté**. Le message ne tranche pas.

## Résolution

**Langage.** Les deux lectures sont compatibles avec une ouverture mesurée de 155 mm. Traduire A en contraintes de non-chevauchement et largeur minimale 120 mm. Pour B, demander séparément x−50−gauche ≥ 20 et droite−x−50 ≥ 20.

**Systèmes distribués.** Les nombres reçus ne constituent pas une photographie. Au pire, chaque mesure aura 5 secondes à la fin du passage. On ne peut pas utiliser 155 mm comme largeur garantie à cet instant. Avec des âges réellement simultanés mais inconnus, il faudrait garder cette dépendance lors du calcul.

**Continu.** En intégrant la borne de vitesse, le bord gauche peut atteindre 10 mm et le droit 145 mm. L’écart minimal est 135 mm. Les deux bornes sont atteignables ensemble en prenant les deux lectures âgées de 2 secondes et les deux vitesses constamment maximales. Le rapprochement monotone assure que la fin est le pire instant.

**Géométrie.** Pour A, les centres robustes forment [60,95] mm et le jeu total minimal vaut 35 mm. Pour B, le centre devrait simultanément satisfaire x ≥ 80 et x ≤ 75. L’ensemble des choix garantis est vide. Le meilleur centre 77,5 mm ne garantit que 17,5 mm de chaque côté.

**Composition.** Une position unique doit fonctionner pour toutes les lectures admissibles du message et toutes les trajectoires compatibles. La position 77,5 mm convient sous A. Sans clarification, il faut refuser de certifier le passage immédiat. Une réalisation immobile reste compatible avec les observations et autoriserait B. L’absence de garantie ne prouve donc pas l’impossibilité physique.

## Deux variations qui changent la décision

1. Les deux capteurs confirment les mêmes positions au moment du départ. La durée d’exposition maximale devient 3 secondes. Les extrémités défavorables sont 6 et 149 mm. L’ensemble des centres satisfaisant B est [76,79] mm. Le centre 77,5 mm satisfait les deux lectures sans nouvelle question linguistique.
2. La clarification confirme A mais coûte 2 secondes sans nouvelle mesure. L’exposition maximale devient 7 secondes. Les extrémités sont 14 et 141 mm. Il reste 27 mm de jeu total et le centre 77,5 mm convient. Si la réponse demande 4 secondes, l’exposition atteint 9 secondes et le pire jeu total tombe à 19 mm. La clarification arrive trop tard pour garantir la manœuvre même sous A.

**Repères mobilisés.** Z01, T02, T09, E11-12, E12-13, E13-11, E14-03, E15-13, E16-05 et E16-06. La nouveauté de la scène ne suffit pas à créer une capacité. Un prochain test pourrait lever l’hypothèse de monotonie ou permettre aux bords de réagir à la commande.
