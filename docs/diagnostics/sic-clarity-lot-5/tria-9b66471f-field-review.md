# TRIA — revue complète figée sur 9b66471f

Source `9b66471fdae9020a0db9c597f8833c41bc6ca8e6`, branche `codex/sic-clarity-lot-5`. Cette revue décrit le résultat réellement obtenu avant tout correctif de retour. Elle ne sera pas réécrite pour anticiper un prochain rejeu.

## Résultat vérifié et périmètre

Le natif part du niveau 1 et termine **6 niveaux, 119 actions**. Les préfixes `[15, 14, 4, 31, 23, 32]`, commandes et effets publics sont identiques à F. Les neuf contrôles du reçu sont vrais ; `missingWhy`, `invalidChoice`, `futureEvidence`, `foreignEvidence` et `untraceableEvidence` valent zéro. La trace est `a9caf95fb7ff83ca12b79cd6cec12221b434193de9fbbe1c3106a6c144f145b6`.

Reçu : run **48479033426**, job **148922555953**, artefact **16369442671**, ZIP **28 646 916 octets**, SHA256 `37731270549f177cdfea98b1f4f96978a0de98f342e8af5e50de3289e88593e6`. Empreinte de l’arbre source `9f7a75d62bd22ab6ab19dac3cc1329a4b105fec4d403b9e34c8318008b5709f1`. CI : 23 tests et typage réussis pour la série TRIA/VC33/VOIS.

Les **119 actions ont été relues dans l’ordre**, avec les trois champs hérités et composés, soit **357 champs**, plus les **104 retours propres proposés**. Les 119 lignes brutes ont été retrouvées par offset, longueur et SHA256. Les 104 hooks `record` ont été reconstitués depuis leurs propositions et rasters publics : les faits de retour reproduisent exactement le reçu 9b. Leurs états d’acquisition sont sauvegardés pour le correctif. Cette reconstitution de hooks ne constitue pas un nouveau parcours du jeu.

Douze actions ont aussi été vues dans les rasters publics : A1, A17, A29, A33, A34, A64, A87, A88, A97, A110, A111, A119. Les cinq fins propres ont leur ancienne image de plateau explicitement inspectée : A29 frame 9, A33 frame 3, A64 frame 9, A87 frame 18, A119 frame 54. Les autres images de l’historique ne sont pas déclarées vues.

## Verdicts séparés

| Champ | Candidat satisfaisant | Orange | Absent |
|---|---:|---:|---:|
| Why composé | 87 | 32 | 0 |
| Check composé | 104 | 15 | 0 |
| Observed actuellement composé | 0 | 119 | 0 |
| Observed propre proposé | 52 | 52 | 15 communs |

**Aucune admission en blanc.** Un verdict candidat indique une lecture favorable de ce champ sur cette source, pas une décision automatique du rendu commun. Les trois champs sont évalués séparément dans le JSON, avec leur texte exact et leur preuve.

La présence de 104 retours typés ne signifie pas 104 résultats lisibles : **72 contiennent une mesure**, **32 rejettent à tort une sélection**. Parmi les mesures, les **19 apprentissages perdent le résultat du marqueur**. Sur les 53 sélections/placements mesurés autrement satisfaisants, A110 garde une réserve de continuité avec A111.

### Note du seul périmètre relu : 2,8 / 5

La nouvelle note porte sur ces 119 actions / 357 champs à 9b. Les choix propres montrent désormais la pièce colorée, la commande visible, le prochain atterrissage et la destination du trajet. `Observed` actuellement composé reste une quantité de pixels ou le compteur officiel ; les gains des retours proposés ne sont pas crédités comme s’ils étaient publiés. Les faux rejets de sélection et l’apprentissage sans marqueur empêchent leur admission. La note F de **2,0 / 5** portait sur **trois comparaisons héritées A1/A97/A119** : elle reste conservée avec son périmètre et ne constitue pas une mesure comparable de l’ensemble du parcours.

## Premier lien à deviner, puis progression

