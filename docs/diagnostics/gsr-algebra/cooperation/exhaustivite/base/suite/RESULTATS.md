# B8–B10 · Mesures reproductibles

[Protocole et interprétation](MODELES.md) · [Bilan](README.md)

## Acquisition sur les cinq anneaux sources

| Famille | États appris | Mot trouvé | Compositions évaluées | Commandes |
| --- | --- | --- | --- | --- |
| cycle2 | 62 | yxy | 12 | 4869 |
| cycle3 | 93 | yxyxy | 48 | 5818 |
| cycle4 | 124 | yxyxyxy | 198 | 7568 |
| miroir4 | 124 | yyxyy | 56 | 8178 |
| miroir6 | 186 | yyyxyyy | 232 | 12061 |

Coût initial de la mémoire sur ces cinq sources, en commandes exécutées depuis le départ, **38494**. Ce coût est séparé des essais sur cible.

## Méthodes sur cible

Les colonnes de réussite comptent des propositions valides sur le vrai état initial, sur tous les états accessibles puis sur tous les états du générateur. « Minimum » impose aussi la longueur minimale globale. Une abstention est exclue de ces quatre colonnes. Les cinq cas « loin » exigent précisément cette abstention dans la limite de sept lettres.

### standard · 20 univers

| Méthode | Commandes | Propositions | Départ | Accessibles | Tous | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| court | 15460 | 20 | 20 | 20 | 20 | 20 |
| alternance | 8600 | 20 | 20 | 20 | 20 | 18 |
| palindrome | 2988 | 20 | 20 | 20 | 20 | 20 |
| symetrie | 1448 | 20 | 20 | 20 | 20 | 20 |
| structure | 572 | 20 | 20 | 20 | 20 | 20 |
| structure3 | 532 | 20 | 20 | 20 | 20 | 20 |
| inverse | 14932 | 20 | 20 | 20 | 20 | 20 |
| rappel | 532 | 20 | 20 | 20 | 20 | 20 |
| retrait | 14470 | 20 | 20 | 20 | 20 | 14 |
| initial | 692361 | 20 | 20 | 20 | 20 | 20 |
| vue | 384 | 20 | 20 | 20 | 20 | 20 |
| local | 692361 | 20 | 20 | 20 | 20 | 20 |
| verifie | 692361 | 20 | 20 | 20 | 20 | 20 |

### court · 2 univers

| Méthode | Commandes | Propositions | Départ | Accessibles | Tous | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| court | 380 | 2 | 2 | 1 | 1 | 1 |
| alternance | 182 | 2 | 2 | 1 | 1 | 1 |
| palindrome | 171 | 2 | 2 | 2 | 2 | 2 |
| symetrie | 567 | 2 | 2 | 1 | 1 | 1 |
| structure | 396 | 2 | 2 | 1 | 1 | 1 |
| structure3 | 392 | 2 | 2 | 1 | 1 | 1 |
| inverse | 380 | 2 | 2 | 1 | 1 | 1 |
| rappel | 392 | 2 | 2 | 1 | 1 | 1 |
| initial | 1176 | 2 | 2 | 2 | 2 | 2 |
| vue | 88 | 2 | 0 | 0 | 0 | 0 |
| local | 1176 | 2 | 2 | 2 | 2 | 2 |
| verifie | 1176 | 2 | 2 | 2 | 2 | 2 |

### loin · 5 univers

| Méthode | Commandes | Propositions | Départ | Accessibles | Tous | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| court | 3870 | 5 | 5 | 0 | 0 | 0 |
| alternance | 2028 | 5 | 5 | 0 | 0 | 0 |
| palindrome | 747 | 5 | 5 | 0 | 0 | 0 |
| symetrie | 362 | 5 | 5 | 0 | 0 | 0 |
| structure | 143 | 5 | 5 | 0 | 0 | 0 |
| structure3 | 133 | 5 | 5 | 0 | 0 | 0 |
| inverse | 3738 | 5 | 5 | 0 | 0 | 0 |
| rappel | 133 | 5 | 5 | 0 | 0 | 0 |
| initial | 253979 | 0 | 0 | 0 | 0 | 0 |
| vue | 96 | 5 | 5 | 0 | 0 | 0 |
| local | 253979 | 0 | 0 | 0 | 0 | 0 |
| verifie | 253979 | 0 | 0 | 0 | 0 | 0 |

### retard · 1 univers

| Méthode | Commandes | Propositions | Départ | Accessibles | Tous | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| court | 325 | 1 | 1 | 1 | 1 | 1 |
| alternance | 89 | 1 | 1 | 1 | 1 | 0 |
| palindrome | 97 | 1 | 1 | 1 | 1 | 1 |
| symetrie | 50 | 1 | 1 | 1 | 1 | 1 |
| structure | 27 | 1 | 1 | 1 | 1 | 1 |
| structure3 | 25 | 1 | 1 | 1 | 1 | 1 |
| inverse | 304 | 1 | 1 | 1 | 1 | 1 |
| rappel | 25 | 1 | 1 | 1 | 1 | 1 |
| initial | 310 | 0 | 0 | 0 | 0 | 0 |
| vue | 18 | 1 | 1 | 1 | 1 | 1 |
| local | 3452 | 1 | 1 | 1 | 1 | 1 |
| verifie | 3452 | 1 | 1 | 1 | 1 | 1 |

## Contrôle par cible

