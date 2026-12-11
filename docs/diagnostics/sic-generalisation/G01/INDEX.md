# G01 · Répertoire des hypothèses

Chaque ligne décrit une règle à éprouver. Les nombres portent sur la prédiction des **commandes historiques** rapprochées de la règle. Une commande peut servir plusieurs capacités. Chaque témoin a ici une seule entrée principale pour faciliter la recherche.

[Bilan](README.md) · [Règles et conditions](regles.csv) · [Variations à construire](epreuves.csv) · [Démarches observées](demarches.csv) · [Comparaison avec F](comparaison.csv)

| Code | Raisonnement proposé | Confirmée | Contredite | Non vérifiée | Témoins |
| --- | --- | ---: | ---: | ---: | --- |
| R01 | Mesurer une commande | 0 | 0 | 9 | D01 · D18 · D23 · D47 · D53 · D54 · D68 · D83 · D92 |
| R02 | Attribuer un changement | 3 | 0 | 5 | D02 · D08 · D11 · D15 · D51 · D58 · D67 · D69 |
| R03 | Choisir une expérience discriminante | 0 | 0 | 6 | D16 · D46 · D73 · D75 · D87 · D95 |
| R04 | Décider de répéter un essai | 1 | 0 | 1 | D80 · D91 |
| R05 | Changer de vue sans perdre les candidats | 1 | 0 | 2 | D40 · D86 · D90 |
| R06 | Rendre une interaction accessible | 3 | 0 | 5 | D13 · D14 · D22 · D31 · D45 · D61 · D66 · D88 |
| R07 | Reconstruire un trajet | 3 | 0 | 4 | D20 · D21 · D34 · D39 · D42 · D71 · D84 |
| R08 | Préserver une condition encore nécessaire | 3 | 1 | 2 | D03 · D25 · D38 · D70 · D76 · D77 |
| R09 | Composer un programme ou des transformations | 2 | 0 | 4 | D04 · D05 · D43 · D52 · D57 · D89 |
| R10 | Transposer une relation entre exemples | 0 | 0 | 6 | D10 · D35 · D36 · D48 · D49 · D94 |
| R11 | Reconnaître et revalider un rôle | 3 | 0 | 2 | D37 · D55 · D56 · D81 · D82 |
| R12 | Distinguer contact et compatibilité | 0 | 0 | 4 | D09 · D26 · D30 · D60 |
| R13 | Satisfaire plusieurs contraintes spatiales | 1 | 0 | 7 | D07 · D19 · D32 · D33 · D44 · D64 · D74 · D79 |
| R14 | Prolonger une séquence | 0 | 0 | 4 | D12 · D50 · D72 · D93 |
| R15 | Suivre des objets qui changent de place | 1 | 0 | 2 | D24 · D59 · D85 |
| R16 | Exploiter une évolution temporelle | 1 | 0 | 4 | D06 · D27 · D28 · D29 · D97 |
| R17 | Compléter ou réparer un motif | 1 | 0 | 2 | D41 · D63 · D78 |
| R18 | Réduire un écart quantitatif | 1 | 0 | 2 | D17 · D62 · D65 |
| R19 | Réviser une projection contredite | 1 | 0 | 0 | D96 |
| R20 | Arbitrer entre explorations possibles | 0 | 0 | 1 | D98 |

## Lire une hypothèse avec ses témoins

Depuis ce dossier, lancer `python3 catalogue.py R04` pour examiner les répétitions. D91 isole un témoin, LS19 un jeu, P04 les suites qui mentionnent explicitement la primitive. Les variantes sont des propositions.

Page calculée par catalogue.py. La répartition est une décision d’analyse.