Le premier manque reste **A1**, dans un producteur commun : la cellule, les exemples de correspondance, l’échec du noir attendu et la modification extérieure disparaissent dans une phrase abstraite puis « 39 pixels changed. ». A2–15 poursuivent des expériences sur les formes et les ouvertures : l’emplacement concret, l’alternative entrée/arrêt/extérieure et l’incertitude d’animation doivent rester lisibles. Ces producteurs ne sont pas modifiés dans ce lot.

Le premier manque propre est **A17** : `Check` demande le marqueur et le déplacement d’un axe, mais le nouveau retour ne dit que le déplacement de la pièce. **A25** introduit une formulation de départage plus abstraite que l’héritage. **A34** est le premier rejet indu de sélection, reproduit jusqu’aux niveaux 5 et 6. **A97** démontre le gain attendu : la pièce atteint r12c11 maintenant, tandis que r7c11 reste la destination du trajet. **A110→A111** révèle ensuite un vrai changement de destination non expliqué : une dernière étape annoncée vers r6c9 devient un placement vers r6c11 après nouvelle comparaison. Les cinq fins propres disposent d’une image de confirmation distincte du compteur officiel.

## Défauts propres à corriger après ce gel

### 1. Sélection : un changement de panneaux n’est pas un changement de plateau

Actions : A34, A39, A41, A46, A49, A50, A52, A57, A60, A65, A67, A68, A69, A70, A71, A75, A77, A79, A83, A85, A88, A89, A91, A92, A93, A96, A99, A103, A106, A109, A115, A117.

À A34, le plateau, sa taille, sa grille, son terrain et son modèle restent identiques. Les six pièces restent en place ; la sélection apparaît sur la pièce violette r9c8. Les panneaux passent de trois panneaux sans marque à deux panneaux actifs. À A88, même phénomène avec neuf pièces et la sélection violette r8c11. Le garde de retour exige pourtant la même liste de panneaux avant et après. Le producteur natif, lui, vérifie correctement la sélection et conserve ses acquisitions.

| Action | Héritage Observed | Nouveau proposé à 9b | Décision |
|---|---|---|---|
| A34 | The selection moved to the piece at row 9, column 8. | The landing of the selected piece remains unconfirmed. | Orange : sélection confirmée perdue, mauvais mot « landing ». |
| A88 | The selection moved to the piece at row 8, column 11. | The landing of the selected piece remains unconfirmed. | Orange : même défaut, deux marques réellement visibles. |

Correction prévue : permettre une liste de panneaux différente uniquement pour une sélection, garder l’identité du plateau/modèle/terrain et vérifier la sélection ainsi que toutes les pièces. Les placements et apprentissages continuent d’exiger le panneau correspondant. Un retour réellement manquant doit parler de sélection non confirmée.

### 2. Apprentissage : répondre aussi à la question sur le marqueur

Actions : A17, A18, A19, A20, A21, A22, A31, A33, A35, A36, A37, A38, A40, A42, A43, A44, A45, A47, A48.

A17 : `Check` demande le marqueur r2c3, le déplacement horizontal et la coordonnée verticale fixe. L’ancien retour dit « The control marker moved and the piece changed from row 3, column 15 to row 3, column 16. ». Le proposé dit seulement que la pièce s’est déplacée de r3c15 à r3c16 et que deux autres pièces sont restées fixes. Le fait de retour possède pourtant `returned.marker=[2,1]`, et le panneau avant contient `[1,1]`.

Correction prévue : capturer le marqueur avant, conserver le marqueur effectivement mesuré après et composer son déplacement r2c2→r2c3. Ne pas transformer `choice.marker` en observation. Un marqueur observé différent de celui demandé doit rester différent dans le texte. À A33, la fin pendant l’apprentissage doit conserver à la fois cette mesure et le témoin d’animation.

### 3. Départage et nouvelle comparaison du trajet

Le départage apparaît à A25, A26, A97, A98, A99, A100, A101, A102, A103, A104, A105, A106, A107, A108, A109, A110, A111. L’héritage décrit le premier placement différent, puis la position de pièce et sa destination en ordre ligne/colonne. Le composé parle de « the position of each piece before the destination of each piece », puis du « first mismatch ». La lecture peut croire que toutes les positions sont comparées avant toutes les destinations. Le producteur compare chaque paire `from` puis `to` avec `byPlacement`. Ces Why restent orange tant que la formulation n’est pas fidèle et claire.

