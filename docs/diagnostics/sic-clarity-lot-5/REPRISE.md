# PR 325 · Livraison terminée · 21 jeux et trois témoins vérifiés en v390

12 décembre 2026. [PR 325 fusionnée](https://github.com/yannick-fontan-1981/sra-playground/pull/325) · [Tableau, notes C9, gestes par niveau et liens de test](delivery/LIVRAISON-390.md) · [Relevé des 24 parties sur le site](delivery/online-390.json) · [Référence Chromium](delivery/qualification-390.json).

- Branche codex/sic-clarity-lot-5 poussée à `d4f3d6b469d2098228b60f97eb5bb8e0861c1876`, intégrée sur [main](https://github.com/yannick-fontan-1981/sra-playground/commit/405f7fb9a28a0383ff344d6c6210d88adfc98b79) `405f7fb9a28a0383ff344d6c6210d88adfc98b79`. Source locale, poussée et déployée du [site privé](https://sra-playground.yannick-fontan.chatgpt.site) `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, version 390, déploiement `appgdep_6b1d6e10ad5c8191bf0cdcf1bda88a8f`. Les trois références ont le même arbre `9bf78abb92555933629af9819a08e2cfa29d4608`. Version, accès et URL revérifiés à la fin. Le journal postérieur à la fusion reste sur la branche documentaire.
- [Rejeu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931859054), [Chromium ordinaire](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931858963), [contrôle du lot 3](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931865402), [compilation de main](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48993735627), [stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48993735614), [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48993735611) réussis. Le paquet 16624563242 conserve les 512 empreintes de la qualification. Les 175 lignes de continuité et les 3 308 effets des stricts sur main concordent avec ceux de la PR. Comptabilité des étapes natives comparable à C9, 10,13 min murales, 51,15 min cumulées, pic 13 et 35,19 min au dernier contrôle.
- Sur le domaine publié, 21/21 WIN depuis L1, 134 niveaux, 3 889 gestes. RSWP 192/138 et TRCP 717/3 complètent le lot. Tous les compteurs par canal correspondent à 16599136936. La somme des panneaux est de 6 494 blancs et 5 182 orange. Retirer les 6 blancs et 3 orange des récupérations de SS08 et SS09 ramène à 6 488 blancs et 5 179 orange, aucun absent. Aucun écart de couleur avec C9, 123 différences de texte à couleur constante, ventilées dans le tableau. Les notes C9 demeurent partielles, sans réévaluation de la v390.
- Les trois témoins ont aussi gagné depuis L1. Sur les cinq chronologies complètes, aucune discordance de couleur avec « Prewritten explanation ». Les 36 renvois suivis en ligne coïncident avec les cibles et les clés de trame du contrôle Chromium. Les vérifications de SS09, LS20, SS07, SS01 et SS05 sont détaillées ci-dessous. Les premiers arrêts de rendu lors de l’exécution simultanée ont été surmontés en isolant les parties longues.

Livraison close. Prochaine étape éventuelle, uniquement sur nouvelle demande, reprendre les Why de SS09, les retours après transfert de LS20 et les réserves éditoriales du [bilan C9](campagne-9-relecture.md). Surveiller la faible marge du témoin WA30 L9. Aucune campagne 10 engagée.

Suivi précédent `5d0ad393780bf0da297c273f0fd8ea03a004181a` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Dix-neuf jeux relevés sur la v390 avant les deux derniers parcours

Main `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, v390 `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, compilation 48993735627 et références 48931858963 / 16599136936. Dix-neuf jeux du lot et trois témoins confirmés sur le domaine. Les six relevés supplémentaires sont MOTO 171/0, TEQU 318/0, TRIA 344/13, VOIS 464/124, VALV 171/0 et VC33 436/140. Bilan hors récupérations des dix-neuf jeux, 3 539 gestes, 5 579 blancs, 5 038 orange, aucun absent. Attendre la fin de « Resolution summary updates pending » même après la victoire, notamment pour VALV.

Derniers contrôles, terminer RSWP et TRCP en sessions isolées depuis L1. Rapprocher chaque canal du relevé avec 16599136936, conserver les 36 liens suivis et le détail des cinq chronologies. Vérifier main, l’identité du déploiement et les accès puis clore la livraison sans engager C10.

Suivi précédent `588838d7aba9628042070a7537c10201a25c24d3` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Treize jeux et les trois témoins revérifiés sur le domaine privé

Main `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, v390 `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, 48993735627, 48993735611 et 48993735614 réussis. Référence de comparaison 48931858963 / 16599136936. Aux sept jeux précédents s’ajoutent KATA (432/0), REWI (39/54), TR87 (497/100), GRAV (157/83), GLOB (197/40) et GMAP (205/2). Chaque parcours ordinaire part de L1 et se termine par WIN. KATA A104 cite les huit partitions et le coût de 41 commandes. Le panneau « candidate F » affiche une note historique, distincte de la note C9. Sur les treize jeux, 2 812 gestes, 3 675 blancs et 4 761 orange, hors les trois récupérations.

Compléter le contrôle des compteurs de MOTO, TEQU, RSWP, TRCP, TRIA, VALV, VC33 et VOIS. Comparer chaque canal, archiver le relevé en ligne et revérifier l’état distant avant de clôturer.

Suivi précédent `c8724a2321a03f5477dbe31824e4131aa6870adb` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Les cinq chronologies prioritaires concordent avec le site

État revérifié après les sessions, main `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, v390 `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, politique et adresse identiques. Source 48993735627, contrôles 48931858963, 48993735611 et 48993735614. SS01, SS05, SS07, LS20 et SS09 terminés. Les contrôles rapides sur les 2 518 lignes et leurs 26 545 boutons concordent avec les archives de Chromium, y compris les 84 gestes ciblés. Les 36 sauts testés en ligne retrouvent la bonne action et le bon niveau. Les arrêts du navigateur lors du premier passage parallèle n’ont pas été comptés.

SS01, huit niveaux depuis L1, 36 / 32 / 42 / 79 / 61 / 116 / 37 / 41. Les 444 lignes et 2 406 références retrouvent `349266-cc5c5ef3-357ca98d`, les 9 témoins `7854-1cd848f6-d892bb92`. A37 orange/blanc/blanc, A69 et A376 tout blanc, renvois A37→L1 A22, A69→L2 A68 et A376→L7 A375. SS08, victoire après 463 gestes et une récupération, Why 105/359, Check 150/314 et Observed 156/308. Les 411 blancs et 981 orange du panneau incluent cette récupération. Hors récupération on retrouve exactement 409/980.

Étape suivante, compléter les relevés par canal des 14 autres parties du lot dont KATA et REWI, puis rapprocher les données du site des [24 références](delivery/qualification-390.json). Les sept jeux du lot déjà relevés donnent 2 210 gestes, 2 148 blancs et 4 482 orange hors récupération.

Suivi précédent `24a381f31799606b9e2fa74630d8ebba08b574b8` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · SS07 · les 23 critères partagés sont confirmés en ligne

GitHub main `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, v390 `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, paquet 48993735627, continuité 48993735611 et stricts 48993735614 réussis. Chromium 48931858963 / 16599136936. [SS07](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS07&runThrough=8#playground) sur le site privé, résultat WIN, « Les deux destinations sont occupées », 54 / 59 / 28 / 73 / 69 / 45 / 87 / 134 gestes par niveau. Les 549 lignes et 7 053 boutons de référence retrouvent `614537-aaf9cc53-d179a841`. Les 23 témoins retrouvent `26676-600ab538-d3618de4`. Why 314/235, Check 508/41, Observed 507/42. Aucun absent ni désaccord entre préfixe et couleur. A39 et A547 tout blanc. A289 Why orange, Check et Observed blancs.

Un lien de trame par témoin a été suivi sur le site, 23 sur 23. Pour A39, 49, 68, 71, 74, 89, 92, 95, 106, 109, 121, 125, 137, 145, 156, 171, 220, 231, 282, 289, 305, 541 et 547, la première citation retrouve l’action précédente, l’empreinte et le niveau attendus. Le saut A145→A144 reste dans L4. Les 219 Check ont la même preuve et le même texte que le lot 2.

Étape suivante, terminer les relevés en ligne des 15 autres jeux du lot après SS09, LS20, CASC, DICO, ONDE et SS06. Inclure la récupération de SS08 et contrôler SS01 après SS05. Conserver les sessions longues isolées. [Tableau complet](delivery/LIVRAISON-390.md).

Suivi précédent `a8245fe33f263b87f12d67230f2cfd860a25ad2a` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · LS20 · vérification en ligne réussie

Main `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, paquet 48993735627, v390 `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, référence 48931858963 / 16599136936. [LS20](https://sra-playground.yannick-fontan.chatgpt.site/?game=LS20&runThrough=7#playground) en SIC ordinaire, VICTORY depuis L1, 15 / 45 / 41 / 43 / 48 / 94 / 107 gestes. Les 393 lignes et 2 934 références coïncident, contrôles `378441-a40d2ba-d71a49c` et `21762-a9460a59-69edb3f3` pour les 22 témoins. Why 154/239, Check 124/269, Observed 55/338, aucun absent. Les 19 Why et les 10 Check admis sont blancs. A102 et A145 orange/blanc/orange. A108 et A154 blanc/blanc/orange. Quatre sauts vérifiés avec niveau, focus et empreinte, A102→L3 A101, A108→L4 A107, A145→L4 A144 et A154→L5 A153.

Prochaine session isolée SS07 depuis L1. Vérifier les 23 critères, les 1 647 champs, les liens et le maintien du lot 2. Continuité 48993735611 et stricts 48993735614 réussis.

Suivi précédent `be03ebd0933ea76ab415dde0943ca5ada33af5ee` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · SS09 en ligne et contrôles finaux de main réussis

[Livraison et liens des 21 jeux](delivery/LIVRAISON-390.md) · [Références](delivery/qualification-390.json). GitHub `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, site v390 `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, compilation 48993735627. Sur main les 30 jobs de continuité 48993735611 et les 11 jobs stricts 48993735614 réussissent. Les 175 lignes de continuité coïncident avec la PR. 16626120258 contre 16598749294, mêmes 3 308 effets, séries, types de parcours, 69 préfixes, plafonds et résultats. WA30 L9, 50 844 ms décomptées sur 51 000, marge 156 ms, 66 gestes sur 80. Il s’agit du témoin strict, hors lot 5.

SS09 isolé sur le site, résultat officiel WIN, « Les deux destinations sont occupées ». Huit niveaux, 133 / 35 / 49 / 117 / 22 / 120 / 128 / 135 gestes. Les 739 lignes et 10 122 références affichées retrouvent `815125-ea62c6f2-dfa2d72`, les 27 gestes ciblés `30708-9873a3ad-5fb30f7f`. Concordance avec 16599136936. Sur 2 223 champs, récupérations comprises, toutes les couleurs sont conformes. Why 202/539, Check 167/574 et Observed 165/576, aucun absent. Les 27 Check et 23 Observed de C9 sont blancs. Références suivies sur le site A94→93, A110→109, A529→528, A540→539 avec focus et niveau confirmés. À A94, les volets de décision et de preuve s’ouvrent, le Why reste orange. SS06, ONDE et DICO terminés depuis L1, 390/825, 98/34 et 104/109.

Suite en sessions séparées, LS20 puis SS07 en priorité, ainsi que SS01 et les compteurs restants. Les interruptions de Chrome en parallèle, dont KATA, sont exclues des résultats.

Suivi précédent `4a53bd85b013bc00232c1eea3c45585ba35cbcbc` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Premiers résultats de la v390 et reprise des sessions interrompues

GitHub `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, Sites `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, version 390 et mêmes accès revérifiés. Compilation 48993735627, Chromium 48931858963. Sur le domaine publié, SS05 atteint huit niveaux en 393 actions, 1 102 blancs, 77 orange, aucun absent. Les champs des 393 gestes et les 4 030 boutons de référence concordent avec l’archive 16599136936, contrôle `406553-281c0f10-81ddbf14`. A139 vers A138 et A140 vers A139 redonnent le focus au geste cité dans L3. CASC atteint six niveaux en 95 gestes, 284 blancs et un Observed orange.

La lecture parallèle de huit jeux s’est heurtée à l’arrêt du moteur de rendu de cinq onglets Chrome. Aucune de ces parties interrompues ne vaut comme résultat. SS09 relancé depuis L1, puis LS20, SS07, SS01 et SS08 à reprendre en groupes réduits. Relever le tableau de couverture des autres jeux. Les 21 parties Chromium du paquet identique gardent leur preuve indépendante. Contrôles sur main 48993735611 et 48993735614 toujours en cours.

Suivi précédent `d9b692f087e289fcd3068e27dc7df6d6341bf0bc` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Départs depuis L1 et rapprochement du panneau en ligne

Site v390 `fb4887dedcbdcac4ee15caa81985ccb423637e5d` et GitHub main `405f7fb9a28a0383ff344d6c6210d88adfc98b79` inchangés, compilation 48993735627 et contrôles 48931858963 / 48931859054. Le navigateur du programme local n’étant pas installé, le contrôle en ligne passe par Chrome connecté au site privé. Les cinq parcours ordinaires SS09, LS20, SS07, SS01 et SS05 sont lancés depuis L1. Le dernier pointage intermédiaire relève respectivement 188, 218, 221, 101 et 122 commandes en mode SIC. Rejeux sur main 48993735614 et continuité 48993735611 en cours.

[Références des 24 jeux](delivery/qualification-390.json) calculées sur 16599136936. Pour chaque geste, comparer le numéro, le niveau, la commande affichée, les triplets de légende, texte et couleur et les couples de libellé de lien et de clé de trame, dans l’ordre du panneau complet. Les contrôles rapides utilisent la longueur UTF-16 du tableau JSON compact, FNV-1a sur ses unités UTF-16 puis DJB2 XOR. L’empreinte SHA-256 porte sur les octets UTF-8. Les compteurs du panneau incluent les récupérations. C9 les décompte séparément.

Suite du contrôle, couvrir aussi les compteurs des 19 autres jeux du lot par le parcours ordinaire en ligne et vérifier les liens prioritaires dans les cinq sessions. Consigner le résultat des répétitions sur main et distinguer le périmètre réellement vu du périmètre déjà validé sur la compilation identique.

Suivi précédent `d78b7b0921c3a9cfb4e8e8dd56feac5a4576dc8a` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Version 390 publiée · contrôle des parcours en ligne

Déploiement `appgdep_6b1d6e10ad5c8191bf0cdcf1bda88a8f` réussi. Sites confirme la v390, version `appgprj_6adbc388d79081918581b93b919d7258~appgver_c8d57c9a9da881919dbefc5dff47fc83`, source poussée `fb4887dedcbdcac4ee15caa81985ccb423637e5d`, main `405f7fb9a28a0383ff344d6c6210d88adfc98b79` et arbre `9bf78abb92555933629af9819a08e2cfa29d4608`. Même URL https://sra-playground.yannick-fontan.chatgpt.site et même politique d’accès que v389. L’empreinte de contenu enregistrée par Sites est `sha256:c62bd6d150719d7bf44615145b59bc5690a86b6fc453b888cf8dea5739945a86`. L’empreinte du fichier tar local est indiquée séparément ci-dessous.

Paquet 48993735627, archive 16624563242. Référence Chromium 48931858963, archive 16599136936. Continuité et stricts du même arbre passés en PR, répétitions 48993735611 et 48993735614 suivies sur main.

Étape suivante, exécuter les parcours ordinaires SIC depuis L1 sur le domaine privé, avec SS09 et SS07 jusqu’à L8, LS20 jusqu’à L7. Vérifier les 50 et 29 nouvelles admissions, les 23 critères de SS07, les champs de récupération, les couleurs et les liens. Compléter avec SS01 et SS05 et réconcilier le tableau des 21 jeux, sans réévaluer les notes.

Suivi précédent `2c0f8008c17e39716ae4f24328ec35205c555798` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Paquet de main vérifié avant publication privée

Main `405f7fb9a28a0383ff344d6c6210d88adfc98b79`, compilation 48993735627 réussie, archive 16624563242. Même arbre `9bf78abb92555933629af9819a08e2cfa29d4608` que la qualification `d4f3d6b469d2098228b60f97eb5bb8e0861c1876` et que la source locale et poussée du site `fb4887dedcbdcac4ee15caa81985ccb423637e5d`. Les 5 728 entrées de compilation et les trois registres coïncident avec 16598741275. Les 512 fichiers compilés sont identiques aux dix séries de 48931858963, manifeste SHA-256 `c6fb5cfcf23247b5ce7291a7f429d9f263cd7b3e567318709e9a541f1124130a`. L’archive contient ces 512 fichiers vérifiés et le manifeste du site, SHA-256 `1744a2027520207d97e4adadb5089ef638e18a1d17d2d604b6d0707599011d15`. Entrée attendue `/assets/index-MvXq3ook.js`.

[Contrôle des images](delivery/verify-delivery-crops.py) et [comparaison de SS07](delivery/verify-delivery-ss07.py) ajoutés au suivi. Les répétitions sur main 48993735611 et 48993735614 sont lancées. Les mêmes contrôles sur l’arbre de fusion de test sont réussis.

Étape suivante, publier la version suivant v389 sur le projet existant sans changement des accès, rapprocher le SHA source et l’archive, puis tester en ligne les commandes SIC depuis L1 et les sauts des champs dans Resolution Summary.

Suivi précédent `b2c793bc17f1c794003e270b5708b6fe40534410` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Fusion vérifiée et préparation du paquet de main

GitHub confirme la fusion de #325 à `405f7fb9a28a0383ff344d6c6210d88adfc98b79` sur main. Aucune différence de fichier avec la tête `d4f3d6b469d2098228b60f97eb5bb8e0861c1876` de codex/sic-clarity-lot-5. Site v389 `094653f54428c25ce0a52314a46d3d1c19ff869c` préservé pendant la reconstruction. Le suivi hors main conserve ses propres commits pour ne pas déplacer la source de la livraison.

Contrôle direct sur SS07, 16539490157 et 16537583499, empreinte `6fc69c53c3f14e825504560c0d659a99b20a2c91606c887607c4bd21b1f268e8`. Les 219 commandes et décisions, observations, exécutions, preuves et retours de 16598581029 conservent les choix du lot 2. Les 1 647 champs de 16599136936 et de 16587298838 concordent ainsi que 2 682 citations. Les 314 sauts sur 23 témoins ont été suivis. Pour SS01 et SS05 les registres de main sont inchangés. Les 175 lignes de continuité concordent avec 48820070406. En reprenant les bornes d’étapes GitHub de C9, le run 48931859054 mesure 10,13 min murales, 51,15 min cumulées, un pic de 13 groupes et 35,19 min jusqu’au dernier contrôle. Les durées précédentes isolent les rejeux dans ces étapes.

Prochaine vérification sur la fusion, contrôler le paquet 48993735627 contre les 512 empreintes et les 5 728 entrées de 16598741275, surveiller les répétitions de continuité 48993735611 et de rejeux stricts 48993735614, vérifier l’arbre Git `9bf78abb92555933629af9819a08e2cfa29d4608` et les accès avant publication privée. Après livraison, tester en priorité SS09, LS20 et SS07 depuis L1 dans le panneau ordinaire.

Suivi précédent `cee144fb70a5607c4483c924667a08a7ae0cb9d7` sur `docs/sic-lot-5-livraison-20261212`.

# PR 325 · Qualification de la tête et des images avant fusion

Le 12 décembre 2026. Branche codex/sic-clarity-lot-5 `d4f3d6b469d2098228b60f97eb5bb8e0861c1876`, arbre `9bf78abb92555933629af9819a08e2cfa29d4608`. Main `0831c47de2efed3467355569a24bf52a3ac141e9` inclus, 111 commits d’avance et aucun de retard. La fusion de test `0e6d0f7066bff0c781c8a0593dc8be464ed9dca5` n’a aucun écart de fichier. Site v389 `094653f54428c25ce0a52314a46d3d1c19ff869c`, accès inchangés.

- 48931859054, 15 groupes et contrôle réussis. Rejeu SIC depuis L1, 32 jeux, 213 niveaux, 7 517 gestes et quatre réinitialisations séparées. 949 tests, typage, préfixes et effets conservés. Marge minimale 3 713 ms sur LS20 L6 et un geste sur SS06 L2. Rejeux en 605,5 s, 13 groupes au pic et 2 778,757 s cumulées, 35 min 09 s jusqu’au dernier contrôle. Les 11 jobs stricts de 48931865384 et les 30 de continuité de 48931865412 passent. Le ciblage 48931865402 confirme 333 gestes, 999 champs et 2 623 liens de SS01/05. Continuité redondante ignorée dans ce seul workflow. Références 48820070411, 48820070406, 48820070436 et 48820057859 vérifiées.
- Paquet 48931858943, archive 16598741275. Les 512 empreintes concordent avec les dix groupes Chromium 48931858963. Les 449 réassociations, les 27 champs d’isolation et les 2 803 admissions, dont les 219 Check de SS07, sont conservés. Archive 16599136936 face à C9 16597998740, 24 jeux, 159 gestes ciblés et 1 285 sauts réussis. Sur le lot seul, 21 jeux, 134 niveaux, 3 889 gestes, 6 488 blancs, 5 179 orange et aucun absent. Aucun changement de couleur. 123 textes blancs diffèrent à couleur constante. Les 247 positions C9, dont les 105 admissions, sont toutes conformes. Trois récupérations du lot ajoutent séparément 6 blancs et 3 orange.
- Les 100 miniatures différentes sont reconstruites sur les archives natives 16599181421 et 16598816464 de cette tête, empreinte des 50 paires `413053fb43135b125efe53fb603cd639bc6ea0dbeb18b55b78ab09990abc27bd`. Aux 49 régions résiduelles s’ajoute SS01 A69, translation seule de (26,38) à (26,35), aucun pixel résiduel et deux vues de la zone réunissant départ et arrivée (3 × 6). Aucun écart de référence de preuve.

Étape suivante, contrôler la source de livraison et les deux références, fusionner sous garde du SHA, puis vérifier le paquet recompilé depuis main avant de publier à accès constants. Aucun changement de barème.

Suivi précédent `fe251b4519dff656249a5295bd6d92b669467d11` sur `docs/sic-lot-5-livraison-20261212`.

# Suivi de livraison · Troisième contrôle · PR 325

Branche `codex/sic-clarity-lot-5`, tête vérifiée `d4f3d6b469d2098228b60f97eb5bb8e0861c1876`, arbre `9bf78abb92555933629af9819a08e2cfa29d4608`. Main `0831c47de2efed3467355569a24bf52a3ac141e9`. Site v389. La branche documentaire intègre ce gel et conserve les SHA antérieurs dans son historique.

Le contrôle local des 837 décisions retrouve les 2 329 approbations S25 de SS01/SS05, les 333 gestes ciblés et leurs 999 champs. Les contrôles ciblés GLOB, REGN, CATR et DC22 48930568974 ont réussi sur e17d08b3. Seules 22 clés de seconde lecture sur SS01 ont changé dans le code livré entre e17d08b3 et d4f3d6b4. La comparaison KATA 16597464547 et VALV 16597539223 confirme respectivement 432 et 171 champs blancs en partie ordinaire. Le changement de tête a annulé les contrôles de PR non terminés de e17d08b3.

Exécutions de référence pour la décision de fusion sur d4f3d6b4

| Vérification | Run |
| --- | --- |
| 24 parcours Chromium depuis L1 | [48931858963](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931858963) |
| 15 groupes natifs, plafonds et mesures | [48931859054](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931859054) |
| Paquet privé et registres | [48931858943](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931858943) |
| Relecture du lot 3 | [48931865402](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931865402) |
| Rejeux stricts | [48931865384](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931865384) |
| Continuité SIC | [48931865412](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48931865412) |

Après validation, relire les deux têtes, fusionner la PR avec garde sur le SHA, vérifier l'égalité des arbres. Poursuivre avec le paquet GitHub issu de la fusion, le contrôle des accès existants et les parcours en ligne depuis L1.

# Livraison du lot 5 · PR 325 · Réconciliation complète de SS01 avant fusion

Branche `codex/sic-clarity-lot-5`, tête poussée et relue `e17d08b34dd3ec9e19a9b2a9fb508eda4fca6c61`. Main `0831c47de2efed3467355569a24bf52a3ac141e9`. Site v389 inchangé. Le suivi parallèle `docs/sic-lot-5-livraison-20261212` est à `ec6f6e4fe6d4b489aa8dcd4ecaa875e2cd0d1053`. Le suivi de production reprendra sur cette branche après la fusion.

Le contrôle 48930573041 du lot 3 a rejeté cette tête en comparant une phrase candidate de SS01 A3 à S25. La nouvelle proposition constate dix pixels modifiés sans en déduire un mouvement, là où S25 proposait une translation de motif. Les deux candidates restent en réserve. La relecture locale des deux journaux retrouve 2 329 approbations, 182 réserves et les 333 cibles de contrôle.

- Archive 16597054487 du commit de test `9b4b83149e5f086ef7ccc928326b9d7ff6005264`, même arbre `cf3f456ebe7f4c3001678cb40eb3bc79d4efde98`. Comparaison des 837 gestes avec S25, puis des variantes avec le groupe SS01 16597699071. Les 18 décisions distinctes conservent les deux empreintes publiques, les liens, le critère et les textes hérités. [Les 52 écarts de champ](../sic-clarity-lot-3/series-25-lot5-bindings.json) se répartissent entre 25 réserves et 27 compositions déjà approuvées. Les cinq clés A37/A69 étaient réconciliées. Les 22 restantes couvrent 16 formulations identiques et six précisions sur le nombre de pièces correspondantes. Les votes, l'archive S25 et le registre d'origine ne changent pas. Le contrôle compare la provenance des deux clés avant de confronter à nouveau les 837 gestes et le rendu.
- Run natif 48930568923, rendu 48930568995 et paquet 48930568921 (16598176286, 512 sommes vérifiées). SS07 retrouve 1 329 blancs avec les 1 647 champs du lot 2. SS06, SS08 et SS09 retrouvent 390, 409 et 530 blancs. Les 50 nouvelles admissions de SS09 concordent. Chromium confirme KATA 432 blancs, 123 secondes signatures exactes et une reformulation (16597464547), VALV 171 blancs (16597539223). Contrôles transversaux engagés 48930568974, 48930573028 et 48930573050. Utiliser les résultats de la dernière tête pour décider la fusion.
- [Miniatures du parcours ordinaire](delivery/verify-frame-crops.py). Au premier gel, les 98 miniatures différentes de C9 correspondent aux 49 premières régions résiduelles. Les 46 translations LS20 ont été vérifiées séparément sur les deux plateaux. La file de 96 retours détaillés explique les recadrages. Le premier relevé donne `875811c36f97faa6546217c3ff67baaf494c067c2b7bc2df8433d8d7dc1da6f4`. Le refaire sur la qualification.

Étape suivante sur le SHA déclenché par ce commit, vérifier les contrôles de PR, les plafonds des 32 jeux, les 449 doubles signatures, les 27 champs d'isolation et les 24 parcours Chromium. Contrôler séparément les champs de récupération. Si tout passe, fusionner, refaire le paquet depuis le commit de main et publier à la même adresse et avec les mêmes accès. [Comparaison des relevés en ligne](delivery/compare-live.py). Aucun changement de méthode de notation.

# SIC · Lot 5 · Deuxième qualification avant livraison · 12 décembre 2026

Branche `codex/sic-clarity-lot-5` poussée à `345bfa20bdeeebed3e577ebd0576f29e75b527e7`, arbre `755cc9bdbcdf0e1e9c4d8d9a655c753cb9824a2b`. Les deux parents sont conservés. PR 325 ouverte et fusionnable, main `0831c47de2efed3467355569a24bf52a3ac141e9`, site v389. La tête de ce deuxième gel sera le SHA de chaque exécution déclenchée par ce commit.

### Premier assemblage

- Comparaison des parents 48928392743, paquet privé 48928392736 (16597105689) et 11 contrôles stricts 48928398293 réussis. Continuité 48928398319 à recontrôler. Référence C9 extraite et vérifiée 16597401177.
- 48928392751 retrouve sur les 15 groupes les 32 parcours, 213 niveaux et 7 517 commandes dans les plafonds natifs, 2 537,511 s cumulées. Le contrôle complet est refusé. Les assertions sur deux ports et le couple du lot 3 (48928398316) nécessitaient une réconciliation. SS01 A37 perdait deux validations. Sur REGN et DC22, le comparateur omettait la lecture signée du panneau ordinaire. Les 2 286 champs sont identiques après correction du comparateur.
- Chromium ordinaire 48928392875 a mis en évidence d'autres différences, dont les 730 replis de SS07 contre le lot 2 livré (48909518865, 16587298838), 27 sur VALV et 123 sur KATA. Ce premier build est exclu de la livraison.

### Corrections vérifiables

Le choix de description du relais repose sur la traction attestée. Reconstruction de 538 choix de SS07 du lot 2 et de 949 de SS06/08/09 de C9, 1 487 concordances. Vérifier le retour et les couleurs sur une nouvelle partie. Les ordres de sondes exigent la séparation mesurée. CASC A68 ne peut décrire la case de destination vide que si les masques et la trame la confirment. GMAP A17 et TRIA conservent les trois régions mesurées, coordonnées comprises.

[Registre des secondes signatures](delivery/reader-bindings.json) dans l'ordre jeu, action, champ, signature conservée, seconde signature, SHA-256 du texte UTF-8, image de décision, image de retour, texte changé. Le registre de base ne change pas. Il faut la première clé au bon emplacement, les preuves locales et la seconde empreinte complète. Les 304 premiers cas examinés portent sur le classement des entrées, les formes suivies et les deux images de SS01 A37/A69. Un décompte identique de pièces ne prouve pas que la cible a été atteinte. Les formulations de secours restent orange.

Sur KATA A104–144, 123 signatures supplémentaires distinguent les plafonds de 50 actions du rejeu et de 600 du parcours ordinaire. La recherche compare cinq coûts (45, 41, 49, 50, 50) ou huit (45, 51, 41, 49, 50, 50, 58, 58), retient les mêmes 41 gestes, et seul Why A104 change. Sur VALV A2–10, [le test d'isolation](delivery/verify-isolation.mjs) sur 16596489337 et 16596714640 retrouve 171 champs par session et refuse 756 altérations. L'identifiant local est vérifié avec les deux références avant toute normalisation du nom de session. Sept catalogues comparés, 14 producteurs réassociés et 204 variantes historiques conservées.

### Étape suivante

Vérifier la tête distante, les nouveaux runs stricts, la continuité, les contrôles des lots 3 et 5, les 15 groupes natifs et le parcours Chromium de 24 jeux depuis L1. Contrôler les 427 secondes signatures, les 2 803 admissions et les 247 positions de C9 dans le panneau, avec les 219 Check partagés. Après validation, fusionner et comparer le build issu du commit de main. Conserver l'accès actuel et l'URL. Rejouer sur le site les parcours prioritaires et compléter la reprise à partir de la fusion. Aucune nouvelle campagne ni réévaluation des notes.

# SIC · Lot 5 · Intégration de la PR 325 · 12 décembre 2026

## Gel des deux parents avant qualification

Branche `codex/sic-clarity-lot-5`. Lot C9 `967759ce09ab477871d52d7cfac154a56109024f`, main `0831c47de2efed3467355569a24bf52a3ac141e9`, ancêtre `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Site v389, source `094653f54428c25ce0a52314a46d3d1c19ff869c`. Reçus de contrôle antérieurs réussis 48820070411 (11 jobs), 48820070406 (30), 48820070436 (1), 48820057859 (1). Références natives 48811631160 et Chromium 48815224516, reconstitution 48815909769.

Les 28 fichiers en conflit sont rapprochés. Les sept catalogues et 132 champs du lot 3 concordent après inversion des substitutions de 14 empreintes de producteurs. Les 942 champs historiques et 15 champs de reprise sont vérifiés. Les 219 Check de SS07 restent ceux du lot 2 selon [la comparaison des décisions et preuves](../sic-clarity-lot-2/delivery/ss07-shared.py), archives 16539490157 et 16537583499. Les 23 critères et les 52 réassociations sont retracés dans ce contrôle. Pour SS01/SS05 conserver les deux registres de main, dont A376 Why blanc et A37 Why orange. Le registre combiné provisoire compte 27 142 positions avec 2 315 ajouts et 269 remplacements. Voir [assemblage](delivery/combine.py) et [catalogues](delivery/reconcile-producers.py).

Étape suivante sur la tête de ce gel, relever les identifiants GitHub Actions des quinze groupes natifs depuis L1, du contrôle des parents, de la compilation, des parcours Chromium ordinaires et des contrôles de PR. Vérifier les effets, les plafonds et chaque écart avant fusion. Les 21 notes C9 restent partielles. Aucun élargissement des accès.

# SIC · Lot 5 · Reprise du 11 décembre 2026

## Campagne 9 · Clôture du 11 décembre 2026 à Recife

**6 488 champs blancs (55,61 %) et 5 179 orange (44,39 %).** Sur les 11 667 champs de 3 889 gestes, aucun ne manque. Les 105 admissions font gagner 0,90 point de couverture. Les 21 notes restent partielles, avec une moyenne de 4,09/5. Le gain de précision local ne suffit pas à rehausser la note d’un parcours.

La relecture de 292 décisions sur 25 niveaux en ajoute 8 dans SS08. Le cumul atteint 1 449 décisions sur 100 niveaux, soit 37,26 % des gestes du lot. Tous les sauts du cumul ont été vérifiés dans Chromium. La comparaison automatique couvre les 134 niveaux des 21 jeux du lot et les onze jeux témoins.

[Bilan](campagne-9-relecture.md) · [Journal](campagne-9-journal.md) · [Champs](reader-field-review.json) · [Signatures](campagne-9-signatures.json) · [Reçus](campagne-9-recus.json) · [Évaluation](campagne-9-evaluation.json) · [Validation](final-validation.json)

### Effets sur la lecture

| Champ | Orange devenu blanc | Blanc reformulé | Texte inchangé, preuve renouvelée |
| --- | ---: | ---: | ---: |
| Why | 29 | 0 | 61 |
| Check | 44 | 35 | 9 |
| Observed | 32 | 8 | 29 |
| Total | 105 | 43 | 99 |

Les 148 changements visibles se répartissent entre 105 nouveaux blancs et 43 reformulations. Les 99 renouvellements conservent la formulation et la couleur. Les 2 698 positions historiques ont été conservées. Les admissions nouvelles concernent SS09 (+50), LS20 (+29), SS08 (+14), SS06 (+6) et CASC (+6). Chaque choix est documenté avec le texte antérieur et la preuve de la composition retenue.

### Vérifications

**Production** [`8cb573a00d84ff78d026c197ac3d396958070533`](https://github.com/yannick-fontan-1981/sra-playground/commit/8cb573a00d84ff78d026c197ac3d396958070533). Les quinze groupes de [48811631160](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48811631160) ont rejoué depuis L1 avec un worker par jeu, sur la première tentative de ce gel. Les seize jobs ont réussi. Le typage, 910 tests principaux, 216 tests ciblés et les consommateurs communs ([48811631307](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48811631307)) ont réussi. La continuité porte sur 175 entrées réparties dans 26 fichiers. Le rapprochement des 32 jeux, 213 niveaux et 7 517 gestes ([48812523209](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48812523209), artefact `16537799991`) conserve commandes, images, animations, préfixes, effets physiques, budgets et résultats. Le complément [48814361006](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48814361006) vérifie 26 décisions.

**Rendu** [`00753456cbd47c47a9a2257e20cc30fd9a589e65`](https://github.com/yannick-fontan-1981/sra-playground/commit/00753456cbd47c47a9a2257e20cc30fd9a589e65). Les dix groupes Chromium, le contrôle et la compilation de [48815224516](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48815224516) ont réussi. La référence est [48803174819](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48803174819). Sur les 22 551 champs comparés, les 148 différences visibles sont toutes prévues. Avec les témoins, 5 771 images et 1 927 liens ont été contrôlés. Le lot en compte respectivement 5 054 et 1 688. Les 89 fichiers compilés de l’artefact `16538842105` ont été vérifiés par empreinte, ainsi que le registre actif. Les 2 803 empreintes du lot sont présentes dans le premier JavaScript compilé.

**Reconstruction** [`436616e57f3899d5ded245da4f267a27b24c39ae`](https://github.com/yannick-fontan-1981/sra-playground/commit/436616e57f3899d5ded245da4f267a27b24c39ae), [48815909769](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48815909769), artefact `16540525049`. Les quatre relectures et les vérifications historiques couvrent les 2 803 signatures du registre. Les 33 champs de SS01 et SS05 gardent leur affichage et les 31 blancs de ce témoin ont été reconstruits. À SS01 A37, Why reste orange et les deux autres champs blancs. Les 219 Check de SS07 sont identiques. Aucune régression relevée sur les parcours vérifiés. Le premier gel refusé pour la sérialisation de Space est détaillé dans le journal.

**Mesures**. Du premier groupe natif du gel retenu au dernier contrôle, 29,67 minutes. Les rejeux ont demandé 8,27 minutes murales et 48,07 minutes cumulées avec un pic de 10 groupes simultanés. Le temps imputé aux niveaux totalise 2 481 232 ms. Les marges observées atteignent 12 536 ms à LS20 L6, 8 155 ms à WA30 L9 et 10 883 ms à CASC L6. Les budgets restent inchangés.

**Intégration**. Le dernier `main` contrôlé avant fusion est [`1e48ce6c03513fe87ef14be3f751fe5031a7fd01`](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01). Il est entièrement inclus. La demande finale de Yannick autorise la fusion de tout le lot 5 dans `main` et sa livraison privée. Le contrôle de publication doit vérifier l’égalité des arbres Git complets et l’accès existant. Les identifiants de fusion et de version sont à relever après publication.

### Intégration de la PR 325 · Vérification des registres générés

Le premier contrôle partagé a refusé l’ancienne empreinte de `choice-route-rationales.ts`. Les 44 décisions de validation du lot 3 retrouvent exactement les mêmes 58 champs proposés et les 74 textes conservés. Seule l’empreinte du catalogue change dans leur reçu.

**L’archive 16538842105 est écartée de la livraison.** Elle contient les 2 803 signatures mais la génération depuis les anciens catalogues écartait aussi 204 variantes historiques. La correction actualise les empreintes de 12 producteurs dans les quatre catalogues actifs. Le vérificateur inverse chaque substitution pour retrouver les quatre originaux octet par octet. Sur les 942 champs des traces G de FT09, SPOR et ESCT, puis les 15 champs des cinq reprises F, la recomposition conserve les formulations, les preuves et les verdicts. Les 1 361 variantes en attente restent inchangées.

Le registre du navigateur retrouve exactement son empreinte `838d5d8bca2ebcea5aa12d94fdd7987cafe096933efe8c5993d1f4c6d6a26bcc`. Aucun fichier de src n’a changé depuis le rendu Chromium qualifié. [La nouvelle compilation](../../../.github/workflows/sic-lot5-delivery.yml) exige le registre reconstruit à l’identique et vérifie la présence des 2 803 signatures dans le JavaScript compilé. Relever la compilation finale sur la tête de la PR.

### Reprise pour la campagne 10

Partir de la tête distante effectivement livrée. Vérifier les deux références et les admissions communes avant tout changement. Lire [les notes](lecture-21.md) et les sections nécessaires du [bilan](campagne-9-relecture.md). Utiliser les reçus et les quatre séries de campagne 9 avant tout nouveau rejeu. Pour reconstruire les registres, partir du registre de campagne 8 au commit `34f49d5bd391e9d053b7c048dc2fff901a763a55` et utiliser les versions des scripts au SHA de reconstruction.

1. Reprendre les Why de SS09 A86, A94, A102, A110 et A111. Préciser le choix utile après perte de la première prémisse. Distinguer proposition et essai exécuté à A528–541.
2. Reprendre les retours de LS20 après les dix transferts et les contacts répétés. Conserver la distinction entre prévision, réserve mesurée et position effectivement vue.
3. Approfondir les autres poussées de SS06 et SS08. Refuser toute perte des deux passages ou des diagnostics d’appui masqué. Conserver la différence entre poussée décalée et échange établi.
4. Étudier les récepteurs d’états différents dans RSWP et les possibilités de lecture isolée plus courte de DICO. Pour CASC A68, GMAP, GRAV et TR87, préserver les incertitudes tant que les observations ne tranchent pas.

Maintenir les justificatifs pour chaque champ, les témoins communs, le typage, les tests, le rejeu GitHub depuis L1 et la continuité. Vérifier les retours physiques, Chromium et la reconstruction indépendante. Mettre à jour ce dossier à chaque série confirmée. Terminer chaque campagne par le tableau complet et un prompt autonome pour la suivante, qui reconduit lui-même cette obligation.

## Campagne 8 · Clôture du 11 décembre 2026 à Recife

**6 383 blancs (54,71 %) et 5 284 orange (45,29 %) sur 11 667 champs.** Aucun absent. Les 194 nouvelles admissions font gagner 1,66 point de couverture. La moyenne des 21 notes partielles passe de 4,08 à 4,09/5. La couleur ne décide pas de la note.

La relecture de 362 décisions sur 25 niveaux ajoute 150 décisions au cumul. Les 1 441 décisions évaluées sur 100 niveaux ont toutes un saut vérifié dans Chromium. Le lot comporte 21 jeux, 134 niveaux et 3 889 gestes. Les contrôles techniques incluent les onze jeux témoins.

[Bilan et notes](campagne-8-relecture.md) · [Journal](campagne-8-journal.md) · [Champs](reader-field-review.json) · [Signatures](campagne-8-signatures.json) · [Reçus](campagne-8-recus.json) · [Évaluation](campagne-8-evaluation.json) · [Validation](final-validation.json)

**Production** [`84e5335d62363673d99ff2bf841f147b1d3ad16e`](https://github.com/yannick-fontan-1981/sra-playground/commit/84e5335d62363673d99ff2bf841f147b1d3ad16e). Les quinze groupes de [48799627269](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48799627269) à la tentative 1 totalisent 32 jeux, 213 niveaux et 7 517 actions depuis L1. Un worker par jeu. Le typage, 899 tests principaux et la continuité sur 175 entrées de 26 fichiers ont réussi. Les 213 tests ciblés et les consommateurs communs passent dans [48799627218](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48799627218). Validation intégrale [48803835796](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48803835796), artefact `16534505353`. La comparaison conserve commandes, empreintes des images, animations, effets physiques, préfixes, budgets et résultats. Les temps d’exécution peuvent varier.

**Rendu** [`b33f2c669287e643155cdbfa082fb233d9c54fec`](https://github.com/yannick-fontan-1981/sra-playground/commit/b33f2c669287e643155cdbfa082fb233d9c54fec), [48803174819](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48803174819). Les dix groupes et le contrôle ont réussi. Par rapport à [48789687992](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48789687992), les 22 551 champs comparés donnent 283 changements visibles autorisés, aucun hors liste. Chromium vérifie 5 747 images et 1 919 liens avec témoins. Les sauts sont comptés à part des décisions éditoriales.

**Reconstruction indépendante et relectures** [`514f74f9ce9325d107b3045f463d1f20eab839ce`](https://github.com/yannick-fontan-1981/sra-playground/commit/514f74f9ce9325d107b3045f463d1f20eab839ce), [48803835794](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48803835794), artefact `16534781829`. Les 2 698 signatures sont retrouvées, dont les 2 504 positions historiques. Les 33 champs témoins de SS01 et SS05 conservent leur affichage. Les 31 blancs de cet échantillon sont reconstruits. À SS01 A37, Why reste orange et les deux autres champs restent blancs. Les 219 Check de SS07 sont identiques.

**Durées**. Du premier lancement natif à la fin de la dernière vérification, 30,37 minutes. Rejeux natifs sur 11,97 minutes murales, 49,03 minutes de travail cumulé et 10 groupes simultanés au pic. Temps imputé aux niveaux de 2 531 789 ms. Les marges constatées sont de 16 459 ms à LS20 L6, 11 213 ms à WA30 L9 et 8 917 ms à CASC L6. Aucun plafond modifié.

Main à [`1e48ce6c03513fe87ef14be3f751fe5031a7fd01`](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) est déjà ancêtre de la branche `codex/sic-clarity-lot-5`. Zéro commit de retard. Les branches des autres lots restent séparées tant que leurs travaux ne sont pas intégrés à main. Aucun envoi vers main et aucune publication du site.

**Campagne 9**

1. SS09 A85–112. Exposer la troisième case dès le premier déplacement, puis distinguer le contrôle du geste et la suite devenue incertaine. Étudier le suivi de la pièce orange à A94 et A110, le choix de Left à A111, A528 et les tests différés A529–541. Préserver le retour du motif, le recul et Space.
2. SS06 A189 et A309–316, SS08 A102, A106–111, A128–129. Décrire les retours de poussée sans perdre la preuve du passage. Distinguer position, permutation, réflexion et appui masqué.
3. LS20 L4–5. Expliquer les essais de station, les dix transferts et le coût contredit à A102 et A145. Garder L2–3 et L6, les conditions de carte et les réserves avant et après le contact.
4. GMAP et CASC. Porter les preuves de régions et de masques dans une composition générique si les liens entre images sont établis. DICO et RSWP. Raccourcir sans retirer le déclencheur supposé, les coordonnées, les motifs, les stocks ou la preuve de fin de tour.

Relire les gestes dans l’ordre, séparer Why, Check et Observed, vérifier les refus et les renouvellements à texte identique. Réutiliser les contrôles et registres de campagne 8. Aucun droit d’admission ne découle des listes ou des notes. Rejouer chaque source de production significative depuis L1 dans Actions avec les témoins et budgets d’origine. Vérifier le typage, les tests, la continuité, le rendu, la navigation et les signatures. Synchroniser la branche avec main sans envoyer le lot dans main ni publier le site. Après le rapport des 21 jeux, fournir un prompt autonome pour la campagne suivante. Reconduire systématiquement cette obligation à chaque génération.

## Campagne 7 · Clôture du 11 décembre 2026 à Recife

**6 189 blancs sur 11 667 (53,05 %), 5 478 orange (46,95 %), aucun absent.** Le gain de 202 champs représente 1,73 point. Les 31 améliorations de textes blancs et 123 renouvellements à texte identique sont comptés séparément.

**Moyenne éditoriale partielle de 4,08/5**, après 4,05/5. Chaque jeu compte une fois. La relecture de 555 décisions sur 37 niveaux en ajoute 214 au cumul de campagne 6. Le cumul atteint 1 291 décisions sur 100 niveaux. Les 1 291 sauts ont été contrôlés dans le rendu actuel, y compris les huit qui restaient à vérifier.

[Bilan](campagne-7-relecture.md) · [Lecture par jeu](lecture-21.md) · [Évaluation](campagne-7-evaluation.json) · [Champs](reader-field-review.json) · [Signatures](campagne-7-signatures.json) · [Validation](final-validation.json)

Les 202 gains comprennent 152 Why, 29 Check et 21 Observed. La reconstruction retrouve 2 504 signatures et les 233 changements visibles attendus. Aucune perte ni dérive de champ. SS01 A37, les autres champs communs de SS01 et SS05 et les 219 Check de SS07 sont préservés.

**Production** [`c62cab237ad78fff8038e897246c32470c734dab`](https://github.com/yannick-fontan-1981/sra-playground/commit/c62cab237ad78fff8038e897246c32470c734dab), run [48787411327](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48787411327), tentative 1 des quinze groupes. Les 32 jeux, 213 niveaux et 7 517 gestes sont conservés. Typage, 887 tests principaux, 211 ciblés sous [48787411421](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48787411421), continuité sur 175 entrées et 26 fichiers. Les quinze archives et les dix références sont identifiées dans [les reçus](campagne-7-recus.json). Contrôle intégral [48788228753](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788228753), artefact `16525106765`.

**Rendu** [`caa746901458923114a0679162905934a94d2b2c`](https://github.com/yannick-fontan-1981/sra-playground/commit/caa746901458923114a0679162905934a94d2b2c), run [48789687992](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48789687992), comparaison avec 48713947469. Chromium contrôle 4 796 images et 1 602 liens avec témoins. Reconstruction et quatre relectures sur [`f347fe4876b88e6755d844a3a287be219aca6d3f`](https://github.com/yannick-fontan-1981/sra-playground/commit/f347fe4876b88e6755d844a3a287be219aca6d3f), run [48789815686](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48789815686), artefact `16525374808`.

**Premier écart**. La première lecture de SS06 A188, A315 et SS08 A160 manque uniquement l'appui masqué, avant l'enregistrement des gestes antérieurs. La nouvelle lecture sur la même image retrouve l'appui. La position des deux pièces reste confirmée. Ne pas transformer cet écart de reconnaissance en disparition physique.

La branche `codex/sic-clarity-lot-5` comprend [main à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01). Zéro commit de retard. Le dernier main récupéré est déjà ancêtre. Il n'y a donc pas de commit de fusion à créer. Aucun envoi vers main, aucune publication du site.

**Reprise de campagne 8**. Réutiliser ces reçus et les quatre séries A–D. Les listes de lecture et les scores n'autorisent aucune admission.

1. SS09 A85–110. Distinguer ce qui relance la tentative du gain géométrique. Réduire le rappel répété à A315–321 et expliquer pourquoi le calcul abandonne la proposition précédente à A532–540. Revoir A481–485, A488, A520–528 et A554–555. Préserver A487 et A509.
2. SS06 A255–260, A268–273, A309 et A335–336. SS08 A94–96, A110, A128 et A148. Distinguer transfert, simple mouvement et échange de deux positions. Conserver la première lecture des appuis et la relecture sur la même image.
3. LS20. Poursuivre les autres niveaux et les étapes de contact, en séparant acquisition, réemploi de la carte, réserve, seuil de recharge, entrée et sortie. Maintenir les témoins de rotation et de transfert.
4. GMAP A17–20 et CASC A67–68. Relier les régions entre images et isoler le masque de la pièce. DICO, réduire les répétitions tout en explicitant la règle du déclencheur. RSWP, relier disponibilité du récepteur et motif mesuré avant de remplacer les retours hérités. Garder les incertitudes de GRAV, TR87 et TRIA.

Procéder par séries de deux ou trois jeux. Conserver les conditions et les preuves dans chaque lecture isolée. Toute modification significative de production impose source figée, rejeux depuis L1, témoins, typage, tests, continuité, Chromium, reconstruction indépendante et contrôle des admissions communes. Réserver 30 % du contexte à la clôture. Synchroniser avec main, sans fusion vers main ni publication. Fournir le tableau des 21 notes avant/après, le bilan et un prompt autonome pour la campagne suivante. Transmettre cette obligation à chaque génération.

## Campagne 6 · Clôture du 11 décembre 2026 à Recife

**5 987 champs blancs sur 11 667 (51,32 %), 5 680 orange, aucun absent.** Gain net de 110 phrases, avec 109 Why et un Check. S’ajoutent 80 améliorations de phrases blanches et 177 renouvellements identiques. Les 190 changements visibles sont tous vérifiés et les 2 302 signatures sont reconstruites.

**Moyenne partielle de 4,05/5**, après 4,03/5. Les 293 décisions relues couvrent 29 niveaux. Le cumul sans doublon atteint 1 077 décisions et 97 niveaux, dont 1 069 avec navigation contrôlée dans ce rendu. Les huit autres décisions historiques restent distinguées. Les notes sont éditoriales et indépendantes des pourcentages de blanc.

[Bilan et 21 notes](campagne-6-relecture.md) · [Lecture par jeu](lecture-21.md) · [Décisions par champ](reader-field-review.json) · [Signatures](campagne-6-signatures.json) · [Évaluation](campagne-6-evaluation.json) · [Validation](final-validation.json)

**Production** `2c26eef61de36a482495b4e143317d7f056ac7aa`. Les 32 jeux depuis L1 conservent leurs 213 niveaux et 7 517 gestes. Aucun budget changé. Les quinze groupes du run `48710417075` utilisent tous la tentative 1. Deux exports éditoriaux y échouent sur une option sans signature. Tous les rejeux, tests et contrôles Chromium réussissent. Après correction, la validation intégrale des reçus et des quatre séries réussit sous [48713947450](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713947450), artefact `16487840216`.

**Tests**. 876 tests principaux, 210 ciblés sous [48710417083](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48710417083), typage et continuité sur 175 entrées de 26 fichiers. LS20 L6 conserve 14 434 ms de marge et WA30 L9 11 807 ms.

**Rendu** `d6342903714c50439ac2b8b1a3023a28200d9f9b`, [48713947469](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713947469). Sur le lot, 3 539 images et 1 183 liens vérifiés. Avec témoins, 4 256 images et 1 422 liens. Les 22 551 champs sont comparés aux clichés de campagne 5 sous `48704951002`.

**Reconstruction et relectures finales** `cc9f92067419788319676db00cff9a8ef0c85a05`, [48716375969](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48716375969), artefact `16488672892`. Les 2 302 signatures sont retrouvées, les 33 champs de SS01 et SS05 sont stables et les 219 Check historiques de SS07 sont préservés. Parmi les 196 Check supplémentaires, 26 signatures changent à texte et preuve identiques. La comparaison conserve le libellé « Prewritten explanation » des anciens textes.

**Synchronisation**. Main récupéré à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, déjà ancêtre, zéro commit de retard. Aucune fusion vers main ni publication. La clôture documentaire suit les SHA qualifiés ci-dessus.

**Reprise de campagne 7**. Identifier le premier garde non confirmé à SS06 A188 et A315 et SS08 A160. Étendre les Why aux traversées conditionnelles et aux trajets encore orange. Reprendre les cycles SS09 A85–110 et A529–540, la révision A315–321 et les cibles partenaires A487 et A509. Dans LS20, préserver les rotations A365–366, la reprise A368, la recharge A380, le transfert A389 et le motif encore à tourner à A175–179. Puis GMAP, CASC, DICO et RSWP.

Réutiliser les quatre séries A–D et les artefacts avant tout rejeu. Les listes sont réservées aux diagnostics. Toute modification de production reste générique et exige une source figée, les parcours affectés depuis L1, les témoins, le typage, la continuité, les preuves chronologiques, Chromium et la reconstruction. Réserver environ 30 % du contexte à la clôture, synchroniser main sans fusionner le lot vers main, puis donner les 21 notes partielles et un prompt autonome pour la campagne suivante.

## Campagne 5 · Lecture du 11 décembre 2026 à Recife

**5 877 champs blancs sur 11 667 (50,37 %), 5 790 orange, aucun absent.** Gain net de 116 phrases composées (109 Why, 0 Check, 7 Observed). 17 phrases déjà blanches changent et 198 signatures sont renouvelées à texte identique. Les 133 changements visibles ont tous été comparés au rendu précédent.

**Moyenne partielle de 4,03/5** contre 3,99. Les notes sont des appréciations éditoriales, de même poids par jeu. Les séquences relues couvrent 230 décisions et 37 niveaux au cours de cette campagne. Le cumul sans doublon porte sur 962 décisions et 90 niveaux, dont 954 décisions avec navigation contrôlée dans ce rendu. Ces chiffres ne décrivent pas une étude auprès d’utilisateurs.

[Relecture et validations](campagne-5-relecture.md) · [Notes et limites](lecture-21.md) · [Décisions par champ](reader-field-review.json) · [Signatures](campagne-5-signatures.json) · [Mesures de position](campagne-5-positions.json)

**Rejeu** `817d3b1ba8c21b86c501dad71ad486b0b0e6d5db` sur [48700193413](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700193413) et tests ciblés [48700193421](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700193421). Les 32 jeux, dont 11 témoins, conservent leurs 213 niveaux et 7 517 gestes depuis L1. LS20 L6 a atteint la limite de 50 s à la première tentative. Les 285 premiers gestes, les commandes et toutes les images du préfixe sont identiques. La seconde tentative du groupe LS20, LS19 et TR87 sur le même SHA a réussi en gardant les budgets initiaux. LS20 L6 a pris 48,023 s. Marge de WA30 L9 de 7 565 ms.

**Rendu** `efcb1f70a8038538a37431366cdfdd780eac309f`, [48704951002](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704951002). Sur le lot, 2 852 images et 954 liens vérifiés. Avec témoins, 3 569 images et 1 193 liens. Les 22 551 champs ont été comparés aux clichés Chromium du run 48692911994.

**Reconstruction** `c035ee1a223a6f4e601422a3fffe642e45f844f1`, [48705000761](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705000761), artefact `16483384295`. Les 2 192 signatures ont été retrouvées. Les 33 champs de SS01 et SS05 restent stables, dont SS01 A37. Les 23 Check historiques de SS07 sont intacts. Parmi les 196 autres, 26 signatures ont changé sans modifier ni la phrase ni la preuve du contrôle.

**Synchronisation** de `codex/sic-clarity-lot-5` avec `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Main est déjà ancêtre. Aucun retard, aucune fusion vers main ni publication du site. Le bilan documentaire suit les SHA ci-dessus.

**Suite recommandée.** Commencer par la première prémisse non confirmée de SS06 A188 et A315 et SS08 A160. Raccourcir les Why successifs sans perdre l’alignement et le transfert. Étendre LS20 aux situations comparables hors L7. Puis GMAP A17–20 et CASC A67–68.

## Campagne 4 · Relecture du 10 décembre 2026 à Recife

**5 761 blancs sur 11 667 (49,38 %), 5 906 orange, aucun absent.** 241 remplacements nets depuis les 5 520 blancs de la campagne 3. Le gain comprend 101 Why, 16 Check et 124 Observed. Le lot compte aussi 359 renouvellements dont 53 phrases blanches améliorées. Les 196 contrôles supplémentaires de SS07 retrouvent exactement le texte, la couleur et les preuves antérieurs.

**Moyenne des 21 notes partielles de 3,99/5** contre 3,94/5. La lecture cumulée couvre 938 décisions et 90 niveaux. Les 337 décisions des séries A–D et les 26 de la contre-lecture portent sur 49 niveaux. La relecture inclut les répétitions vérifiées individuellement. Parmi les 938 décisions, dix ont été vérifiées par les clichés du panneau et les reçus, sans nouveau clic de navigation. Cette évaluation éditoriale ne mesure pas l’opinion d’un groupe d’utilisateurs.

**Rejeu** `81d8b01654aafc194574146bbf18473f8182112b`, run [48690710419](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48690710419). Depuis le premier niveau, les 32 jeux dont 11 témoins conservent les 213 niveaux, les 7 517 gestes, les commandes, les images, les effets et les empreintes des préfixes. Les 15 groupes cumulent 2 778,316 secondes de jeu. Du premier groupe au dernier contrôle, 886 secondes avec un pic de 11 groupes. Marge minimale de 928 ms pour WA30 L9. Typage, 837 tests et continuité sur les 26 archives de 175 entrées. Les 170 tests ciblés et les consommateurs communs passent sur le même code avec `9735386c40fa207d279369be1b023de8ab55d7b8`, run [48690769757](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48690769757).

**Rendu du panneau** `322de52f11b53097d33365ee6b6833c3065a28a1`, run [48692911994](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692911994). Sur le lot, 2 774 images comparées et 928 liens suivis. Avec les témoins, 3 491 images et 1167 liens. La comparaison des 22 551 champs aux clichés de la campagne 3 retrouve 294 changements visibles autorisés et aucun autre écart.

**Reconstruction indépendante** `b4ccd13cae2b8dc68a0558b7119193441b2e686e`, run [48693043021](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48693043021). Les 2 076 signatures incluent les 1 639 décisions historiques, 241 nouvelles et 196 Check déjà blancs de SS07 ajoutés au registre du lot. Les 23 Check protégés et les 33 champs de SS01 et SS05 gardent leur rendu. À SS01 A37 le Why reste orange et le Check et l’Observed blancs.

**Synchronisation** de `codex/sic-clarity-lot-5` avec `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Main est déjà ancêtre par la fusion `7baa159`. Zéro commit de retard. Aucune intégration du lot dans main ni publication du site. Le bilan documentaire suit ces SHA.

**Suite**. SS09 A716–717, SS08 A381 et A390–392 et SS06 A188 et A315. Identifier la première divergence quand la position des deux pièces reste correcte. Puis traiter l’alignement intermédiaire, les limites de transfert et le réemploi de la carte dans LS20.

[Notes et limites des 21 jeux](lecture-21.md) · [Séries et décisions](campagne-4-relecture.md) · [Registre par champ](reader-field-review.json) · [Signatures](campagne-4-signatures.json) · [Mesures](campagne-4-positions.json) · [Contrôles](campagne-4-controles.json)

## Campagne 3 · 10 décembre 2026 à Recife

**5 520 blancs sur 11 667, soit 47,31 %.** Gain net de 924 champs, dont 57 Why, 427 Check et 440 Observed. Il reste 6 147 champs orange et aucun absent. Les 280 renouvellements portent sur 141 textes améliorés et 139 textes identiques. Ils sont exclus du gain. La comparaison avec le rendu Chromium de campagne 2 confirme 1 065 changements visibles.

**Moyenne partielle de 3,94/5** contre 3,88. Les 21 jeux restent partiels. 914 décisions sur 3 889 couvrent 86 niveaux sur 134. Le périmètre cumule les 354 décisions antérieures et 560 supplémentaires. Il inclut les répétitions d’un schéma relu puis contrôlées individuellement contre les reçus. Ce décompte mesure la couverture de la revue et ne constitue ni un échantillon aléatoire ni une étude auprès d’utilisateurs. La révision de TR87 sur des textes inchangés vient de la rupture entre préparation et test aux actions 161 et 163.

**Rejeu final** sur `91c260a387b31300f6b25927bf0e4d8e0075cc1e`, run [48676247688](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676247688). Le premier gel `024fed82` avait révélé une liste d’alternatives manquante dans un test de comparaison. Le repli est corrigé. Les deux anciens tests de sélection de relais comparent désormais les deux extrémités à la prévision historique. Les 32 jeux, dont 11 témoins, sont partis du niveau 1 avec un seul worker par jeu. Les 213 niveaux et 7 517 gestes gardent les commandes, grilles publiques, animations, effets, empreintes de préfixes et budgets. Marge minimale de 6272 ms. Les 15 groupes ont cumulé 2514,273 s de jeu. Du premier groupe au dernier contrôle de groupe, 827 s se sont écoulées avec un pic de 11 groupes simultanés.

**Contrôles**. Typage, 822 tests et 175 entrées de continuité archivées sur 26 fichiers. Consommateurs communs et 151 tests ciblés dans [48676247632](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676247632). Rendu Chromium `fcd7d10a9d2a325201d4ca5a39a12fd25a9cc76f`, run [48678649782](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678649782). Sur le lot, 2 732 images comparées et 914 liens suivis. Avec témoins, 2 861 images et 957 liens. Zéro différence de texte ou de couleur hors des décisions validées.

**Registre** reconstruit sur `7222a35cdcbefe7d573a9b53154e9d16d749c710`, run [48678715749](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678715749). Les 1 639 signatures comprennent les 501 champs antérieurs conservés ou renouvelés et les nouvelles admissions. SS01 A37 reste orange pour Why, blanc pour Check et Observed. Les 33 champs protégés de SS01 et SS05 et les 23 Check de SS07 sont préservés.

**Synchronisation**. Branche `codex/sic-clarity-lot-5`. Le dernier main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` est déjà intégré par la fusion `7baa159`. Zéro commit de retard. Aucune fusion vers main et aucune publication. Le commit documentaire qui contient ce bilan suit les SHA vérifiés ci-dessus.

[Notes](lecture-21.md) · [Comparaison par champ](reader-field-review.json) · [Choix de lecture](campagne-3-relecture.md) · [Signatures](campagne-3-signatures.json) · [Mesures](campagne-3-positions.json) · [Contrôles](campagne-3-controles.json)

**Suite**. TRIA A13–15 et GMAP A16–20, puis le premier passage où un corps réel contredit la prévision dans SS06, SS08 et SS09. Relire aussi TR87 A159–164.

## Archives

## Campagne 2 · Vérification du 10 décembre 2026

**4 596 blancs, 7 071 orange et aucun absent.** Sur 11 667 champs, 175 phrases préécrites sont remplacées. Le détail comprend 44 Why, 78 Check et 53 Observed. Les 12 renouvellements de signatures déjà blanches sont exclus du gain. Le blanc passe de 37,89 % à 39,39 %, soit un gain de 1,50 point.

La moyenne des 21 notes passe de 3,84 à **3,88/5**. L’évaluation reste partielle pour chaque jeu. Elle couvre 354 décisions sur 3 889 et 66 niveaux sur 134, contre 226 décisions et 61 niveaux. Les 128 décisions supplémentaires suivent des difficultés identifiées. Elles ne forment pas un échantillon aléatoire.

**Branche** `codex/sic-clarity-lot-5`. La référence `main` est `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Git et GitHub confirment zéro commit de retard. La fusion antérieure contient déjà cette révision. Aucune intégration vers main ni publication du site. Les identifiants ci-dessous désignent les arbres vérifiés avant ce compte rendu.

**Rejeu** — Sur `8767f6ab`, le [run 48653806737](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653806737) réussit. La lecture de SS09 A465 révèle que le pas complet du relais écarte la nouvelle formulation. Sur `acbce26b7dcfad396433fdc2c0a75d3d3e466837`, le [run 48655639809](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48655639809) contrôle à nouveau les 21 jeux et 11 témoins à partir du niveau 1. Les 213 niveaux et 7 517 actions sont identiques aux références pour les commandes, les grilles et animations publiques, les effets et les préfixes. Les plafonds sont conservés. Les 15 groupes utilisent un seul worker par jeu. Le rejeu cumule 2560 s. Du démarrage du premier groupe à la fin du dernier contrôle de groupe, 688 s se sont écoulées, avec un pic de 14 groupes en cours.

**Vérifications** — [run 48655640129](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48655640129) pour les consommateurs partagés et 149 tests ciblés. Le [run 48658245285](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658245285) sur `b4c06e03457ad2f24ccd7484181753aba12ed765` utilise les reçus du gel. Les fichiers de production sont identiques au gel, à l’exception du registre de signatures. Le typage, les 801 tests et le contrôle de continuité sur les 26 archives protégées sont vérifiés. La continuité réutilise les 175 entrées conservées, sans prétendre à un nouveau rejeu de tout le catalogue. Chromium a contrôlé texte et couleur des 11 667 champs du lot, comparé 1055 images pixel par pixel et suivi 354 liens de l’échantillon. Le panneau de production charge les chronologies natives. Il ne s’agit pas d’une session manuelle du site hébergé.

**Registre** — Le [run 48658344610](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658344610) sur `fb8df2269b0e86e157e622f110891691822b08e8` reconstruit les 501 signatures sans écart et compare les 32 parcours à l’affichage antérieur. Sur les 187 signatures ajustées, 177 changements sont visibles, dont deux réécritures de champs déjà blancs. Les dix autres gardent le même texte. Les 33 champs de SS01 et SS05 restent aux couleurs attendues, dont le Why orange et les deux autres champs blancs de SS01 A37. Les 23 Check de SS07 sont conservés. Les reçus de référence restent accessibles dans les runs 48645959230, 48648455906 et 48648829205.

[Notes et périmètre](lecture-21.md) · [Champs comparés](reader-field-review.json) · [Admissions](reader-admissions.json) · [Signatures modifiées](campagne-2-signatures.json) · [Contrôles](campagne-2-controles.json)

**Prochaine action** — TRIA L1 A13–15. Comparer le retour de Right seul au test préparé par Left. Conserver le nombre d’ouvertures modifiées et les deux groupes de huit pixels avant d’admettre un Observed. Reprendre ensuite GMAP A16–20 et SS08 A337–338.

## Archives de la campagne précédente

## Bilan final du lot 5 · main intégré, site inchangé

**4 421 blancs, 7 246 orange, aucun absent** sur 11 667 champs. La campagne remplace 258 phrases préécrites, soit 63 Why, 66 Check et 129 Observed. Le blanc passe de 35,68 % à 37,89 %. Le registre confirme aussi 45 reconductions dans le lot et 23 Check de SS07. Les notes portent sur 226 décisions de 61 niveaux. Sur ces 678 champs, 580 sont blancs. La revue de l’ensemble des 3 889 gestes reste à poursuivre.

**Synchronisation** — La branche `codex/sic-clarity-lot-5` contient `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` (PR 320) sans retard. La fusion `7baa1590` puis la restauration `79486372` conservent les travaux des deux parents. Le registre qualifié et le panneau sont vérifiés sur `d368b727`. Le générateur commun a été contrôlé sur `da9e5805`. Les commits suivants ne portent que sur les documents. Aucune fusion du lot vers main. Aucune publication du site. La version v382 citée au départ ne représente pas cette branche.

**Vérifications** — Les [parcours natifs](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) reprennent depuis L1 sur `79486372`, un worker par groupe. Les 21 jeux couvrent 134 niveaux et 3 889 actions. Les 11 témoins ajoutent 79 niveaux et 3 628 gestes. Les reçus concordent avec F pour les actions, les effets et les préfixes, dans les budgets. La comparaison publique supplémentaire avec les archives de départ porte sur les 21 jeux et les sept témoins communs à ces archives. Le [contrôle final du panneau](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648455906) réutilise ces mêmes reçus après la mise à jour de deux signatures, avec 758 tests, le typage et la continuité des 175 entrées archivées. Les [147 tests ciblés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959206) et le rejeu de GLOB, CATR, REGN et DC22 passent également.

**Échec initial du contrôle de couleur** — Le premier rendu de SS01 A37 avait deux signatures invalidées. Le fait `gesture` figure désormais dans le choix de contrôle de la position indiquée. Retirer ce seul fait pour la comparaison restitue exactement les trois empreintes précédentes. L’activation utilise le choix complet. Le Why reste orange. Les Check et Observed retrouvent le blanc. Les 33 champs des onze témoins de SS01 et SS05 respectent la PR 320. Les deux signatures renouvelées sont hors lot et hors gain net.

**Comparaison avant et après** — La [régénération du registre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648829205) contrôle les 326 décisions et les 31 champs blancs de la PR 320. Les 29 parcours comparables conservent leurs couleurs. Les phrases affichées n’ont pas changé pendant la synchronisation. Chromium a vérifié les textes et les styles des 11 667 champs du lot, les 672 images de l’échantillon pixel par pixel et 226 liens effectivement suivis. Le contrôle ouvre le panneau de production en chargeant les reçus conservés. Il ne constitue pas une publication du site ni une campagne neuve des 109 jeux.

**Prochaine action** — SS08 L6 A336. Comparer l’image 3 et le retour complet à la prévision des deux supports. Identifier le premier choix qui la révise. Puis LS20 A295 et A347, RSWP A62, A64, A66 et A109. [Comparaison des textes](reader-field-review.json) · [Décisions signées](reader-admissions.json) · [Contrôle de fusion](synchronisation-finale.json).

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Rapprochement avec la PR 320 · correction de l’arbre fusionné

La [PR 320](https://github.com/yannick-fontan-1981/sra-playground/pull/320) apporte les mesures de position et de contact de SS01 et SS05. Les deux parents du merge `7baa1590` sont `9de51c1d` puis `1e48ce6c`. Le premier assemblage a repris le différentiel depuis `f5880a64` au lieu du différentiel complet depuis `8ba33093`. Le typage a détecté l’absence de `recheck-response.ts`. Écarter les runs 48645027465, 48645027883 et 48645577655.

L’inventaire complet compte 119 chemins du lot et 117 de main. Sur les 54 chemins antérieurs à la campagne omis de la première liste, 53 ont été restaurés dans `79486372`. Le dernier, `test-prepared-effects.ts`, était identique sur les deux parents. Les deux comparaisons distantes ne montrent aucun chemin perdu. Dans `choice-prepared-rationale.ts`, la marque ponctuelle et le trait mesuré conservent leurs propres conditions. Dans `resolution-reasoning.ts`, les observations de contact et de portage coexistent avec les lectures directes du lot 5. La grammaire commune conserve les deux contributions. Les 29 changements de signature de main et les 326 du lot ne se chevauchent pas.

Le générateur du catalogue demande maintenant la signature relue en plus des contrôles de texte, de décision et de preuve. Le [rejeu complet sur la source restaurée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) et la [régénération des champs](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646033981) remplacent les premiers essais de fusion. Les mesures de départ restent disponibles ci-dessous.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Avant la PR 320 · 4421 blancs, 7246 orange

Les 21 parcours du lot donnent **258 remplacements nets**, soit 37,89 % de blanc contre 35,68 % au départ. Les 303 validations de champs comprennent huit Why de TR87 et 37 champs de jauge déjà blancs au départ. Les 23 Check maintenus sur SS07 sont comptés à part. Aucun des 11 667 champs ne manque. Les notes courantes concernent 226 gestes répartis sur 61 niveaux. Les 134 niveaux et 3 889 gestes sont contrôlés automatiquement. La revue éditoriale se poursuit.

Le [contrôle sur 9de51c1d](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48643419924) vérifie les 326 signatures sans confondre les nouvelles admissions et les reconductions. Chromium a rendu le panneau de production, ses styles et chaque page à partir des reçus natifs. Les textes, statuts et couleurs concordent sur tout le parcours. Sur les actions relues, 672 images ont été vérifiées pixel par pixel et 226 liens suivis. Le nombre total de canevas et de liens ne correspond pas au nombre de destinations ouvertes.

Le [rejeu initial](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635255005) est la source retenue pour onze jeux du lot. Le [dernier rejeu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641814209) porte sur les dix autres jeux après correction des pigments et des jauges. Les deux sources passent par le même registre final. GLOB et les témoins REGN, CATR et DC22 ont aussi un [contrôle ciblé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641814235) avec 147 tests. Le typage, les 718 tests et la continuité sur 175 entrées archivées de main passent. La campagne de 109 jeux associée à la PR 319 reste une référence historique.

**Nouvel état de main** — La [PR 320](https://github.com/yannick-fontan-1981/sra-playground/pull/320) est arrivée pendant le dernier contrôle. Les quatre commits jusqu’à `1e48ce6c` ont été fusionnés dans le lot 5 par `7baa1590`. Le bilan chiffré de cette section concerne le panneau vérifié avant cette fusion. [Rejeu sur la fusion](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645027465) et [comparaison du catalogue commun](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645577655) en cours.

**Prochaine action** — SS08 niveau 6 A336. Comparer les sept images au contrôle de la pièce violette et des deux supports. Identifier la prédiction démentie puis le premier geste de révision avant de reprendre LS20 A295 et A347 et les réglages RSWP A62, A64, A66 et A109.

Le [détail des preuves](lecture-21.md#lire-les-enchaînements), les [textes avant et après](reader-field-review.json) et les [admissions](reader-admissions.json) priment sur les états antérieurs reproduits ci-dessous.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Première activation · 4 345 blancs

Le [contrôle Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639459037) sur `92c56118` vérifie les 190 décisions du lot 5 et les 23 Check conservés pour SS07. Les 716 tests, le typage et la continuité sur archives passent. Les 11 667 champs du lot concordent avec le panneau. Les 142 actions relues donnent 420 images comparées pixel par pixel et 142 liens suivis. Le gain net est de 182 blancs, de 4 163 à 4 345, après renouvellement de huit Why de TR87.

Sur LS20, A345 à A347 et A392–393 citent directement A8 et A295. Sur REWI, A31 cite A27 et A30. SS09 A450 montre la pièce orange à l’image 3. La trace du préfixe n’enregistre ce retour qu’à A465. La preuve de l’Observed affiché vient du reçu immédiat. VOIS A181 et A185 sont inscrits dans la trace à A182 et A196.

La lecture des couleurs du panneau confirme une erreur de désignation des pigments à TRCP A54 et une ambiguïté de cible à ONDE A8–9. Recontrôler ces deux parcours et les consommateurs du rendu partagé.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Deuxième série · décisions et contrôles natifs

Le [rejeu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635255005) de `2f0d331c` retrouve les commandes, les images publiques et les préfixes des 21 jeux. Il produit 2 665 Check, soit 219 de plus. Les 142 actions relues couvrent les 21 jeux. Le détail des 57 Why, 61 Check et 72 Observed retenus figure dans [les décisions par champ](reader-admissions.json). Huit Why de TR87 conservent leur texte après ajout de la prédiction.

Deux incidents expliquent le statut rouge de ce run. Le test de KATA présentait un seul repère comme preuve d’un changement. Le [test corrigé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636621596) rejette ce cas et vérifie le couple avant/après. Les 147 tests ciblés passent sur `ef8a8916`. WA30 a atteint son plafond mural à 600 gestes. [Même source et mêmes plafonds](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48638018950) depuis L1, 613 gestes et neuf niveaux validés, 1 109 champs blancs conservés. Conserver les deux reçus. Sur SS07, les 23 prédictions de relais gardent le texte, l’arbre de prédiction, les références et la date de capture. Le changement de critère requiert une nouvelle signature. Aucun autre champ de ce témoin n’est proposé.

Les douze groupes natifs retenus, témoins inclus, ont pris environ 2 498 secondes cumulées et 902 secondes du premier démarrage de groupe au dernier contrôle avec un pic de sept rejeux simultanés. La durée de chaque rejeu est encadrée par la fin de la préparation Python et le début de l’étape suivante. Les estimations excluent l’essai WA30 interrompu, les tests indépendants et la file initiale.

[Validation du registre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639459037) sur `92c56118`. Comparer les couleurs et les preuves de chaque admission avant de les décompter. Aucun changement de stratégie ou de plafond.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Première série · comparaison et contrôles

Le [contrôle des pages](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633976353) ouvre dans Chromium chaque plage du panneau de production avec les reçus de `7674863d`. Il confirme les 4 163 blancs et 7 504 orange sans champ absent. Les 11 786 canevas et 35 911 liens sont dénombrés. Ce contrôle ne teste pas encore chaque destination. L’essai sans bloc jobs puis le sélecteur trop large sont consignés dans le registre.

Sur `dfc77e8b`, le typage et les 698 tests passent, ainsi que la continuité sur les 26 archives de main. Les [119 tests ciblés et le rejeu GLOB](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632506544) passent également. Les contrôles par groupe comparent les 28 parcours, commandes et observations publiques complètes aux archives de départ. Le rendu du premier essai sur cette révision échoue sur le sélecteur des pages.

- GLOB A70 sépare « Space restored the earlier layout » de « Space left this layout unchanged on an earlier visit ». A14 et A32 ont maintenant une image. A31 montre les deux mouvements à l’image 32. Sur A79, l’image 55 précède l’arrivée et doit être remplacée par l’image 56.
- LS20 A346 distingue le contact projeté à vingt pas de « The piece reached pixel (10, 36). The red motif stayed unchanged. The reserve changed from 15 moves to 14 moves. » La cible et la rotation antérieure restent à vérifier aux gestes d’acquisition.
- RSWP A110 ne dit plus « ready stations » après le geste. Les images 18 et 20 ont la même signature lumineuse sur les trois récepteurs. La première version du lecteur ne la restitue pas. SS06 A104 reste sur « 2 pixels changed » dans le composé. Le mouvement prévu pour A105 ne doit pas apparaître comme acquis en A104.
- Le changement de l’héritage des entrées immobiles et des faits de relais invalide des signatures, notamment les 342 champs blancs de SS07. La deuxième série limite les nouveaux faits aux choix concernés et partage le texte de repli avec le panneau. Recontrôler les huit motifs de TR87 après ajout des Check.

[Deuxième série](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635255005) sur `2f0d331c`. Vérifier les dix gestes des trois parcours SS, les stocks et les palettes, la distinction entre la position et le coin, les consommateurs communs et les retours effectivement publiés. Relire les signatures avant activation.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Nouvelle campagne · référence synchronisée et première série

Les 21 parcours sur `7674863d` retrouvent 3 889 commandes sur 134 niveaux dans les budgets F. Le registre donne 4 163 blancs et 7 504 orange. Le premier contrôle Chromium s’arrêtait à 40 gestes par niveau. Réutiliser ces ZIP pour vérifier les pages suivantes. GLOB a 157 blancs contre 190 dans la PR 319. Une preuve ou un texte modifié suffit à invalider une signature.

Première série sur `dfc77e8b`, [rejeu et typage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632506603). GLOB distingue les visites et les couleurs des rectangles de même taille. A13 laisse la sélection ouverte. Les mouvements avant clôture ont leur propre mesure. RSWP remplace le constat erroné « ready stations » par la chronologie des stocks et des récepteurs. REWI conserve les vues antérieures et les coordonnées du clic. LS20, SS06, SS08, SS09 et TEQU séparent la prévision de l’observation. Aucune activation ni hausse de note à ce stade. Vérifier les sorties anglaises et les contre-épreuves avant admission.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Série sur archives · LS20 et SS06

À partir de `176f2148af41386e2ffa74dafca3b26d0b5b7808`, contrôle ciblé de la [source F](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648) `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Onze lignes natives, neuf comparaisons et 27 champs. Deux lectures identiques des deux archives. Dernière source native du lot inchangée, `05dd2061`. Aucun rejeu, aucune nouvelle admission.

- [LS20](ls20-f-witnesses.md) · A8 et A295 sont présents dans le modèle des cinq choix relus, absents de leurs références directes. A346 prépare un contact futur. Le retour conserve le motif avec 14 mouvements restants.
- [SS06](ss06-f-witnesses.md) · A104 sélectionne la rouge. « 2 pixels changed. » pourrait devenir « The white mark moved from the orange piece to the red piece. Both pieces stayed in place. » Cette rédaction reste une proposition. Le transfert arrive à l’image 3 d’A105. Seul le Check d’A103 est candidat à relire. Les deux notes F restent à **2,2/5**.

**Prochaine action du lot** — reprendre GLOB A32, A59–61 et A69–70 sur le ZIP `16433289562` comme indiqué ci-dessous. Pour les dossiers communs, contrôler ensuite SS09 A448–450 puis SS08 A334–336 en distinguant sélection, geste, première image probante et première publication. Garder SS07 comme témoin extérieur et coordonner le producteur commun. La correction de RSWP A110 et REWI A31 reste à intégrer.

## Dernier palier de production · GLOB sur 05dd2061

**Branche** `codex/sic-clarity-lot-5` · **source native** `05dd20616edcbfe01aa7544df89a5c10cb199839` · [run 48604384614 réussi](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48604384614) · [vérification sans rejeu sur f7a7d385](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607527373).

Les [quatre reçus](shared-05dd2061.json) retrouvent les 962 gestes, effets publics, budgets et préfixes des 24 niveaux de F. GLOB a aussi 759 images concordantes, 202 références disponibles au moment du choix et 77 cadrages. Typage complet et 117 tests réussis. CATR et DC22 terminent ici après les interruptions locales. Un Why manque toujours sur CATR, aucun sur les trois priorités du lot. ZIP GLOB `16433289562`, témoins `16432474641`, contrôles d’archives `16435591091`.

**Lecture.** A13 passe de « The distinctive mark marks the piece » à « A green line at pixel (3, 62) distinguishes the lower piece from the matching piece at pixel (3, 45). » Le Check situe la position attendue en (3,50). Le résultat reste indécis. La [revue des deux séries](glob-05dd2061-review.md) porte GLOB à **3,9/5** avec 74 Why, 74 Check et 59 Observed actifs admissibles, plus 12 propositions propres distinctes. Les 16 décisions modifiées sont liées à la proposition avant exécution. Sur les 37 champs modifiés, 23 sont admissibles. Aucune activation nouvelle. Les cadrages A14 et A32 manquent. Main vérifié sur `8ba33093`, aucune fusion ou publication du lot.

**Prochaine action exacte.** Ouvrir GLOB L6 A32 puis A59–61 et A69–70 dans le [registre des champs](glob-05dd2061-field-review.json). Dans `public-input-exploration.ts`, distinguer le retour sur une configuration connue de la dernière commande sans effet. Vérifier la référence d’A32 avant de la citer et retirer cette référence en contre-épreuve. Le Why d’A70 doit distinguer le Space sans effet d’A32 de celui d’A69 qui vient de modifier le plateau. Préparer avec l’intégration commune la distinction de même taille et de même couleur en A19, A37, A39 et A61, puis la question locale ou distante en A72–73. Reprendre ensuite les [deux plus faibles notes](rswp-rewi-f-witnesses.md) au raccord commun. Vérifier RSWP A110 à l’image 18 et transmettre à REWI A31 le geste réel et la référence à A27. LS20 et SS06 ont depuis été relus sur F, voir la série en tête.

## Palier ba07891a · GLOB A74–79

Source `ba07891a201a5c5b8c0a4275b2506f11b30594fc`, [run 48601933829 réussi](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601933829), artefact `16430843260`. Typage complet et 39 tests dans Actions. 111 tests ciblés en local. [Six niveaux et 79 gestes](glob-ba07891a-comparison.json), 759 images et 202 références. Zéro Why manquant sur les trois priorités. L’ordre de départage et les comptes ont été [contrôlés avant exécution](glob-ba07891a-controls.json). A75 conserve Space avec une arête depuis l’état précédent. Les deux clics sont à zéro. A74 et A76 inversent les mêmes 312 pixels.

[Revue détaillée](glob-ba07891a-review.md). « 312 pixels changed. » devient notamment « Pixel (3, 45) changed from white to dark gray. Pixel (3, 45) became orange temporarily in frame 62 and frame 70. » Les autres régions et commandes suivent. 68 Why, 70 Check, 55 Observed admissibles et 12 propositions propres distinctes. **3,7/5** sur les composés. Aucune admission activée. REGN retrouve ses 132 gestes sur ce même SHA. Les essais locaux CATR et DC22 ont été interrompus au niveau 5. Les reprendre sur Actions. Aucun changement de main ou du site.

[RSWP et REWI](rswp-rewi-f-witnesses.md) — 18 actions F contrôlées. À A110 les trois récepteurs clignotent dès l’image 18. À A31 le clic est en (12,10), le coin de la fenêtre en (8,6). Ajouter la référence directe manquante à A27 au raccord commun. Notes sur échantillons inchangées.

**Prochaine action à ce palier** — GLOB A13, mesurer les décalages du marqueur hors de la boîte avant le clic. A19, A37–39, A60–61 et A70, conserver les cinq essais sans changement et les rectangles de même taille. A69, A72–73, attribuer chaque compte à son entrée. [Relecture et contrôles de C14](GLOB-C14.md).

## GLOB — source antérieure cadbd207

Branche `codex/sic-clarity-lot-5`. Source native **`cadbd207dbd18a2dd05d752fcbc917ee69c8112e`**, [run 48575696496 réussi](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48575696496), artefact `16420481147`. Typage et 39 tests réussis. Le rejeu depuis L1 avec un seul worker retrouve les 79 actions et six préfixes de F (4, 2, 4, 2, 19, 48). [759 images, 199 références et 77 cadrages vérifiés](glob-cadbd207-comparison.json). Aucun cadrage à A14 et A32. Aucun témoin futur, étranger ou introuvable.

**Ce qui change** — l’essai d’A2 voit la cible avant la fin. Le nouveau départ d’A3 est unique, ses deux premiers pas restent possibles. « 1 untested node satisfies all rules. » devient notamment « SIC uses all 12 measurements from action 2 to identify the unique origin at pixel (32, 13). » En A4, « SIC uses Space to test the predicted route to the marked destination at pixel (32, 23). » devient « SIC uses Space to test the predicted route. The piece should reach the marked destination at pixel (32, 23) after all 12 measured instructions. » Les deux bornes d’A2 sont encore citées. A8 relie les deux départs possibles à la mesure de chaque position. Voir [les trois niveaux](glob-cadbd207-review.md) et [les preuves recalculées](glob-cadbd207-starts.json).

**Revue** — sur A1–10, 10 Why et 10 Check admissibles. Les 10 Observed actifs restent à conserver en orange. Les dix propositions mesurées attendent le raccord commun. [Sur les 79 actions](glob-cadbd207-field-review.json), 63 Why, 68 Check, 53 Observed actifs et 12 retours propres proposés sont admissibles séparément. Note provisoire **3,4/5** pour les composés actifs. Aucune nouvelle admission au blanc. Aucun changement de main ni publication.

La [relecture des 14 lecteurs de retours](archive-return-audit-cadbd207.json) retrouve les 1 443 propositions, dont 471 différées, sans lecture anticipée. Les contrôles CASC, TRIA et GLOB ainsi que le run VALV/VOIS `48553580133` ont été réutilisés. Les [conditions communes de publication](common-integration-final.md#glob-et-casc--distinguer-la-mesure-la-première-publication-et-la-réutilisation) restent dans le dossier partagé. Les journaux sont dans les artefacts.

**Prochaine action exacte** — pour le lot 5, ouvrir GLOB L6 g43 et g44 / A74 et A75 avec [le témoin A72–76](GLOB-RECHECKS.md). Au point de choix de `sic_recheck_directional_controls`, tester la capture des deux compteurs et de l’ordre de rencontre avant exécution sur les deux décisions. Suivre le point de capture documenté dans C13. Vérifier le cas où une entrée déjà connue dans cet état sort de la comparaison. À l’intégration, commencer par le test CASC A2→A3 de C01 et C20, puis GLOB A2→A3 et A4. Les Why et Check ne doivent jamais être réécrits après réception.

## Historique des paliers

### GLOB — deux trajectoires contrôlées séparément

Source `6205e3fdc2777d63a7606c65b07d57c0fd33988e`, [run 48574455340 réussi](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574455340), artefact `16419477573`. Typage et 39 tests réussis. [Six niveaux et 79 actions conformes à F](glob-6205e3fd-comparison.json), 759 images et 199 références contrôlées. Les [dix décisions](glob-6205e3fd-starts.json) ont été recomposées et reliées aux retours. Chaque boucle revient à son propre premier nœud au bout de dix mouvements. A7 laisse deux origines théoriques, A8 ne fournit que quatre mesures. Aucun changement de couleur.

A3 passe de « 1 untested node satisfies all rules. » à « SIC uses all 12 measurements from action 2 to identify the unique origin at pixel (32, 13). » Les deux arrivées possibles et la convergence suivent. À A4, la nouvelle phrase perd la précision « 12 measured instructions » de l’héritage. À A8 elle laisse la méthode de mesure au seul Check. Conserver les deux Why en orange sur cette source.

**Suite prévue à ce palier historique** — vérifier la conservation des bornes d’A2 en A4 et le rapprochement surlignage/position en A8 sur le rejeu de la correction. Reprendre ensuite le registre et le dossier commun.

### GLOB — premier rejeu et contrôle de la preuve

Source `29f96be971dcd480aff0e9183222455b0c8afd5b`, [run 48573595489](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573595489), artefact `16417917469`. Typage et 38 tests réussis. Les neuf contrôles natifs retrouvent F depuis L1, six niveaux et 79 gestes (4, 2, 4, 2, 19, 48). **Le job s’est terminé en échec** au contrôle supplémentaire. Le vérificateur confondait une différence de sérialisation et une différence de décision. Après vérification de la liaison de la référence au numéro de la dernière action, les [79 couples et les 759 images](glob-29f96be9-comparison.json) concordent hors ligne. Le contrôle impose les mêmes bornes et les mêmes mesures. Il retrouve A2→A3 et A8→A9.

Avant, A3 disait « 1 untested node satisfies all rules. » Le rejeu donne « SIC uses all 12 measurements from action 2 to identify the unique origin at pixel (32, 13). » Il faut encore vérifier chaque boucle séparément et rappeler en A8 pourquoi une nouvelle mesure est utile.

**Suite prévue à ce palier historique** — vérifier le rejeu de la correction des boucles depuis L1 et la lecture des trente champs A1–10, puis rapprocher les 14 lecteurs sur les archives. Aucune admission au blanc.

### GLOB A1–10 — vérification avant correction

Base distante `c1c976eda146b3fc4b3c3f4b1f26e56594c28038`. Les dix couples du [rejeu 7f8293b2](glob-7f8293b2-review.md) ont été rouverts. Les deux nœuds centraux d’A1 sont à égalité. Le tri stable garde le premier, à gauche. A2 mesure douze positions. A3 n’a qu’un départ admissible, mais deux premiers pas possibles. A7 a deux départs compatibles selon les anciennes règles, donc il faut encore mesurer. A8 ne livre que quatre positions sur cinq.

**Exemple de correction visée, à vérifier après rejeu** — « 1 untested node satisfies all rules. » → « From (32, 13), either first move can lead to the target. » Il faut aussi montrer le retour aux deux nœuds possibles après dix pas et la convergence finale. Ne pas utiliser le trajet d’A4 pour justifier A3.

Les contrôles archivés CASC, TRIA, GLOB et les douze relais de [VALV et VOIS](placement-links-a59347e0.json) ont été reproduits. Le run `48553580133` conserve 253 gestes et 130 retours différés. Aucun rejeu ni changement de couleur à ce stade.

**Suite prévue à ce palier historique** — instrumenter la projection de `originFor` et le relevé de `learnPorts` pour expliquer le choix avant exécution. Corriger les trois départs, tester puis rejouer GLOB seul depuis L1.

### Série de vérification des preuves communes

Depuis `efb0a8cc8a22522ebf59327ff88bbba0e93785c7`, relecture des archives CASC `2d56bdb4`, GLOB `7f8293b2` et TRIA `72ce3f1f`. [Trois contrôles reproductibles](common-integration-final.md#trois-contrôles-hors-ligne-avant-le-raccord-commun) ont réussi. Aucune nouvelle admission ni renotation. TRIA L1 A14 passe de « 36 pixels changed » à une comparaison vérifiable des deux Right, chacun de trois colonnes. Le témoin est publié à A14 dans la trace acquise, entrées 96–97. La phrase attend le raccord commun. Dans GLOB L6 A74–76, le même total masque deux changements inverses. Dans CASC L1 A2–3 le résultat détaillé reste différé jusqu’à A3.

**Suite prévue à ce palier historique** — reprendre le producteur des départs de GLOB L1 A1–4, L2 A5–6 et L3 A7–10. Relier les mesures d’A2 au choix d’A3, vérifier la sélection du point d’essai puis rejouer depuis L1 et comparer les 79 actions.

### Palier antérieur VALV et VOIS

Branche `codex/sic-clarity-lot-5`, base `966661d1a2537918c5bb9be20f980efafdabd2ef` avec la PR #318. Dernière source native **`a59347e0cfd97cff345e0896a72583728bb5d618`**. [Rejeu 48553580133](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553580133) depuis le niveau 1. Les deux jeux ont terminé les 12 niveaux et les 253 actions attendus. Les commandes, les retours publics et les préfixes par niveau concordent avec F `4f9d2632`. Typage et 48 tests ciblés réussis. Aucun témoin futur, étranger ou introuvable.

**Prochaine action commune** — après rapprochement et gel d’un SHA commun, commencer par CASC L1 A2 puis A3. Refuser la lecture du résultat à A2. À A3, vérifier que `/acquiredState/trace/14/facts` conserve les deux références d’A2 et n’altère ni son Why ni son Check. Exécuter ensuite T01–T08 pour les 14 lecteurs, vérifier les preuves dans le viewer et reprendre les deux raisons communes de GLOB L6 g43–44 / A74–75. Les [cas et tests communs](common-integration-final.md) et la [lecture croisée des cinq lots](rapprochement-5-lots.md) identifient les dépendances.

### Résultat de la relecture

| Jeu et source | Portée | Note précédente | Note actuelle | Why et Check admissibles | Observed actif admissible | Retours mesurés proposés |
|---|---|---|---|---|---|---|
| [VALV](valv-a59347e0-field-review.json) | 6 niveaux, 57 gestes | 3,7/5 sur `8c8add9f` | **4,1/5** | 57 et 57 | 0 sur 57 | 57 immédiats |
| [VOIS](vois-a59347e0-field-review.json) | 6 niveaux, 196 gestes | 3,9/5 sur `db100123` | **4,1/5** | 196 et 196 | 0 sur 196 | 66 immédiats, 130 différés |

Les deux notes portent sur les champs actuellement composés. La mention du geste suivant et la chronologie des preuves améliorent la continuité. Le résultat générique reste souvent insuffisant. Les autres notes sont inchangées. Les 253 Observed hérités restent à conserver en orange. Les propositions mesurées demandent encore le raccord commun. Aucune nouvelle admission au blanc, modification de main, campagne des 109 jeux ou publication du site.

### Actions à ouvrir dans Playground

Lancer SIC depuis L1 à la source indiquée et ouvrir **Resolution Summary**. Les gestes g sont locaux au niveau. A désigne la séquence du reçu. Le [guide complet](PLAYGROUND-OPEN.md) donne les 237 repères des 21 jeux. Les extraits anglais ci-dessous sont reliés aux textes intégraux et à leurs preuves dans les deux revues.

### VALV

- **L1 g2–5 / A2–5**. L’héritage d’A2 demande de comparer « the direction and appearance » sans situer les champs. Le Check nomme (15,25), (51,24), (51,61) une fois chacun. À A4, l’ancien composé anticipait « the test of the aligned control ». Le nouveau Why dit « SIC needs a control to keep a field unchanged during the next trial. » Avant le geste, `gate` et `other` sont nuls. Après concordance des trois apparences initiales, « preserve the other field » devient « preserve the field at pixel (51, 24) ». Le contrôle (51,34) et ce champ sont ceux d’A5. [Voir les six gestes](images/valv-fields.png).
- **L3 g6–8 / A24–26**. À A25, le résultat composé actif dit « 15 pixels changed. » L’héritage chiffre déjà la source et le stockage. Le retour proposé précise que le vide descend de 18 à 9, que les récepteurs restent à 81 chacun et que « The compartment meets the limit of 9 empty pixels, so SIC can use Click at pixel (33, 52) to test the release of material. » Comparer les [images 6 et 7 d’A26](images/valv-concise-threshold.png) pour constater que les trois récepteurs passent à 63 pixels vides.
- **L5 g5–6 / A34–35**, **g12–13 / A41–42** et **L6 g14–15 / A56–57**. Une perte à la source peut laisser la destination inconnue. L’essai suivant est justifié par le seuil encore atteint et l’absence de libération confirmée. Pour A57, vérifier les images 7 et 8 et utiliser la vue complète pour la source et le relais.

### VOIS

- **L5 g26–27 / A115–116** et **L6 g44–45 / A169–170**. Le texte nomme la pièce qui doit occuper la case libérée. Le plan retenu avant le geste fournit le trajet de cette pièce. Sur les douze décisions concernées, la case de départ est la destination du trajet suivant.
- **L6 g54–60 / A179–185**. L’ancien résumé prolongeait l’incertitude après la mesure. Le retour d’A180 montre la pièce de (5,10) passer du brun au violet avec trois voisins. À A181, « Action 180 showed purple for this arrangement. » À A182, l’héritage mentionne seulement la case à remplir. Le Why ajoute « The move should free the cell at row 5, column 11 for the piece at row 5, column 10. » Le Check demande la couleur de (5,10) sans imposer le violet. Le résultat actif « 63 pixels changed. » manque le changement décisif. Le candidat précise « The piece at row 5, column 10 stayed in the same cell while its color changed from purple to orange. »
- **L6 g70–71 / A195–196**. A184 a libéré (5,10) pour la pièce en (11,5). La preuve de sélection d’A185 est publiée à A196. L’arrivée en (5,10) rétablit les trois voisins et le violet. Vérifier les [images du témoin](images/vois-concise-witness.png) puis celles de [sa réutilisation](images/vois-concise-reuse.png). Les Why de L6 passent de 125 à 59 mots en médiane.

### Contrôles et historique

- Les [253 choix et 12 passages de relais](placement-links-a59347e0.json) ont été contrôlés sur les faits bruts et le plan antérieur. Le [script de vérification](verify-placement-links.py) accepte le ZIP du run et son SHA-256. Les [506 lignes et 253 cadrages](proof-recovery-concise-a59347e0.json) concordent avec le point précédent. [Moments décisifs](decisive-coverage-a59347e0.json) avec 33 sur 33 pour VALV et 56 sur 56 pour VOIS. La présence ne décide pas de l’admission.
- Sur les 14 jeux propres, l’[audit de l’export](archive-return-audit-a59347e0.json) retrouve 1 443 textes et faits identiques aux archives, 972 immédiats et 471 différés. Les 471 sont inaccessibles juste avant leur première publication et lisibles à celle-ci. Les [28 fichiers comparés](own-return-module-provenance-a59347e0.json) correspondent à leur dernier natif. Les douze jeux inchangés n’ont pas été rejoués.
- Le [registre des revues](REVIEW-REGISTER.md) garde 85 niveaux et 1 677 actions sur des sources distinctes, puis sept dossiers communs. Sur les trois jeux prioritaires, il reste 2 raisons structurées manquantes sur les 116 initiales. Les réserves de preuve RSWP A110, LS20, TR87 et TRIA A14 sont conservées.
- Les [runs et empreintes](validation-runs.json) incluent le premier arrêt de typage avant rejeu. [Historique du lot](https://github.com/yannick-fontan-1981/sra-playground/blob/10c2cfb8e8becdcfe6f412a13ac71a9f321fe312/docs/diagnostics/sic-clarity-lot-5/REPRISE.md), [seuils et couleurs](https://github.com/yannick-fontan-1981/sra-playground/blob/7e44591e4b38524e45b21ce31ba6e6aab3b08c65/docs/diagnostics/sic-clarity-lot-5/REPRISE.md), [places à libérer](https://github.com/yannick-fontan-1981/sra-playground/blob/694f435a177f43fb793e084dca0cad2bf6d5fa75/docs/diagnostics/sic-clarity-lot-5/REPRISE.md). Les journaux restent dans les artefacts. Le rendu et l’admission dans le viewer commun n’ont pas été testés sur cette branche.
