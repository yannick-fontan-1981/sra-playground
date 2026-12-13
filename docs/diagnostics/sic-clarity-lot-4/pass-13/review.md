# HANO · relecture P13

## Refus observé

Référence synchronisée avec d4ea4016. Sur [le premier rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49060960472/artifacts/16653633446), le navigateur ordinaire termine en 6 / 10 / 14 / 30 actions et affiche 180 textes préécrits. La navigation de ce diagnostic s’arrête à la première preuve. La position 0 est la grille initiale, présentée comme « Board before action 1 ». La visite finale distingue explicitement cette grille du retour de A1. Elle suit également les liens vers la sélection qui précède chaque pose.

Le premier Why est composé mais refusé. Son empreinte native est `d817b0e6950d4e947167c74eecdcade124a75d4001655d38357a403857f9843a`. Le registre historique demande `74be3c60960970047f77bc7a78e2a0887be6e73d03cd4b813d637dfd302a254a`. L’ancien texte désigne des supports numérotés. Le candidat situe la pièce verte de 7 pixels au sommet gauche en (14, 52), le support central libre en (32, 52) et la pièce de 11 pixels que ce transfert doit dégager. Le Check demande la sélection de la verte. Observed confirme cette sélection. Le déplacement vient seulement à A2.

Pour les 60 Why et les 60 Check les signatures antérieures diffèrent. Les 60 Observed sont sans entrée historique. La qualification par critère reste absente pour ces choix. Elle ne donne aucun droit d’admission collectif. Dans chaque canal, les 60 phrases natives recalculées sont différentes des textes hérités et identiques aux formulations relues en P11.

## Sélections et poses

- Les 30 sélections indiquent la pièce exposée, sa largeur et sa couleur, le support d’arrivée libre ou plus large, la cible marquée et le nombre de transferts restants. Le Check localise le clic. Le retour confirme la sélection sans anticiper le transfert.
- Les 30 poses s’appuient sur le cadre initial du plan et sur la sélection confirmée par le geste précédent. Le Check indique la destination et l’état attendu du départ. Le retour distingue le support vidé, la nouvelle pièce accessible ou la pile finale. Aux actions 6, 16, 30 et 60, la première image du retour permet de vérifier la pile avant la transition.
- Aux actions 4, 12, 24 et 46, la destination vide à droite reçoit la base de la pile. Ce seul indice ne démontre pas qu’une pose est définitive. À A34 la jaune de 11 pixels prépare la réception de la verte de 7 à A36. A40 dégage à nouveau la jaune. A42 la dépose sur la pièce de 15 au centre. Le plan distingue la préparation du but final.

La simulation de [moves.mjs](moves.mjs) vérifie les 30 transferts contre les clics de F, l’ordre des pièces, les tailles, les supports, les suites annoncées et les quatre piles finales. Les clics et la simulation ne sont utilisés que par les tests. L’audit natif contrôle séparément les commandes, les effets, les budgets, la trace et chaque reçu. [negative.mjs](negative.mjs) retire chaque preuve, modifie un fait ou le texte hérité et tente de substituer un autre retour ou une autre grille à révision égale. [links.mjs](links.mjs) rapproche chaque lien du cadre natif correspondant après la visite en Chromium.

La longueur des Why (51 à 81 mots, médiane 70,5) et le rappel systématique de la prédiction lors d’une pose limitent la concision. La fidélité des détails et des dépendances justifie de garder les formulations actuelles pour cette campagne.

## Empreintes du navigateur

[Diagnostic 49061325208](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061325208/artifacts/16654078157) sur `2b16fa17ad6d6250df6e41bb046367c88b56e4fa`. Mesure initiale sans instrumentation puis capture distincte sur une copie de diagnostic. Après normalisation de la session, la comparaison des 180 champs isole uniquement `facts.depthBound`. A1 Why vaut `792bbe3dbc8701c88b3684abb8fac36610a38877f6bd78d72e23ab8825da3663` en Chromium. La profondeur vaut 128 dans la session ordinaire et de 40 à 26 dans le rejeu natif, en diminuant par transfert dans chaque niveau. Aucune preuve requise ne manque.

[verify-ordinary.mjs](verify-ordinary.mjs) reconstitue les deux signatures complètes à partir des tickets natifs dans des copies de test. La preuve manquante ou une profondeur de 127 doit échouer. Les 92 correspondances GRIL précédentes et les 180 nouvelles sont contrôlées séparément et leur union est vérifiée. Aucune règle du lecteur, aucun plafond et aucun choix ne changent. Le contrôle final compare la variante de chaque champ au condensat effectivement rendu dans le navigateur ordinaire.