À A110, la pièce violette atterrit r14c9 ; le trajet retenu possède encore une étape vers r6c9. A111 recalcule les arrangements accessibles et vise r6c11 en une étape pour un total de six clics ; un départage existe toujours. Le changement de destination est réel, mais il manque le raccord verbal. C’est le seul changement parmi les treize préfixes à deux clics. Une correction doit conserver le choix précédent comme preuve et rendre explicite la nouvelle comparaison, sans changer la décision ni les acquisitions. À défaut, le couple A110/A111 reste orange ; aucune explication inventée à partir du résultat final.

## Cas déjà clairs, à préserver

**A97, prochain atterrissage distinct du but.** Le Why hérité annonce r7c11 pour le trajet et r12c11 pour ce clic. Le nouveau Why pointe le clic public `(4,58)`, le marqueur de panneau r3c3→r3c1, puis nomme séparément le prochain atterrissage r12c11 et la destination r7c11. Le `Check` vérifie r12c11 et huit autres pièces fixes. Le proposé `Observed` mesure exactement ces résultats, garde r7c11 non confirmé et décrit l’étape restante. Seule la clause de départage de ce Why est réservée.

**A119, fin avec témoin.** Le composé commun dit « SIC completed level 6. ». Le propre proposé dit que la pièce a atteint r6c10, que les huit autres n’ont pas bougé, que l’arrangement correspond au modèle visible **à la frame 54**, puis que le jeu a enregistré le niveau 6. L’identité de la pièce est déterminée par les huit autres positions préservées et l’unique pièce restante de sa couleur, même si le marqueur de sélection a disparu dans l’animation. Le compteur seul n’autorise jamais la correspondance avec le modèle.

## Dossier commun, sans modification partagée

| Cas | Producteur / raccord | Test proposé |
|---|---|---|
| A1 : cellule et échec attendus perdus, Check absent | `field-repair.ts`, grammaire/rendu commun | Reprendre la même cellule bleue, attente noire, retour multicolore ; conserver la localisation, l’absence du noir, le motif préservé et le changement extérieur. |
| A2–5,7,11–13,15 : ouverture et incertitude perdues | `cavity-access.ts` | Séparer les ouvertures dont l’aspect change, celles qui restent fixes, arrangement répété et entrée non confirmée par l’animation ; Check autonome. |
| A6,8–10 : région concrète perdue | `public-input-exploration.ts`, `input-return.ts` | Reprendre les bornes de la région modifiée et distinguer mouvement, aspect et commandes ; une quantité de pixels ne répond pas à ces trois questions. |
| A14 : préparation et effet comparé perdus | `test-prepared-effects.ts`, raccord commun | Conserver l’effet de Right seul, l’essai avec Left et la différence observée ; Check autonome. |
| A15 : compteur seul après fin encore inexpliquée | retour de fin commun | Conserver les deux groupes de huit pixels échangés et la condition gagnante encore ouverte ; ne jamais transformer le compteur en preuve de l’hypothèse. |
| A16–119 : Observed propre encore proposé seulement | lecteur/rendu commun | Lire la preuve typée avec beforeRef/afterRef exacts ; admettre champ par champ après revue, garder l’héritage orange si un détail utile manque. |

## Images et locateurs à ouvrir

Les images sont des mises à l’échelle par voisin le plus proche des rasters publics du reçu, sans reconstruction de scène :

- [Sélection et apprentissage](images/tria-9b66471f-selection-learning.png) : A17, A34, A88, A97, avant/après.
- [Cinq témoins de fin](images/tria-9b66471f-terminal-witnesses.png) : avant, frame témoin de l’ancien plateau, retour final.
- [Premier manque et changement de trajet](images/tria-9b66471f-first-gap-route-change.png) : A1, A110, A111.

Dans Playground, ouvrir **TRIA → SIC → historique**, puis les actions globales **1**, **17**, **34**, **88**, **97**, **110**, **111**, **119**. Lire Why, Check et Observed séparément ; pour A119, ouvrir l’animation à la **54e frame**. Les champs proposés sont dans le dossier de comparaison du reçu, et ne sont pas présentés comme déjà publiés dans le rendu commun.


