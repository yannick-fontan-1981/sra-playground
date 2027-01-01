# U828 · Comparaisons natives

[Interprétation et limites](U828-synthese.md) · [Calcul vérifiable](evidence/U828-integrated.json.gz) · [Registre des réussites](distillation/registre.md)

## Versions et pièces

Chaque ligne associe le code du pilote exécuté, le commit contenant la preuve et le fichier original. La privation porte sur AMZE, CAVA et ZIPP uniquement.

| Série | Code | Remise | Preuve | Détail |
|---|---|---|---|---|
| H | [5ed49b8d5](https://github.com/yannick-fontan-1981/sra-playground/commit/5ed49b8d5eed6533df53c833e6c0c0db76cdc551) | [c315bcda0](https://github.com/yannick-fontan-1981/sra-playground/commit/c315bcda0ed50801e3c656a4e4c89d905fd9b370) | [U722b-intact.json.gz](evidence/U722b-intact.json.gz) | [Méthode](U727-cloture.md) |
| HP | [eb44eacf7](https://github.com/yannick-fontan-1981/sra-playground/commit/eb44eacf7984148889907fa16d2c2a51a1cbb6d5) | [803ec94b9](https://github.com/yannick-fontan-1981/sra-playground/commit/803ec94b9dc5ad432a213f849e5b28b7ca26244d) | [U726b-passive.json.gz](evidence/U726b-passive.json.gz) | [Méthode](U727-cloture.md) |
| R | [2d0c7bb85](https://github.com/yannick-fontan-1981/sra-playground/commit/2d0c7bb851626608be41580bb8eb3565d9dda0e2) | [01f7ad728](https://github.com/yannick-fontan-1981/sra-playground/commit/01f7ad728b3d38d60441ba07d4028e32c9e83f10) | [U723b-coexistence.json.gz](evidence/U723b-coexistence.json.gz) | [Méthode](U727-cloture.md) |
| V | [b690eaf06](https://github.com/yannick-fontan-1981/sra-playground/commit/b690eaf06d2f0734cd7c1e0a94dd7f531655f255) | [bb36f96e7](https://github.com/yannick-fontan-1981/sra-playground/commit/bb36f96e722ea998b87999d9499e307b09311b96) | [U728b-privation.json.gz](evidence/U728b-privation.json.gz) | [Méthode](README.md#u728b--p2--dépendances-et-privation-reproduites) |
| O | [f1f54b584](https://github.com/yannick-fontan-1981/sra-playground/commit/f1f54b5847a710cc26a7dd24fa85ad6264a7c904) | [646e62e54](https://github.com/yannick-fontan-1981/sra-playground/commit/646e62e5470624fd7884986fcfbb52e2f406ba28) | [U733b-programmes.json.gz](evidence/U733b-programmes.json.gz) | [Méthode](U733-projets-fournis.md) |
| K | [1eda523f2](https://github.com/yannick-fontan-1981/sra-playground/commit/1eda523f274930783308c10005c3364314ec9058) | [c81825f98](https://github.com/yannick-fontan-1981/sra-playground/commit/c81825f98f5c71af931704bd69d1bc519c5d25d5) | [U814b-native.json.gz](evidence/U814b-native.json.gz) | [Méthode](U814-resultats.md) |
| F | [b58fe8855](https://github.com/yannick-fontan-1981/sra-playground/commit/b58fe8855f430764abdf0fe0ef30930e803dd9bb) | [af080dad3](https://github.com/yannick-fontan-1981/sra-playground/commit/af080dad3a69eec6949bb4f4cdeab2319100738b) | [U815b-relay.json.gz](evidence/U815b-relay.json.gz) | [Méthode](U815-resultats.md) |
| Kunit | [82920663a](https://github.com/yannick-fontan-1981/sra-playground/commit/82920663abf4e5e4490354dfa83e40f227d8e964) | [03dc63896](https://github.com/yannick-fontan-1981/sra-playground/commit/03dc638963590d2960c9ea19770ba55d8b55d65a) | [U826b-native.json.gz](evidence/U826b-native.json.gz) | [Méthode](U826-resultats.md) |

## Matrice

Chaque cellule de score donne les jeux terminés, les niveaux franchis et les gestes. Un tiret signale une population absente. La colonne Départs compte les parties avec au moins un geste et Premier crédit celles avec au moins un niveau gagné. Les commandes de retour et de reprise sont comprises.

| Bras | Description | A | B | Ensemble du bras | Départs | Premier crédit | Undo | Reset |
|---|---|---|---|---|---:|---:|---:|---:|
| H | Pilote intact | 10/10 · 80/80 · 4165 | 30/30 · 190/190 · 2913 | 40/40 · 270/270 · 7078 | 40 | 40 | 3 | 0 |
| HP | Observation passive | 10/10 · 80/80 · 4165 | 30/30 · 190/190 · 2913 | 40/40 · 270/270 · 7078 | 40 | 40 | 3 | 0 |
| R | Coexistence U723 | 4/10 · 59/80 · 2848 | 5/30 · 36/190 · 483 | 9/40 · 95/270 · 3331 | 17 | 17 | 0 | 0 |
| V | Privation | — | 1/3 · 6/18 · 244 | 1/3 · 6/18 · 244 | 3 | 1 | 2 | 0 |
| VP | Privation et observation | — | 1/3 · 6/18 · 244 | 1/3 · 6/18 · 244 | 3 | 1 | 2 | 0 |
| VB | Emprunt | — | 3/3 · 18/18 · 219 | 3/3 · 18/18 · 219 | 3 | 3 | 0 | 0 |
| VD | Emprunt direct | — | 3/3 · 18/18 · 219 | 3/3 · 18/18 · 219 | 3 | 3 | 0 | 0 |
| VS | Emprunt systématique | — | 3/3 · 18/18 · 219 | 3/3 · 18/18 · 219 | 3 | 3 | 0 | 0 |
| O | Projets fournis | 0/10 · 0/80 · 0 | 5/30 · 34/190 · 415 | 5/40 · 34/270 · 415 | 6 | 6 | 0 | 0 |
| O0 | Projets bruts | 0/10 · 0/80 · 0 | 4/30 · 33/190 · 398 | 4/40 · 33/270 · 398 | 6 | 6 | 0 | 0 |
| OD | Calcul direct sur projets | 0/10 · 0/80 · 0 | 5/30 · 34/190 · 415 | 5/40 · 34/270 · 415 | 6 | 6 | 0 | 0 |
| OS | Premier plan vérifié | 0/10 · 0/80 · 0 | 4/30 · 27/190 · 313 | 4/40 · 27/270 · 313 | 6 | 5 | 0 | 0 |
| K0 | Reconstruction U733 | 0/10 · 0/80 · 0 | 5/30 · 34/190 · 415 | 5/40 · 34/270 · 415 | 6 | 6 | 0 | 0 |
| K | Reconstruction K10 | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1233 | 15/40 · 109/270 · 3670 | 20 | 18 | 0 | 0 |
| K0term | Sans correspondances | 5/10 · 45/80 · 2437 | 9/30 · 58/190 · 1084 | 14/40 · 103/270 · 3521 | 19 | 17 | 0 | 0 |
| Kwatch | Sans droit de choisir | 5/10 · 45/80 · 2437 | 9/30 · 58/190 · 1084 | 14/40 · 103/270 · 3521 | 19 | 17 | 0 | 0 |
| Klearn | Sans apprentissage des effets | 5/10 · 45/80 · 2437 | 9/30 · 58/190 · 1098 | 14/40 · 103/270 · 3535 | 20 | 17 | 0 | 0 |
| Krigid | Exemples immuables | 5/10 · 45/80 · 2437 | 9/30 · 62/190 · 1182 | 14/40 · 107/270 · 3619 | 20 | 18 | 0 | 0 |
| Kforget | Oubli entre niveaux | 5/10 · 45/80 · 2437 | 9/30 · 62/190 · 1193 | 14/40 · 107/270 · 3630 | 20 | 18 | 0 | 0 |
| KD | Calcul direct K10 | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1233 | 15/40 · 109/270 · 3670 | 20 | 18 | 0 | 0 |
| KS | Première affectation | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1244 | 15/40 · 109/270 · 3681 | 20 | 18 | 0 | 0 |
| Kcache | Contrôle par cache | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1233 | 15/40 · 109/270 · 3670 | 20 | 18 | 0 | 0 |
| Korder | Producteurs permutés | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1233 | 15/40 · 109/270 · 3670 | 20 | 18 | 0 | 0 |
| F | Relais F12 | 10/10 · 80/80 · 4221 | 30/30 · 190/190 · 2969 | 40/40 · 270/270 · 7190 | 40 | 40 | 3 | 0 |
| Fmin | Protection initiale | 10/10 · 80/80 · 4184 | 30/30 · 190/190 · 2916 | 40/40 · 270/270 · 7100 | 40 | 40 | 3 | 0 |
| Fsingle | Un acteur | 10/10 · 80/80 · 4221 | 30/30 · 190/190 · 2974 | 40/40 · 270/270 · 7195 | 40 | 40 | 3 | 0 |
| Fimm | Expérience immédiate | 10/10 · 80/80 · 4211 | 30/30 · 190/190 · 2969 | 40/40 · 270/270 · 7180 | 40 | 40 | 3 | 0 |
| Flate | Cession tardive | 8/10 · 68/80 · 3904 | 30/30 · 190/190 · 2969 | 38/40 · 258/270 · 6873 | 40 | 40 | 6 | 0 |
| Kunit | Unité commune | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1233 | 15/40 · 109/270 · 3670 | 20 | 18 | 0 | 0 |
| Kdelay | U822 réexécuté | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1233 | 15/40 · 109/270 · 3670 | 20 | 18 | 0 | 0 |
| Krep | Réessai simple | 5/10 · 45/80 · 2437 | 10/30 · 64/190 · 1233 | 15/40 · 109/270 · 3670 | 20 | 18 | 0 | 0 |

## Départs et attribution

Chaque cellule indique les crédits et les gestes. La colonne F détaille les crédits de K puis de H sur une même partie du relais. Les premières décisions divergentes se lisent sur le préfixe commun R et K10. Les numéros de geste commencent à 1. Une suite identique s’arrête au même moment et reproduit les mêmes retours publics.

| Jeu | Groupe | Niveaux | H | R | O | K0 | K10 | F | K puis H dans F | Écart K10 face à R |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| AMZE | B | 6 | 6 / 34 | 6 / 34 | 6 / 34 | 6 / 34 | 6 / 34 | 6 / 34 | 6 + 0 | identique |
| AS66 | B | 9 | 9 / 78 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 9 / 78 | 0 + 9 | identique |
| CATL | B | 6 | 6 / 52 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 52 | 0 + 6 | identique |
| CATR | B | 6 | 6 / 33 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 33 | 0 + 6 | identique |
| CAVA | B | 6 | 6 / 84 | 2 / 19 | 2 / 19 | 2 / 19 | 6 / 86 | 6 / 86 | 6 + 0 | 16 · 6 (9, 31) contre 6 (37, 31) |
| CONN | B | 6 | 6 / 41 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 41 | 0 + 6 | identique |
| DAME | B | 6 | 6 / 59 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 59 | 0 + 6 | identique |
| DICO | B | 6 | 6 / 62 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 62 | 0 + 6 | identique |
| DIM6 | A | 8 | 8 / 279 | 8 / 277 | 0 / 0 | 0 / 0 | 8 / 294 | 8 / 294 | 8 + 0 | 69 · 4 contre 2 |
| DNOI | B | 6 | 6 / 59 | 6 / 59 | 6 / 59 | 6 / 59 | 6 / 59 | 6 / 59 | 6 + 0 | 4 · 6 (13, 23) contre 6 (25, 11) |
| FITE | B | 6 | 6 / 49 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 49 | 0 + 6 | identique |
| FT09 | B | 6 | 6 / 75 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 75 | 6 / 75 | 6 + 0 | 1 · 6 (38, 38) contre arrêt |
| HOLE | B | 6 | 6 / 71 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 71 | 0 + 6 | identique |
| LOGI | B | 6 | 6 / 16 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 16 | 0 + 6 | identique |
| LS19 | B | 8 | 8 / 336 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 8 / 336 | 0 + 8 | identique |
| LS20 | B | 7 | 7 / 411 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 7 / 411 | 0 + 7 | identique |
| MEMO | B | 6 | 6 / 60 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 60 | 0 + 6 | identique |
| MIND | B | 6 | 6 / 80 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 80 | 0 + 6 | identique |
| REWI | B | 6 | 6 / 18 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 18 | 0 + 6 | identique |
| RLAI | B | 6 | 6 / 16 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 16 | 0 + 6 | identique |
| SB26 | B | 8 | 8 / 124 | 8 / 124 | 8 / 124 | 8 / 124 | 8 / 125 | 8 / 125 | 8 + 0 | 3 · 6 (27, 58) contre 6 (43, 58) |
| SC25 | B | 6 | 6 / 127 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 127 | 0 + 6 | identique |
| SEQN | B | 6 | 6 / 47 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 47 | 0 + 6 | identique |
| SERI | B | 6 | 6 / 24 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 24 | 6 / 24 | 6 + 0 | 1 · 6 (41, 54) contre arrêt |
| SKBN | B | 6 | 6 / 114 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 114 | 0 + 6 | identique |
| SS02 | B | 8 | 8 / 444 | 2 / 68 | 0 / 0 | 0 / 0 | 8 / 502 | 8 / 502 | 8 + 0 | 10 · 1 contre 3 |
| SS03 | A | 8 | 8 / 475 | 8 / 494 | 0 / 0 | 0 / 0 | 8 / 494 | 8 / 494 | 8 + 0 | 5 · 4 contre 1 |
| SS04 | A | 8 | 8 / 402 | 8 / 401 | 0 / 0 | 0 / 0 | 8 / 412 | 8 / 412 | 8 + 0 | 12 · 4 contre 1 |
| SS05 | A | 8 | 8 / 379 | 8 / 379 | 0 / 0 | 0 / 0 | 8 / 387 | 8 / 387 | 8 + 0 | 2 · 4 contre 1 |
| SS06 | A | 8 | 8 / 346 | 6 / 234 | 0 / 0 | 0 / 0 | 1 / 44 | 8 / 346 | 0 + 8 | 13 · 1 contre 5 |
| SS07 | A | 8 | 8 / 569 | 4 / 203 | 0 / 0 | 0 / 0 | 8 / 567 | 8 / 567 | 8 + 0 | 1 · 1 contre 6 (15, 18) |
| SS08 | A | 8 | 8 / 279 | 4 / 155 | 0 / 0 | 0 / 0 | 3 / 172 | 8 / 279 | 0 + 8 | 1 · 1 contre 6 (30, 21) |
| SS09 | A | 8 | 8 / 393 | 6 / 315 | 0 / 0 | 0 / 0 | 1 / 58 | 8 / 393 | 0 + 8 | 3 · 1 contre 4 |
| SS10 | A | 8 | 8 / 618 | 5 / 263 | 0 / 0 | 0 / 0 | 0 / 5 | 8 / 624 | 0 + 8 | 1 · 2 contre 6 (12, 45) |
| SS18 | A | 8 | 8 / 425 | 2 / 127 | 0 / 0 | 0 / 0 | 0 / 4 | 8 / 425 | 0 + 8 | 2 · 4 contre 6 (18, 36) |
| STCK | B | 6 | 6 / 41 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 41 | 0 + 6 | identique |
| SYME | B | 6 | 6 / 78 | 6 / 78 | 6 / 78 | 6 / 78 | 6 / 78 | 6 / 78 | 6 + 0 | 1 · 6 (13, 23) contre 6 (37, 5) |
| THER | B | 6 | 6 / 25 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 25 | 0 + 6 | identique |
| TR87 | B | 6 | 6 / 154 | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 149 | 6 / 149 | 6 + 0 | 1 · 1 contre arrêt |
| ZIPP | B | 6 | 6 / 101 | 6 / 101 | 6 / 101 | 6 / 101 | 6 / 101 | 6 / 101 | 6 + 0 | 40 · 6 (38, 34) contre 6 (26, 46) |

## Même score avec ou sans plans fournis

Les ouvertures avec un choix différent entre K0 et O sont affichées même si le score final est identique. Chaque geste est décrit par sa commande et ses coordonnées éventuelles.

| Jeu | Geste | Niveau | K0 | O | Crédits K0 | Crédits O |
|---|---:|---:|---|---|---:|---:|
| CAVA | 16 | 2 | 6 (9, 31) | 6 (37, 31) | 2 | 2 |
| DNOI | 4 | 2 | 6 (13, 23) | 6 (25, 11) | 6 | 6 |
| SB26 | 3 | 1 | 6 (43, 58) | 6 (27, 58) | 8 | 8 |
| SYME | 1 | 1 | 6 (13, 23) | 6 (37, 5) | 6 | 6 |
| ZIPP | 40 | 4 | 6 (38, 34) | 6 (26, 46) | 6 | 6 |

## Comparaisons appariées

Le premier bras est comparé au second. Un parcours plus long désigne une continuation strictement après le dernier geste témoin. Un choix différent exige deux commandes distinctes au même instant.

| Paire | Jeux gagnés | Jeux perdus | Niveaux gagnés | Niveaux perdus | Identiques | Choix différents | Plus longs | Plus courts | Δ gestes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| H/K | 25 | 0 | 161 | 0 | 2 | 18 | 20 | 0 | 3408 |
| HP/H | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| HP/K | 25 | 0 | 161 | 0 | 2 | 18 | 20 | 0 | 3408 |
| R/H | 0 | 31 | 0 | 175 | 2 | 14 | 0 | 24 | -3747 |
| R/K | 0 | 6 | 18 | 32 | 21 | 16 | 0 | 3 | -339 |
| V/H | 0 | 2 | 0 | 12 | 1 | 2 | 0 | 0 | 25 |
| VP/V | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| VP/H | 0 | 2 | 0 | 12 | 1 | 2 | 0 | 0 | 25 |
| VB/V | 2 | 0 | 12 | 0 | 1 | 2 | 0 | 0 | -25 |
| VB/H | 0 | 0 | 0 | 0 | 1 | 2 | 0 | 0 | 0 |
| VD/V | 2 | 0 | 12 | 0 | 1 | 2 | 0 | 0 | -25 |
| VD/H | 0 | 0 | 0 | 0 | 1 | 2 | 0 | 0 | 0 |
| VS/V | 2 | 0 | 12 | 0 | 1 | 2 | 0 | 0 | -25 |
| VS/H | 0 | 0 | 0 | 0 | 1 | 2 | 0 | 0 | 0 |
| O/H | 0 | 35 | 0 | 236 | 2 | 3 | 0 | 35 | -6663 |
| O/K | 0 | 10 | 0 | 75 | 21 | 5 | 0 | 14 | -3255 |
| O0/H | 0 | 36 | 0 | 237 | 2 | 3 | 0 | 35 | -6680 |
| O0/K | 0 | 11 | 0 | 76 | 21 | 5 | 0 | 14 | -3272 |
| OD/H | 0 | 35 | 0 | 236 | 2 | 3 | 0 | 35 | -6663 |
| OD/K | 0 | 10 | 0 | 75 | 21 | 5 | 0 | 14 | -3255 |
| OS/H | 0 | 36 | 0 | 243 | 1 | 5 | 0 | 34 | -6765 |
| OS/K | 0 | 11 | 0 | 82 | 21 | 5 | 0 | 14 | -3357 |
| K0/H | 0 | 35 | 0 | 236 | 1 | 5 | 0 | 34 | -6663 |
| K0/K | 0 | 10 | 0 | 75 | 24 | 1 | 0 | 15 | -3255 |
| K/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3408 |
| K0term/H | 0 | 26 | 0 | 167 | 2 | 17 | 0 | 21 | -3557 |
| K0term/K | 0 | 1 | 0 | 6 | 39 | 0 | 0 | 1 | -149 |
| Kwatch/H | 0 | 26 | 0 | 167 | 2 | 17 | 0 | 21 | -3557 |
| Kwatch/K | 0 | 1 | 0 | 6 | 39 | 0 | 0 | 1 | -149 |
| Klearn/H | 0 | 26 | 0 | 167 | 2 | 18 | 0 | 20 | -3543 |
| Klearn/K | 0 | 1 | 0 | 6 | 39 | 1 | 0 | 0 | -135 |
| Krigid/H | 0 | 26 | 0 | 163 | 2 | 18 | 0 | 20 | -3459 |
| Krigid/K | 0 | 1 | 0 | 2 | 39 | 0 | 0 | 1 | -51 |
| Kforget/H | 0 | 26 | 0 | 163 | 2 | 18 | 0 | 20 | -3448 |
| Kforget/K | 0 | 1 | 0 | 2 | 39 | 1 | 0 | 0 | -40 |
| KD/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3408 |
| KD/K | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| KS/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3397 |
| KS/K | 0 | 0 | 0 | 0 | 39 | 1 | 0 | 0 | 11 |
| Kcache/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3408 |
| Kcache/K | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| Korder/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3408 |
| Korder/K | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| F/H | 0 | 0 | 0 | 0 | 26 | 14 | 0 | 0 | 112 |
| F/K | 25 | 0 | 161 | 0 | 15 | 4 | 21 | 0 | 3520 |
| Fmin/H | 0 | 0 | 0 | 0 | 31 | 9 | 0 | 0 | 22 |
| Fmin/K | 25 | 0 | 161 | 0 | 10 | 9 | 21 | 0 | 3430 |
| Fsingle/H | 0 | 0 | 0 | 0 | 27 | 13 | 0 | 0 | 117 |
| Fsingle/K | 25 | 0 | 161 | 0 | 14 | 5 | 21 | 0 | 3525 |
| Fimm/H | 0 | 0 | 0 | 0 | 27 | 13 | 0 | 0 | 102 |
| Fimm/K | 25 | 0 | 161 | 0 | 14 | 5 | 21 | 0 | 3510 |
| Flate/H | 0 | 2 | 0 | 12 | 22 | 18 | 0 | 0 | -205 |
| Flate/K | 23 | 0 | 149 | 0 | 15 | 0 | 25 | 0 | 3203 |
| Kunit/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3408 |
| Kunit/K | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| Kdelay/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3408 |
| Kdelay/K | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| Krep/H | 0 | 25 | 0 | 161 | 2 | 18 | 0 | 20 | -3408 |
| Krep/K | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| K/R | 6 | 0 | 32 | 18 | 21 | 16 | 3 | 0 | 339 |
| K/O | 10 | 0 | 75 | 0 | 21 | 5 | 14 | 0 | 3255 |
| K/KD | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| K/KS | 0 | 0 | 0 | 0 | 39 | 1 | 0 | 0 | -11 |
| K/K0 | 10 | 0 | 75 | 0 | 24 | 1 | 15 | 0 | 3255 |
| K0/O | 0 | 0 | 0 | 0 | 35 | 5 | 0 | 0 | 0 |
| O/OS | 1 | 0 | 7 | 0 | 37 | 3 | 0 | 0 | 102 |
| O/O0 | 1 | 0 | 1 | 0 | 39 | 0 | 1 | 0 | 17 |
| F/Flate | 2 | 0 | 12 | 0 | 36 | 4 | 0 | 0 | 317 |
| F/Fmin | 0 | 0 | 0 | 0 | 35 | 5 | 0 | 0 | 90 |
| F/Fsingle | 0 | 0 | 0 | 0 | 39 | 1 | 0 | 0 | -5 |
| F/Fimm | 0 | 0 | 0 | 0 | 39 | 1 | 0 | 0 | 10 |
| Kunit/Kdelay | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| Kunit/Krep | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| Kunit/KD | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 0 |
| VB/VS | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| VB/VD | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
