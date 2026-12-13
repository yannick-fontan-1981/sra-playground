# C11 · Le résumé ordinaire d’ISOS et de GIGO

## Livraison du 12 décembre 2026

La [PR #331](https://github.com/yannick-fontan-1981/sra-playground/pull/331) de `codex/sic-clarity-lot-1` a intégré `5ec54adfae1da486753f6fae01fad5f2f34aec72` sur [main 45afe381865d14532afbfdd7e483c92ddfa65c22](https://github.com/yannick-fontan-1981/sra-playground/commit/45afe381865d14532afbfdd7e483c92ddfa65c22). Le rapprochement inclut les PR #329, #332 et #333. Aucune modification des commandes, du planificateur, des budgets, de la victoire ou du seuil de validation.

La [v393 privée](https://sra-playground.yannick-fontan.chatgpt.site) provient du commit Sites `eac4960d462eca75c7faf8fea94677e44e7d2cfd`. L’arbre Git `0ae4ddad458646dff7c2ff486b2bc2520344332d` est identique sur le candidat final, main et Sites. Même révision d’accès 3. Déploiement `appgdep_6b1db0883ad4819185339a4d29837c12`.

- [ISOS depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=ISOS&runThrough=6#playground) · [chronologie](ISOS-browser.json) · [capture](ISOS-L6-comparison.png).
- [GIGO depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=GIGO&runThrough=6#playground) · [chronologie](GIGO-browser.json) · [capture](GIGO-L5-comparison.png).
- [Contrôle du domaine privé](served.json) après publication. Deux chargements de chaque entrée. Les références JS et CSS de la page correspondent à la compilation, et les 40 réponses des dossiers assets, python et vendor/pyodide sont identiques au paquet par SHA-256. L’hôte ajoute des éléments à l’enveloppe HTML. Son empreinte brute peut donc varier.
- La session de navigateur interactif n’était plus disponible après la publication. Les deux parcours de bout en bout, les couleurs calculées et les liens ci-dessous ont été testés dans Chromium 141 sur la compilation exacte livrée, avant publication. Aucune seconde victoire dans l’interface du domaine privé n’est revendiquée.

## Mesures comparables

La [mesure initiale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49001422296) porte sur le code de 405f7fb9. Deux victoires et les compteurs visibles. L’assertion de GIGO a correctement signalé quatre replis de plus que sur la v384. La nouvelle représentation des essais d’aperçu A25–26 a modifié le Check et le retour de chacun. Le dossier statique de C10 conserve 183 champs orange GIGO avant et 8 après. Il faut compter 187 puis 12 dans le résumé courant. Le gain de 175 est identique dans les deux comparaisons. Les répétitions de la qualification après synchronisation constatent le même résultat.

| Jeu | Coups L1 à L6 | Why orange | Check orange | Observed orange | Convertis | Composés | Orange |
|---|---|---|---|---|---|---|---|
| ISOS | 3, 4, 5, 5, 7, 9 | 28 → 4 | 32 → 3 | 28 → 3 | 78 (88,64 %) | 89 | 10 |
| GIGO | 6, 9, 9, 13, 19, 14 | 63 → 2 | 54 → 2 | 70 → 8 | 175 (93,58 %) | 198 | 12 |
| Ensemble | 103 | 91 → 6 | 86 → 5 | 98 → 11 | 253 (92 %) | 287 | 22 |

Les 287 champs en blanc ont la couleur calculée rgb(227, 225, 223). Les 22 autres restent en rgb(232, 149, 56) avec « Prewritten explanation ». Aucun champ absent.

## Pourquoi ces admissions tiennent

Chaque décision conserve la priorité des admissions communes. Une nouvelle lecture lie la commande, la décision complète, l’arbre de clauses, la phrase et le repli d’origine. Le retour fournit en plus sa référence exacte. Les contrôles rejettent les références absentes ou tardives. Why et Check sont calculés avec la grille antérieure seule, puis confrontés au calcul avec retour. Les indications numériques proviennent de la géométrie mesurée.

- ISOS A6. L’ancien constat décrivait 89 pixels dans un rectangle. Le lecteur prédit une face verte en (38, 22) et compare tout le contour coloré avec la pièce prévue. A29, le même rectangle contient 88 pixels changés et la face rouge est ailleurs. Les premiers essais simples A1–3 et la couche partiellement cachée A24 demandent encore un modèle d’apparition ou d’occlusion.
- GIGO A31. La section de mur s’est déplacée de (33, 39) à (32, 39), mais une case du trajet reste bloquée. A52 vérifie le dégagement de (17, 32) à (42, 32) au lieu de la seule case de départ. Le futur mouvement de la salle de 28 colonnes sur 17 reste à vérifier. Il manque la preuve dynamique des deux essais d’aperçu et celle de la ligne finale sur les six changements de niveau. Une animation terminale n’est pas une translation sur le même plateau.

## Qualité éditoriale du rendu qualifié

Notes de lecture au dixième sur la chronologie ordinaire du paquet livré. Les notes C10 concernaient un autre corpus. Les notes C11 ne sont pas dérivées du taux de blanc.

| Critère | ISOS | GIGO |
|---|---:|---:|
| Plan | 4,5 | 4,6 |
| Choix du geste | 4,6 | 4,7 |
| Repères visuels | 4,3 | 4,7 |
| Moment choisi | 4,3 | 4,5 |
| Vérification | 4,6 | 4,6 |
| Interprétation | 4,6 | 4,7 |
| Continuité et lisibilité | 4,3 | 4,2 |
| Fidélité | 4,8 | 4,8 |
| Note | 4,5 | 4,6 |

Sur ISOS A25, Plan situe le coin du cadre en (44, 48), Why le premier pixel coloré en (46, 48). La distinction est difficile à deviner. « A similar click » mériterait un renvoi précis. Sur GIGO, le plan générique « Issue Down » à A38, les répétitions de « Check whether » et les coordonnées très denses rendent la lecture moins fluide. Les comparaisons gagneraient à être plus grandes.

## Contrôles reproductibles

- Recalcul des propositions [49002171163](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002171163), premier navigateur [49002436287](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002436287), rapprochements [49007867791](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49007867791) et [49016107951](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49016107951). Le contrôle final [49020390428](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49020390428) produit [l’archive 16636910992](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49020390428/artifacts/16636910992) SHA-256 `1e087bd6a168e30a68751cf63bf021f2ab2850505c71c6f1ba98add0a3868d59`. Les 512 empreintes du paquet concordent. Comparaison exacte des champs, liens et couleurs avec la première qualification. Cinq liens de comparaison ISOS et six GIGO contrôlés avec vérification des deux grilles et de la continuité de l’image partagée.
- Sur la tête finale, [49020391491](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49020391491) en continuité 30/30 et [49020391492](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49020391492) en strict 11/11. Le contrôle des 26 fichiers archivés de 16454595897 a aussi réussi. DC22 A195–196 conserve l’incertitude puis le transport confirmé. SS04 conserve le reset entre A130 et A131. La navigation de retour vers A120 reste attestée par les [preuves v384](../delivery-384/receipts.json).
- Recalcul local des propositions et vérification des admissions communes sur l’arbre final. Les 253 phrases et empreintes coïncident avec le premier contrôle. 26 tests ciblés réussis. Les neuf autres tests ordinaires donnent 7 réussites et deux échecs antérieurs dans sic-lot1-circuit et sic-lot1-input-ordinary. Les tests attendaient une ancienne forme de input.encounter_order. Aucun test ou seuil d’admission n’a été modifié pour les valider. Les autres jeux n’ont pas été rejoués pour réviser leurs notes.

## Lot 1 et suite

Projection mixte avec les 19 autres lignes de la v384. 6 868 composés et 4 793 orange sur 11 661 champs (41,10 %). Le gain net sur le bilan historique est de 249. Les quatre écarts étaient présents avant C11. Ne pas utiliser le total comme mesure simultanée des 21 jeux.

| Jeu | C10 | C11 | Composés | Orange | % orange |
|---|---:|---:|---:|---:|---:|
| CD82 | 4,7 | — | 151 | 182 | 54,65 |
| DC22 | 4,8 | — | 1509 | 381 | 20,16 |
| ETAG | 4,7 | — | 690 | 132 | 16,06 |
| EVAS | 4,8 | — | 40 | 218 | 84,50 |
| FITE | 4,7 | — | 71 | 121 | 63,02 |
| FUIT | 4,7 | — | 294 | 276 | 48,42 |
| G50T | 4,8 | — | 284 | 619 | 68,55 |
| GIGO | 4,7 | 4,6 | 198 | 12 | 5,71 |
| GORI | 4,7 | — | 99 | 39 | 28,26 |
| HOLE | 4,7 | — | 182 | 52 | 22,22 |
| ISOS | 4,7 | 4,5 | 89 | 10 | 10,10 |
| KEYD | 4,8 | — | 209 | 250 | 54,47 |
| KLOT | 4,7 | — | 262 | 38 | 12,67 |
| REGN | 4,8 | — | 35 | 361 | 91,16 |
| SB26 | 4,8 | — | 223 | 149 | 40,05 |
| SP80 | 4,7 | — | 234 | 96 | 29,09 |
| SS03 | 4,8 | — | 1285 | 188 | 12,76 |
| SS04 | 4,7 | — | 466 | 866 | 65,02 |
| SWCH | 4,7 | — | 214 | 380 | 63,97 |
| THER | 4,8 | — | 82 | 59 | 41,84 |
| TU93 | 4,8 | — | 251 | 364 | 59,19 |

C12 proposé sur EVAS seul. La v384 donnait 218 champs orange sur 258 pour seulement 86 actions. Confirmer les comptes avant de traiter les différences entre images et intervalles d’animation, notamment A63. Aucune campagne EVAS n’a été lancée.