A1 L1 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `0`, `91939` bytes, SHA256 `88a191d402f64377f71d3a5e92d46b0cf59c08c7a5c6e3c77fc21a062032e469`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:a3db269ad73475b8`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:2:frame:83f1e16e85183a92`.

A17 L2 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `2476149`, `204917` bytes, SHA256 `c4f66c817a1f76e00a895505cbc82fb582ef4474879c3eb1394071b136a18d9d`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:17:frame:80d761fc573feae7`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:18:frame:8e6bc82ab8c8e487`.

A25 L2 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `4647553`, `280661` bytes, SHA256 `774437649dc4a3c4b37ffb10f80d8cf93633f3920ffb24811971fee7952a8456`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:25:frame:00470bd3c7a209a5`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:26:frame:12bc27b6964fe2a4`.

A29 L2 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `5873182`, `429789` bytes, SHA256 `2f04702ad1305ef5e79f5caf26d3f2444e92dca77c60ec45ba87c9b707b23c88`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:29:frame:85360db021c6eb2b`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:30:frame:55d9c1d766d9817a`.

A33 L3 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `7260562`, `386932` bytes, SHA256 `f774946cb2440409dbdc121d165c8ba27cc1570d4758db7fb234a7682f09f90a`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:33:frame:42a39287b348607f`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:34:frame:77023ba19fb29ef3`.

A34 L4 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `7647494`, `358597` bytes, SHA256 `3f4e8ba49ee9dfa1704419793a05bdb86fe532748ac47eafbe5bd28d8369e1fe`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:34:frame:77023ba19fb29ef3`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:35:frame:2842cc2df6f100f5`.

A64 L4 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `19941115`, `464676` bytes, SHA256 `bfaf766c3aa165e73eff394ca9ec546174365cd6ee364b431c46111c0e982561`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:64:frame:381629f2de252e2a`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:65:frame:d59b2cc8c13baed0`.

A87 L5 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `29221918`, `585358` bytes, SHA256 `c07e53f83a44cf158471398bbc8ebfdc531203f28a90cf8163a929af0a5c50c0`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:87:frame:02c8bd69c202cb0c`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:88:frame:ff0d91ac33075546`.

A88 L6 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `29807276`, `503058` bytes, SHA256 `c45cb028ad17af6d5f0a628d8db8652d3b6dc9b3d1a43ced6f0400c7e90bf3c3`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:88:frame:ff0d91ac33075546`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:89:frame:a9b1dd91675133d6`.

A97 L6 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `32633865`, `320647` bytes, SHA256 `2372fc5c0aa9809c179d249413a3b7a319ef84c71cce3b3a503a6f06de022cd4`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:97:frame:a86e4e1455831dae`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:98:frame:e26ddec1076b9b3d`.

A110 L6 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `38516287`, `416376` bytes, SHA256 `3e0cbcee2f3c1ffc3097b9279976f7370a9be2aa26a421fb9e7dcb092e5b38b4`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:110:frame:c32c1edc21c17896`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:111:frame:1f3a286b71aa1197`.

A111 L6 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `38932663`, `715347` bytes, SHA256 `f2b68d21af936fb53c118ed9cb6a6da219eee64f244f600f9994ca45ea5645a3`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:111:frame:1f3a286b71aa1197`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:112:frame:df40769fef6569ce`.

A119 L6 — `lot5-artifacts/series-7.jsonl.audit.jsonl` byte `42906545`, `926334` bytes, SHA256 `de4551913a6838f2f6386d0dfc757fbb3ee19fcc4c5621edb9a4779a69e9a47a`; before `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:119:frame:fb3efb1d36c1e9b3`, after `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:120:frame:8ed7af4e4ebca2e4`.

## Prochaine action exacte

Conserver ce ledger 9b immuable. Corriger le garde de sélection et le résultat du marqueur dans le helper propre ; tester les 104 propositions natives retenues, les vrais retours de sélection/fin et des retours manquants ou d’un autre plateau ; comparer les états d’acquisition au baseline. Soumettre les blobs sans commit pour un rejeu TRIA depuis le niveau 1. Ensuite relire le delta GMAP337 contre le ledger 7f, en attendant une preuve native pour toute nouvelle note.