Le décompte des états indique les signatures initiales, les signatures après audit, les états accessibles et les états totaux. La colonne « Inverses » donne le nombre de mots admissibles selon le juge sur tous les états. Le symbole ∅ indique une abstention. Le signe × indique une proposition invalide globalement.

Les trois coûts concernent le parcours par longueur, le rappel puis la reconstruction locale après audit. Le jury contrôle aussi toutes les suites observables depuis le départ par exploration du produit des deux automates.

| Groupe | Forme | Taille | Construction | États | Inverses | Rappel | Modèle initial | Après audit | Coûts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| standard | tore | 11 | cycle2 | 22 / 22 / 22 / 242 | 20 | yxy | yxy | yxy | 47 / 11 / 889 |
| standard | tore | 11 | cycle3 | 363 / 363 / 363 / 363 | 1 | yxyxy | yxyxy | yxyxy | 269 / 19 / 24377 |
| standard | tore | 11 | cycle4 | 484 / 484 / 484 / 484 | 1 | yxyxyxy | yxyxyxy | yxyxyxy | 1476 / 35 / 31885 |
| standard | tore | 11 | miroir4 | 484 / 484 / 484 / 484 | 4 | yyxyy | yyxyy | yyxyy | 312 / 25 / 33510 |
| standard | tore | 11 | miroir6 | 726 / 726 / 726 / 726 | 1 | yyyxyyy | yyyxyyy | yyyxyyy | 1766 / 43 / 51608 |
| standard | tore | 13 | cycle2 | 26 / 26 / 26 / 338 | 20 | yxy | yxy | yxy | 47 / 11 / 1152 |
| standard | tore | 13 | cycle3 | 507 / 507 / 507 / 507 | 1 | yxyxy | yxyxy | yxyxy | 269 / 19 / 37580 |
| standard | tore | 13 | cycle4 | 676 / 676 / 676 / 676 | 1 | yxyxyxy | yxyxyxy | yxyxyxy | 1475 / 35 / 48137 |
| standard | tore | 13 | miroir4 | 676 / 676 / 676 / 676 | 4 | yyxyy | yyxyy | yyxyy | 312 / 25 / 51131 |
| standard | tore | 13 | miroir6 | 1014 / 1014 / 1014 / 1014 | 1 | yyyxyyy | yyyxyyy | yyyxyyy | 1766 / 43 / 77329 |
| standard | cisaillement | 11 | cycle2 | 22 / 22 / 22 / 242 | 20 | yxy | yxy | yxy | 47 / 11 / 889 |
| standard | cisaillement | 11 | cycle3 | 363 / 363 / 363 / 363 | 1 | yxyxy | yxyxy | yxyxy | 269 / 19 / 22781 |
| standard | cisaillement | 11 | cycle4 | 484 / 484 / 484 / 484 | 1 | yxyxyxy | yxyxyxy | yxyxyxy | 1476 / 35 / 30819 |
| standard | cisaillement | 11 | miroir4 | 484 / 484 / 484 / 484 | 3 | yyxyy | yyxyy | yyxyy | 312 / 25 / 31692 |
| standard | cisaillement | 11 | miroir6 | 726 / 726 / 726 / 726 | 1 | yyyxyyy | yyyxyyy | yyyxyyy | 1757 / 43 / 49454 |
| standard | cisaillement | 13 | cycle2 | 26 / 26 / 26 / 338 | 20 | yxy | yxy | yxy | 47 / 11 / 1152 |
| standard | cisaillement | 13 | cycle3 | 507 / 507 / 507 / 507 | 1 | yxyxy | yxyxy | yxyxy | 269 / 19 / 33907 |
| standard | cisaillement | 13 | cycle4 | 676 / 676 / 676 / 676 | 1 | yxyxyxy | yxyxyxy | yxyxyxy | 1475 / 35 / 45065 |
| standard | cisaillement | 13 | miroir4 | 676 / 676 / 676 / 676 | 3 | yyxyy | yyxyy | yyxyy | 312 / 25 / 47093 |
| standard | cisaillement | 13 | miroir6 | 1014 / 1014 / 1014 / 1014 | 1 | yyyxyyy | yyyxyyy | yyyxyyy | 1757 / 43 / 71911 |
| court | anneau | 5 | pas 1,2,3 | 15 / 15 / 15 / 15 | 6 | xxxx | xxxx | xxxx | 66 / 78 / 462 |
| court | anneau | 7 | pas 1,2,3 | 21 / 21 / 21 / 21 | 1 | yyxxy × | xxxxxx | xxxxxx | 314 / 314 / 714 |
| loin | tore | 11 | cycle2 | 242 / 242 / 242 / 242 | 0 | yxy × | ∅ | ∅ | 47 / 11 / 54199 |
| loin | tore | 11 | cycle3 | 363 / 363 / 363 / 363 | 0 | yxyxy × | ∅ | ∅ | 269 / 19 / 38941 |
| loin | tore | 11 | cycle4 | 484 / 484 / 484 / 484 | 0 | yxyxyxy × | ∅ | ∅ | 1476 / 35 / 46509 |
| loin | tore | 11 | miroir4 | 484 / 484 / 484 / 484 | 0 | yyxyy × | ∅ | ∅ | 312 / 25 / 48098 |
| loin | tore | 11 | miroir6 | 726 / 726 / 726 / 726 | 0 | yyyxyyy × | ∅ | ∅ | 1766 / 43 / 66232 |
| retard | anneau | 11 | f,f,g,g | 11 / 44 / 44 / 44 | 4 | yyxyy | ∅ | yyxyy | 325 / 25 / 3452 |
