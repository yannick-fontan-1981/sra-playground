# B12–B13 · Mesures du transfert de règles

[Protocole, contrôles et limites](B12-B13.md) · [Bilan](README.md)

## Retrait de chaque souvenir, sans essais sur cible

| Retiré | Propositions hors mémoire restante, longueur ≤ 7 | Retrouvé |
| --- | --- | --- |
| yxy | ∅ | non |
| yxyxy | yxyxy | oui |
| yyxyy | yyxyy | oui |
| yxyxyxy | yxyxyxy | oui |
| yyyxyyy | yyyxyyy | oui |

## Propositions figées avant les cibles

Une règle, 9 mots. yxy, yxyxy, yyxyy, yxyxyxy, yyyxyyy, yxyxyxyxy, yyyyxyyyy, yxyxyxyxyxy, yyyyyxyyyyy.

Deux règles au plus, 18 mots. yxy, yxyxy, yyxyy, yxyxyxy, yyxyxyy, yyyxyyy, yyxyyxyy, yxyxyxyxy, yyxyxyxyy, yyyxyxyyy, yyyyxyyyy, yxyxyxyxyxy, yyxyxyxyxyy, yyxyyxyyxyy, yyyxyxyxyyy, yyyxyyyxyyy, yyyyxyxyyyy, yyyyyxyyyyy.

Avec les puissances des actions après analyse du premier banc, 40 mots.

## Premier banc · 22 cibles

« Minimum disponible » compte les univers où la liste prioritaire contient un inverse global minimal avant tout essai. Pour les autres colonnes, chaque méthode teste sa liste puis le reste des 4 094 mots si nécessaire. Elle s’arrête au premier succès apparent depuis le départ. « Valide » exige ensuite le retour dans tous les états réels. Les commandes incluent le repli éventuel.

| Groupe | Cas | Priorité | Mots | Minimum disponible | Arrêt sur priorité | Valide | Minimal | Commandes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| longueur | 8 | memoire | 5 | 0 | 0 | 4 | 4 | 102616 |
| longueur | 8 | simple | 9 | 6 | 8 | 8 | 6 | 580 |
| longueur | 8 | compose | 18 | 6 | 8 | 8 | 6 | 956 |
| longueur | 8 | palindrome | 94 | 6 | 8 | 8 | 6 | 4645 |
| longueur | 8 | blocs | 12 | 6 | 8 | 8 | 6 | 700 |
| combinaison | 6 | memoire | 5 | 0 | 0 | 6 | 6 | 112138 |
| combinaison | 6 | simple | 9 | 0 | 2 | 6 | 4 | 104408 |
| combinaison | 6 | compose | 18 | 4 | 6 | 6 | 4 | 730 |
| combinaison | 6 | palindrome | 94 | 4 | 6 | 6 | 4 | 3882 |
| combinaison | 6 | blocs | 12 | 4 | 6 | 6 | 4 | 530 |
| irregulier | 6 | memoire | 5 | 0 | 0 | 2 | 2 | 60761 |
| irregulier | 6 | simple | 9 | 0 | 0 | 2 | 2 | 60525 |
| irregulier | 6 | compose | 18 | 0 | 6 | 0 | 0 | 730 |
| irregulier | 6 | palindrome | 94 | 0 | 6 | 0 | 0 | 3882 |
| irregulier | 6 | blocs | 12 | 0 | 6 | 0 | 0 | 530 |
| loin | 2 | memoire | 5 | 0 | 0 | 0 | 0 | 45763 |
| loin | 2 | simple | 9 | 0 | 1 | 0 | 0 | 41988 |
| loin | 2 | compose | 18 | 0 | 2 | 0 | 0 | 201 |
| loin | 2 | palindrome | 94 | 0 | 2 | 0 | 0 | 1043 |
| loin | 2 | blocs | 12 | 0 | 2 | 0 | 0 | 153 |

## Modèle complet · 22 cibles initiales et 8 supplémentaires

Les colonnes de mots donnent le premier inverse jugé minimal, le choix des schémas vérifiés sur modèle, le choix enrichi des puissances, puis le choix après recherche de toute solution plus courte. ∅ indique une absence de proposition. Le dernier nombre compte les compositions évaluées par cette recherche complémentaire. Les commandes d’apprentissage sont comptées séparément des essais locaux.

Bilan après recherche complémentaire sur les 30 cibles. **22 minima et 8 absences exactes dans la borne**, pour 2024595 commandes de reconstruction locale.

