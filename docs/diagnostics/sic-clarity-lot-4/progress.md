# SIC · lot 4 · campagne 11

[Bilan](pass-11/README.md) · [Notes et réserves](pass-11/review.md) · [Comparaisons](pass-11/examples.md) · [Preuves](pass-11/evidence.md) · [Suivi P10](history-pass-11.md)

Dernière tête vérifiée avant la clôture `afa2189aed0627b92713d72730c859444ef7047b`. Source commune `d284fbc4e2f8748348d2272333c93e65fa5bab11`, main inclus `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. 21 parcours et LS20 réussis, 519 tests ciblés, 30 tâches de continuité, 10 079 certificats sans refus et aucune nouvelle perte. Les 118 pertes P8 et les 1 817 plus anciennes restent orange.

Pour P12, reprendre les dix ZIP du run 48809284440, la qualification 48811274556, l’archive 16537710142 et la continuité 48809284102. Vérifier d’abord la livraison sur main. Conserver les 10 079 positions et les admissions. Prioriser la marge de WA30 L9, la contradiction AS66 A127, les tuiles fixes de GABA, SS02 A151–152 et les quinze Why LS19. Poursuivre les 21 jeux selon review.md.

Départ vérifié `2a48128bbb93514f5ae3f764011e2ce7cce23d77`. Main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Intégration commune `68e774ac756073ea03e71441072f0e1adb42fbdd` inchangée depuis le contrôle P10. Les quatre runs P10 sont verts. Reprise sur les dix groupes de 48798461780, dont le second essai du groupe 0. Archive 16532145784 de qualification. Conserver 10 026 positions et 39 ajouts. Examiner séparément 118 et 1 817 pertes. Aucun changement des admissions.

Prochaine étape · contrôler les textes de WA30, AS66, SS02, LS19, GARE et PIPE avant de geler la source. [Bilan précédent](pass-10/README.md).

- Après `b762723a604d910b614666399a9e8ce344e16742` · SS02 A85 et A131 distinguent l’appui libéré et le prochain. GARE A33 annonce les deux arrivées dans l’ordre. À A51 le trajet individuel reste à prouver. Tests ajoutés, validation en attente.

- Après `7cc58138c91e205b2ef04fb07aa78954b4b7f772` · LS19 A190–194 sépare les deux prévisions. PIPE A14 date le premier retour mesuré sans en faire une prédiction. Les deux anciennes suites PIPE entrent dans la sélection de contrôle. Suite · AS66 et WA30.

- Après `20161367638d639fb1e756423aa646386f2cc21e` · AS66 A19 suit la transition au bord sous condition d’unicité. GRIL précise le coût et le gain conditionnel. PIPE et GRIL, 25 contrôles isolés réussis. Suite · mesurer les différences et les champs exposés.

- Après fe4d1ba7cb7a836569c4c5077eb074610a231bd6 · 10 archives et 10 065 dossiers de P10 vérifiés. 118 pertes P8 et 1 817 antérieures, 12 285 signatures hors lot. WA30 sépare le départ du porteur de la charge et situe le contact antérieur. Sur SS02, examiner A84, A130 et A491 entre deux créations d’appui. Les quinze Why LS19 avec une seule recharge ou aucune conservent l’hérité. Suite · figer la source commune pour les dix groupes et la continuité.

- Après `fb9a77209da6166799097bf2d9fab4566a302902` · 519 tests ciblés réussis localement, dont les six anciens cas de PIPE. Dix groupes, 643 décisions à visiter. Les plafonds, le catalogue et la chronologie restent inchangés. Suite · recueillir les résultats et traiter uniquement les groupes en échec.

## Intégration du lot 4

Intégrité [48815079257](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48815079257) réussie sur `8332b7ca125b47fe8326b97f5714dc3537c8dc6a`. Les 28 archives concordent, 8 551 commandes dont 4 945 poursuites. Durée au mur jusqu’au contrôle final, 30 min 45 s. Archive 16538116102.

La version 382 du site correspond à l’arbre GitHub 8ba33093, avant l’intégration du lot 3. Le lot 4 inclut celle-ci. Le compilateur écarterait les 204 variantes historiques en raison de huit empreintes obsolètes. Le rapprochement ne porte que sur les empreintes de source et les références mécaniques des quatre catalogues. Les deux fichiers d’admission du navigateur restent identiques. Vérifier indépendamment les 942 champs, les 15 champs de récupération et le résultat de la compilation avant d’avancer main. Aucun changement du moteur après le gel.

## Synchronisation avec le lot 3

Le lot 4 complet `b42bed089986aa8dce8de93d372d5d1921c8e292` a passé la [compilation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48815808941) et les 30 tâches de continuité de la PR 323. Sur la première source proposée, trois essais stricts WA30 se sont arrêtés à A608, A609 et A609 en 51 001 ms malgré la qualification P11 en 48 940 ms. Conserver la limite de 51 000 ms.

Entre-temps, main a intégré le lot 3 à `a892ea9f7bde40ee8f3b8d13615660591a5d0441`. Sa version 383 du site remplace la base de livraison. Les 15 conflits ont été résolus. Les deux registres publiés restent identiques à main. Le contrôle inverse les seules substitutions d’empreintes dans les catalogues et vérifie les 942 champs partagés, les 15 champs de récupération et les 132 champs du lot 3. Le contrôle local a réussi. La source combinée exige ses propres reçus depuis L1 avec LS20, les budgets, Chromium, les contrôles croisés et la continuité. Les dossiers de qualification P11 restent figés pour la comparaison.

Fusion vérifiée `ffcac89e62ced8568899c50eda501659ce521da4`, sans retard sur `a892ea9f7bde40ee8f3b8d13615660591a5d0441`. Contrôle ciblé des 145 fichiers TypeScript réussi. Les deux registres de production sont identiques à main. La fusion a modifié plus de 1 000 chemins. Les déclencheurs par chemin des dix groupes et de la compilation ne sont pas apparus. Point de reprise dédié aux demandes de requalification sur le même code. Vérifier ensuite les résultats de la PR 323 et l’identité du site avec main.

## Livraison de la [PR 323](https://github.com/yannick-fontan-1981/sra-playground/pull/323) sur la base de la v388

Départ `e9a20a9960267e08befb2bb6aff18c086e0936ea`, ancêtre `a892ea9f7bde40ee8f3b8d13615660591a5d0441`, main `e2b163365c6dbd3c8e41c51d9d56ef4502ce8864`. [Dix groupes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826612090), [compilation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826612236) et [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826636554) réussis sur la précédente combinaison. Qualification P11 conservée, 10 079 positions sur 11 646. Les 1 739 blancs du bilan ne mesurent pas la nouvelle livraison.

[Contrôle strict](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826636672/job/150148688559) sur `36ec17df14c6f1717abdd233a14438f2b6b680a6`. Le producteur du [reçu WA30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826636672/artifacts/16547075835) termine normalement. Le parcours s’arrête à A609, 62 gestes du L9 sur les 66 attendus, 51 001 ms pour 51 000 ms de temps mural. Les huit préfixes précédents concordent. L’agrégation refuse à juste titre `level_wall_time_budget`. Garder les plafonds et requalifier la nouvelle combinaison.

Premier point ouvert · comparer les changements communs aux deux branches, décisions, textes et preuves avant de recalculer les empreintes. [Site existant](https://sra-playground.yannick-fontan.chatgpt.site), privé, version 388.

### Source combinée prête pour les contrôles

[Comparaison des deux arbres](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48921274509) à `5c8810e0869a4dc36fc1e0da6b273ff3d03e39f6`. L’arbre de main `5217a7afa5b641c025d8a1c57a3184a2ae981ec9` est celui de la source Sites `52c2469ba97db1009e7bd29a2b7e1c8fec26b207` de la v388. Fusion locale et distante `01c4eb93f6126386e2d5de8fb860583e370254c5`, arbre `48391c9b4ea8999eb44254a9c1058a591620e250`. Douze conflits résolus. Le contrôle local a comparé les entrées, preuves et verdicts des sept catalogues avant de corriger les empreintes. Dans les registres complets des parents, la seule différence hors empreintes portait sur 202 diagnostics de source obsolète. Le moteur de Prismes avait également changé depuis la dernière compilation des catalogues.

Les sept fichiers se reconstruisent exactement pour les deux parents et l’ancêtre commun. Les contrôles FT09, SPOR, ESCT et des cinq récupérations retrouvent 942 et 15 champs. Le contrôle du lot 3 retrouve 132 champs, dont 58 proposés. Les 204 variantes et les 1 361 variantes en attente sont conservées. Les deux registres du navigateur sont identiques à main. Le test local a révélé un import manquant après fusion automatique dans le transport. Après rétablissement, les 524 tests ciblés passent.

Premier point ouvert · sur cette production figée, vérifier les dix groupes depuis L1, LS20, compilation, continuité, budgets de la PR et [résumé ordinaire](https://sra-playground.yannick-fontan.chatgpt.site/?game=WA30&runThrough=9#playground). Comparer les compositions réellement visibles à P11. [Contrôles de la PR](https://github.com/yannick-fontan-1981/sra-playground/pull/323/checks).