| Banc | Groupe | Forme | Taille | Loi | Largeur | États accessibles | Juge | Schémas | Enrichi | Final | Commandes | Compositions |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| initial | longueur | anneau | 23 | cycle5 | 1 | 115 | yxyxyxyxy | yxyxyxyxy | yxyxyxyxy | yxyxyxyxy | 6510 | 478 |
| initial | longueur | anneau | 23 | cycle6 | 1 | 138 | yxyxyxyxyxy | yxyxyxyxyxy | yxyxyxyxyxy | yxyxyxyxyxy | 8060 | 1904 |
| initial | longueur | anneau | 23 | miroir8 | 1 | 184 | yyyyxyyyy | yyyyxyyyy | yyyyxyyyy | yyyyxyyyy | 11160 | 494 |
| initial | longueur | anneau | 23 | miroir10 | 1 | 230 | yyyyyxyyyyy | yyyyyxyyyyy | yyyyyxyyyyy | yyyyyxyyyyy | 14807 | 1952 |
| initial | combinaison | anneau | 23 | cycle3 | 2 | 138 | yyxyyxyy | yyxyyxyy | yyxyyxyy | yyxyyxyy | 14141 | 252 |
| initial | irregulier | anneau | 23 | cycle3 | 2 | 115 | ∅ | ∅ | ∅ | ∅ | 11607 | 2844 |
| initial | combinaison | anneau | 23 | cycle3 | 3 | 207 | yyyxyyyxyyy | yyyxyyyxyyy | yyyxyyyxyyy | yyyxyyyxyyy | 31061 | 2042 |
| initial | irregulier | anneau | 23 | cycle3 | 3 | 184 | ∅ | ∅ | ∅ | ∅ | 27077 | 4056 |
| initial | combinaison | anneau | 23 | cycle4 | 2 | 184 | yyxyyxyyxyy | yyxyyxyyxyy | yyxyyxyyxyy | yyxyyxyyxyy | 19809 | 2038 |
| initial | irregulier | anneau | 23 | cycle4 | 2 | 161 | ∅ | ∅ | ∅ | ∅ | 17035 | 3930 |
| initial | longueur | tore | 11 | cycle5 | 1 | 605 | yxyxyxyxy | yxyxyxyxy | yxyxyxyxy | yxyxyxyxy | 41944 | 478 |
| initial | longueur | tore | 11 | cycle6 | 1 | 726 | xxxxxxxxxx | yxyxyxyxyxy | xxxxxxxxxx | xxxxxxxxxx | 52667 | 988 |
| initial | longueur | tore | 11 | miroir8 | 1 | 968 | yyyyxyyyy | yyyyxyyyy | yyyyxyyyy | yyyyxyyyy | 74204 | 494 |
| initial | longueur | tore | 11 | miroir10 | 1 | 1210 | xxxxxxxxxx | yyyyyxyyyyy | xxxxxxxxxx | xxxxxxxxxx | 99442 | 1004 |
| initial | combinaison | tore | 11 | cycle3 | 2 | 726 | yyxyyxyy | yyxyyxyy | yyxyyxyy | yyxyyxyy | 90677 | 252 |
| initial | irregulier | tore | 11 | cycle3 | 2 | 605 | xxxxxxxxxx | ∅ | xxxxxxxxxx | xxxxxxxxxx | 73499 | 900 |
| initial | combinaison | tore | 11 | cycle3 | 3 | 1089 | xxxxxxxxxx | yyyxyyyxyyy | xxxxxxxxxx | xxxxxxxxxx | 204672 | 1022 |
| initial | irregulier | tore | 11 | cycle3 | 3 | 968 | xxxxxxxxxx | ∅ | xxxxxxxxxx | xxxxxxxxxx | 178084 | 1020 |
| initial | combinaison | tore | 11 | cycle4 | 2 | 968 | xxxxxxxxxx | yyxyyxyyxyy | xxxxxxxxxx | xxxxxxxxxx | 124465 | 1020 |
| initial | irregulier | tore | 11 | cycle4 | 2 | 847 | xxxxxxxxxx | ∅ | xxxxxxxxxx | xxxxxxxxxx | 106487 | 1014 |
| initial | loin | tore | 11 | cycle3 | 2 | 726 | ∅ | ∅ | ∅ | ∅ | 120228 | 3934 |
| initial | loin | tore | 11 | cycle4 | 2 | 968 | ∅ | ∅ | ∅ | ∅ | 154097 | 4070 |
| suppl. | combinaison | tore | 7 | cycle3 | 2 | 294 | xxxxxx | yyxyyxyy | xxxxxx | xxxxxx | 30561 | 62 |
| suppl. | irregulier | tore | 7 | cycle3 | 2 | 245 | xxxxxx | ∅ | xxxxxx | xxxxxx | 24711 | 62 |
| suppl. | loin | tore | 7 | cycle3 | 2 | 294 | ∅ | ∅ | ∅ | ∅ | 35381 | 3934 |
| suppl. | combinaison | tore | 13 | cycle3 | 2 | 1014 | yyxyyxyy | yyxyyxyy | yyxyyxyy | yyxyyxyy | 136505 | 252 |
| suppl. | irregulier | tore | 13 | cycle3 | 2 | 845 | ∅ | ∅ | ∅ | ∅ | 110751 | 2844 |
| suppl. | loin | tore | 13 | cycle3 | 2 | 1014 | ∅ | ∅ | ∅ | ∅ | 194033 | 3934 |
| suppl. | demi | anneau | 26 | cycle3 | 1 | 78 | xyxxyxxy | yxyxyxyxyxy | yxyxyxyxyxy | xyxxyxxy | 4466 | 220 |
| suppl. | demi | anneau | 34 | cycle3 | 1 | 102 | xyxxyxxy | yxyxyxyxyxy | yxyxyxyxyxy | xyxxyxxy | 6454 | 220 |
