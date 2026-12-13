# SIC · lot 4 · P14 livrée · MIND · v411 privée

[PR #349](https://github.com/yannick-fontan-1981/sra-playground/pull/349) fusionnée à `084843f4eb2584825b901f50d18db78b04caf34b`. Tête de livraison `47733d64a50c7398e9438fead45001c1c5f07823`. Source Sites locale et distante `416dde8a73761376ce6abc48a4c7bec8a9011928`. Arbre commun `fb9e633f807c76be6c14dc42e1fcef98d8e39f29`. Aucune divergence de production. Ce suivi documentaire vient après la publication.

**MIND · 279 blancs / 0 orange**. Vérifié dans le navigateur sur le site privé, VICTORY depuis L1 en 8 / 8 / 15 / 20 / 18 / 24 actions. Note du rendu 4,6/5. Les 511 admissions témoins sont préservées. 2 529 blancs / 9 117 orange sur les 21 jeux par report des 17 non rejoués. [Livraison](pass-14/delivery.md) · [Domaine privé](pass-14/live.json) · [Chronologie ordinaire](pass-14/ordinary.json) · [Illustrations](pass-14/pictures.json).

P15 proposée · ZIPP seul. Reproduire le premier refus sur la base actuelle. Les workflows historiques P14 figent leurs bases. Ne pas lancer le contrôle de v388 pour évaluer le registre actuel. Contrôler les deux registres générés et préserver toutes les sources encore liées aux validations. Vérifier les images de retour indépendamment des textes.

# P14 · MIND qualifié · vérification du build après la PR #354

Candidat efad755a41d25d1247d4835ffc6dcb8d639db49e. Run 49176352335 réussi, preuves 16703194233 et build 16703224061. 115 tests, 2 550 rejets MIND, 540 liens, 87 paires, 99 sites mesurés, 6 soumissions finales et 279 champs dynamiques. 511 champs témoins conservés. Continuité 49176358138 et budgets 49176358149 réussis. La PR #354 ne modifie que les contrôles de CI. La vérification de publication exige le même code de production, les deux mêmes registres et un manifeste SHA-256 identique pour les 512 fichiers. Empreinte 8fc324c42967305d8a744cb49d35acafc5d710d0b58663ea528a44dfe73f4e59. Les contrôles de PR s’exécutent sur la base actuelle.

# P14 · synchronisation 5bbf04f1

La PR #353 a intégré les relations visibles et la BCA sur le tronc commun. Aucun chevauchement avec P14. Les 87 paires d’images ont été contrôlées après restauration des sources du lot 1, run 49170887422 réussi, archive 16701277531. Sur 24b404f9, le test de S27 et les budgets stricts 49173442718 ont réussi. Vérifier aussi sur cette dernière base.

Base 5bbf04f17d0d2889691533cab76d7e218460b621, arbre 4bbb5fdd2d7e6c1280c446ced7c5d781bb470b9c. Les tests de la série 27 sont inclus dans les contrôles croisés. Aucun changement de plafond ni de registre historique.

# P14 · synchronisation fdb46e3c

La PR #348 introduit le lecteur d’alignement de S27. Résolution du conflit d’imports en conservant le lecteur de S27 et le rendu des essais conditionnels. Sur b2bc388e, budgets 49170891649 réussis. Revoir sur cet arbre le rendu et la continuité. Le contrôle 49170887422 sur la base antérieure ne vaut pas admission sur la nouvelle base.

Base fdb46e3cd8d0992f42abb2b601365ab14ae73001, arbre 59880ea58a5f0f075a328c60317717496711b6c2. Les tests de la série 27 sont inclus dans les contrôles croisés. Aucun changement de plafond ni de registre historique.

# P14 · conservation des validations récentes de v409

Le contrôle 49169925710 a correctement bloqué les deux registres générés après la PR #352. Les catalogues courants lient 298 variantes à resolution-language-en.ts, dont 80 également à resolution-summary.ts. Ces deux fichiers reprennent exactement leur contenu de main. Le texte des seuls essais admissibles passe par la fonction commune de lecture des champs exacts. La preuve est préparée avec les autres images publiques au retour, sans toucher aux sprites originaux. Les 87 matrices avant/après sont identiques à celles déjà contrôlées sur 3d9a74d0. Les 2 550 rejets sont reproduits.

Le contrôle historique P11 49169925718 déclenché lors de la synchronisation exige encore que le registre global de v388 soit intact. Cette condition n’était déjà plus vraie sur main. P14 vérifie explicitement sa conservation par rapport à la base actuelle et celle des deux registres produits au build. Aucun registre du lot 1 ne doit être rétabli à une version antérieure.

# SIC · P14 · intégration v409

Sur 3d9a74d0, qualification 49165128949, preuves 16699102520, build 16699256716, budgets 49165134095, continuité 49165134104 réussis. Les 279 champs, textes, couleurs et variantes sont identiques à caa8f22d. Zéro perte sur les 511 témoins. La PR #352 change le lecteur ordinaire avant la fusion de #349. GitHub exige la réconciliation sur la nouvelle base.

Base de98078520e6f097c1e9edcd7dafca1942df3e04, arbre e47357202961ce7c5b8679ce2febc29e06f10aa9, source Sites 704f0954f7236f99fcc628e645dec0eb3084f6a5. Refaire les contrôles sur cet arbre avant publication.

# SIC · P14 · MIND · resynchronisation après la PR #350

[PR #349](https://github.com/yannick-fontan-1981/sra-playground/pull/349). Sur caa8f22d, 113 tests, 2 550 rejets pour MIND, 93 gestes. Chromium ordinaire confirme 279 champs dynamiques sur 279, 540 liens, 87 paires avant/après comprenant les 99 positions observées et six compositions soumises. HANO, GRIL et SERI restent à 511 champs dynamiques. Run 49157951823 interrompu pendant HANO après MIND. Reprise avec comparaison des 512 fichiers et des registres, succès 49161605864, preuves 16695794266, build 16696442692. Continuité 49157976497 et budgets 49157976487 réussis, WA30 L9 au second essai sans modification du plafond.

La PR #350 modifie les sources SIC sans conflit. Nouvelle base `b070125c21fde42742e332a56dfaf4891d00baa9`, arbre `dd34cb19f295162063b76bf8528f1d1eb9668e9b`. Refaire la qualification et le build sur la base actualisée. Le délai du job de vérification du navigateur passe de 25 à 85 minutes, sans modification des plafonds de jeu.

# SIC · lot 4 · P14 · MIND en qualification

[Diagnostic v407](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157022093) · archive 16694950478, SHA 4ce33c6f. MIND reproduit les 279 refus. Les deux captures indépendantes concordent pour chaque position. Les 186 signatures historiques ne correspondent plus et les 93 retours n’en avaient aucune. Les 61 Why portant une borne conditionnelle sont raccourcis. [Relecture et bilan des preuves](pass-14/review.md). Vérification locale sur les 93 reçus, 279 lectures et 2 550 rejets. Qualification demandée sur les quatre résumés ordinaires avant fusion.

# SIC · lot 4 · P14 · MIND seul

Synchronisation `c4830243c7c9c4f901ef85ab8227a8ee3f261269` avec main `49a59e1ad77339e3e983338f3fdd2001610330c3` et v407 privée `1f2e2f66807f108048ad1d6deff7cb415832bb49`, arbre commun `e474846fc01803c90612ba77665bd5e51a5b92d8`. La PR #338 et les dix fichiers de livraison P13 sont conservés. Première étape · vérifier les 279 refus dans Chromium sur la base ordinaire, puis comparer dans un build jetable les entrées natives et celles du navigateur. Aucun changement de production.

# SIC · lot 4 · P13 livrée sur la v399

[PR #338](https://github.com/yannick-fontan-1981/sra-playground/pull/338) fusionnée sur main `86d017595074beaf93dee3e555c12a16639c9ad1`. Candidat qualifié `0a25b0b6add9754f19918cb365c170c170845751`. Source privée `26d301ba913635811116e76fbf7569f1699e7c48`. Arbre commun `61b1c163f767a3df2853ce6d5297c34718e8bc80`. Accès inchangé à la révision 3.

**HANO · 180 blancs / 0 orange** contre 0 / 180. Parcours depuis L1 de 6 / 10 / 14 / 30 gestes, contrôlé aussi en direct sur le domaine privé. GRIL et SERI conservent leurs 331 champs blancs. Lot 4 par report des 18 autres jeux · 2 250 blancs / 9 396 orange. [Livraison, tableau et notes](pass-13/delivery.md) · [Relecture](pass-13/review.md) · [Chromium](pass-13/ordinary.json) · [Vérification directe](pass-13/live.json).

P14 proposée · MIND seul. Réévaluer le premier refus sur la source synchronisée. Ne pas reprendre les anciennes constantes de build, ni supposer un écart de profondeur. Le contrôle P13 est historique et figé sur d4ea4016. Pour Sites, la récupération limitée avec `--depth=1 --filter=blob:none` puis extraction ciblée a évité de saturer le disque. Le bandeau de notation du candidat F et le cadrage des supports sur HANO restent deux limites du rendu.

# SIC · lot 4 · P12 livrée sur la v395

[PR #330](https://github.com/yannick-fontan-1981/sra-playground/pull/330) fusionnée sur main `d36ce50e8978a898c4e5e0e3ce7e0e3ceec5e462`. Branche qualifiée `367b3205d3baaa64fd227c25272276c52d6f851f`. Source du site `54e969a0722452aee7cc918ad81ec84a23ecf216`. Arbre commun `8f08dcb0b87b8068cb8b82263afb49071b1e960f`. Accès privé inchangé.

**331 champs orange remplacés sur 384**. GRIL 185 blancs / 37 orange. SERI 146 / 16. Lot 4 par report des 19 autres jeux · 2 070 / 9 576. [Bilan, preuves, notes et limites](pass-12/delivery.md) · [Relecture](pass-12/review.md) · [Comptages](pass-12/ordinary.json) · [Contrôle HTTP](pass-12/live.json). La lecture Chromium porte sur le build vérifié. Le domaine privé a refusé les requêtes automatisées paramétrées.

Proposition de reprise · HANO uniquement. Vérifier la première divergence entre preuve, empreinte du choix et texte visible, sans ouvrir un troisième chantier. La branche porte ce dernier compte rendu après la fusion. Synchroniser à nouveau avec main.

# SIC · lot 4 · P12 · GRIL et SERI

Synchronisation de `80a428a08cab41b47b8974761b4aec9cdeeded55` avec `405f7fb9a28a0383ff344d6c6210d88adfc98b79` après contrôle des 18 fichiers du lot depuis 0831c47d. Site observé v390, source fb4887dedcbdcac4ee15caa81985ccb423637e5d. Référence ordinaire v389 · GRIL 222 orange et SERI 162 orange. Requalifier les candidats actuels et leurs preuves indépendamment du registre de P11. Contrôler A48 et A62 avant les 33 motifs modifiés de SERI.

Série de diagnostic · Le registre ordinaire antérieur contient 31/48/0 signatures sur GRIL et 7/49/12 sur SERI. Les certificats de P11 ne remplacent pas ces entrées. Le contrôle natif [audit.mjs](pass-12/audit.mjs) compare les clauses en cours, les textes hérités, les preuves et les digests du choix complet aux lectures de P11.

GRIL · [preuve native 49001473583](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49001473583), 74 gestes, 6 niveaux. [Détail des admissions](pass-12/review.md) · 56 Why, 69 Check et 60 Observed candidats. Les 37 autres gardent leur repli. Le registre commun historique reste intact. Vérification ordinaire à suivre.

SERI · Les 33 nouveaux Why et cinq Check modifiés ont été revus contre la commande réelle. 54/54/38 candidats, 16 retours orange. [Contrôle du DOM](pass-12/check-dom.mjs) et audit négatif de chaque signature sur un nouveau rejeu. Lancer ensemble la continuité, les tests croisés et le résumé ordinaire, sur ce même commit.

[77d69e3c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002348362) · Les contrôles natifs et négatifs passent, 113 tests croisés réussis. Chromium lit 93/129 sur GRIL et 146/16 sur SERI. Échec de la concordance à GRIL A43 Why. [Diagnostic isolé](pass-12/compare.mjs) sur copie jetable pour comparer les entrées du lecteur, sans injecter de journal. Cette copie ne sert ni de build de qualification ni de livraison.

[Diagnostic 49003400414](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49003400414) · GRIL A43–74, la seule variation porte sur facts.context.remaining. 92 nouvelles empreintes de navigateur liées aux empreintes strictes. [Vérification indépendante](pass-12/verify-ordinary.mjs) et nouveau rejeu Chromium ordinaire. Les contrôles de continuité et de budgets s'exécutent sur la PR #330.

[35439490](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49004130873) · [Archive Chromium et native 16630785438](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49004130873/artifacts/16630785438). GRIL 56/69/60, SERI 54/54/38. 331 champs blancs et 53 orange, 15 liens et 19 vues contrôlés, 113 tests croisés. [Budgets](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49004135779) 11/11 et [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49004135693) 30/30 sur la première intégration de test. Deux relances réseau avant exécution des cohortes. La PR #329 a avancé main à 180c8213941a24358a4680f39386bac57af3c449, site v391 source 3bf3d6e326da4ec4cb256c1235f300987287807e, arbre commun 77bc9ca1ab9a27fdd237ab17da52eb4ba1bcda15. La fusion exige un contrôle reconnu. Resynchronisation des sept fichiers et conservation du build exact vérifié sur ce nouvel arbre pour la [PR #330](https://github.com/yannick-fontan-1981/sra-playground/pull/330).

[f23e89ac](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49013329389) · 512 fichiers vérifiés, 19 captures identiques, 331 champs composés et 53 orange après #329. 113 tests. Budgets 49013333336 et continuité 49013333372 réussis. Arrivée de #332 sur main à a89ff0b3177bc2a110f6f2897311c7a4fb417103. La fusion automatique des deux lecteurs dans resolution-explanation-migration.ts préserve les apports du lot 5. Arbre comparé à git merge-tree. Requalification du build commun avant publication.

57e4e043 · [Chromium et rejeux 49016851476](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49016851476), 113 tests et 331 champs blancs. Les 512 fichiers et les 19 captures de l'archive concordent. Contrôles 49016856139 et 49016856115 réussis. PR #333 arrivée depuis ces contrôles, site v392 b851339fed51b759bf68bcca80f0289c1e2dfdf7. Réintégration du lot 2 avant fusion. Nouvelle base a22b9f0d2ca7e84a5db92985772c2870cb44f06c, arbre de fusion Git vérifié 88cb268c0e9a0618d5620b957d92b807404464f6.

bda4d755 · [Chromium et rejeux 49020808216](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49020808216) 331 blancs et 53 orange avec #333. Budgets 49020814234 réussis. La PR #331 modifie panel.ts et decision-reading.ts pendant la continuité. Relancer la validation complète de la PR sur cet ensemble avant fusion, sans réutiliser les preuves de rendu de l'ancienne interface. Nouvelle base 45afe381865d14532afbfdd7e483c92ddfa65c22, arbre de fusion Git vérifié ad1bba045e5f1d57b5ca252356ba8d5913c1c627.

27a29ff8 · [Chromium et rejeux 49023459627](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49023459627) · 331 blancs, 53 orange, 512 ressources identifiées, 19 captures confirmées sur la base v393. Budgets 49023466539 et continuité 49023466504 réussis. PR #334 arrivée avant fusion, interface et moteur modifiés. Préserver cette intégration, requalifier sur la dernière base. Nouvelle base 03d5efe2cfbe0c634515443c00110607a87e4cc7, arbre de fusion Git vérifié c1fd377d4dbc3269f33bbcd755b92645d6a4adfe.

932aef8d · [Écart de compilation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49026357639). Le générateur de main 03d5efe2 écarte les variantes historiques dont les sources ont changé. Les deux fichiers dérivés divergent des fichiers suivis. La v394 (f03f331651135ff779483e41570fd3f76fe352de, même arbre que main) fournit les empreintes du document et du panneau de référence. Reconstruire cette base, imposer les deux empreintes servies et la concordance octet par octet des registres générés entre les builds. Conserver le contrôle de l'arbre propre après les deux constructions. Sur l'archive ordinaire P11 16594667462, les 1 739 champs blancs sont tous liés à des variantes exactes distinctes du registre sémantique. Réutiliser ces mesures pour les 19 jeux hors périmètre sans attribuer de nouvelle note.

3dc558d3 · Le JavaScript réel du panneau v394 correspond au fichier reconstruit (6bf350ae8c6c394ba4e9951c10a44772d2dbafa1cc0d669647e2e94d6c1f6c3e). Le document servi comporte un script dynamique ajouté par l'hébergeur avant </body>. Après retrait de ce seul ajout dans la comparaison, les 1 120 caractères du HTML et les six références de ressources coïncident. Utiliser le SHA-256 du HTML source avant cet ajout (bcf5e398c54b9d230a237a808973c109aca2343949c140e006a88d088d5d8c0e). Le contrôle du JS reste intégral.

# SIC · lot 4 · livraison v389

[PR 323 fusionnée](https://github.com/yannick-fontan-1981/sra-playground/pull/323) et [site privé publié](https://sra-playground.yannick-fontan.chatgpt.site). La branche `codex/sic-clarity-lot-4` a livré les 21 jeux. [Main intégré](https://github.com/yannick-fontan-1981/sra-playground/commit/0831c47de2efed3467355569a24bf52a3ac141e9) `0831c47de2efed3467355569a24bf52a3ac141e9`. Commit local et distant Sites `094653f54428c25ce0a52314a46d3d1c19ff869c`. Arbre partagé `53bd9a3992537a4d307cbd331a1f27c966c7f5d1`. Accès privé inchangé, révision 3.

[Tableau des 21 jeux, notes et captures](delivery/table.md) · [WA30](https://sra-playground.yannick-fontan.chatgpt.site/?game=WA30&runThrough=9#playground) · [LS19](https://sra-playground.yannick-fontan.chatgpt.site/?game=LS19&runThrough=8#playground) · [GRIL](https://sra-playground.yannick-fontan.chatgpt.site/?game=GRIL&runThrough=6#playground)

Chaque lien démarre au L1 en mode SIC. Après résolution, ouvrir Resolution Summary, choisir le niveau et afficher le détail complet. WA30 L9 A608 a deux champs blancs et un Observed orange. LS19 L6 A190 et GRIL L6 A48 restent entièrement orange. Les 21 jeux conservent 1 739 champs blancs sur 11 646, dont 754 Why, 982 Check et 3 Observed. Douze jeux ont uniquement des champs orange.

Après interruption de la compilation locale, [GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48924647464) a compilé le SHA exact de main. Les 512 fichiers de [l’archive intégrée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48924647464/artifacts/16595725750) ont été comparés un par un aux dix sorties Chromium et au paquet de publication, qui ajoute le manifeste d’hébergement. Aucun écart.

[Contrôle après déploiement](delivery/live.json) · la version 389 est liée à la source Sites attendue. La page d’accueil et les trois entrées de test ont renvoyé HTTP 200 et référencent les mêmes fichiers que le build. Les 14 ressources téléchargées directement sur le domaine, dont le panneau, ses styles et le worker, concordent à l’octet près. Les jeux, textes, couleurs et clics de preuve ont été vérifiés dans Chromium sur le build identique en CI. Aucune seconde session Chromium n’a été exécutée sur le domaine privé. Les contrôles automatiques du push main reprennent ceux déjà validés sur le même arbre.

**Premier point restant pour P12** · relire les 68 formulations modifiées à des positions certifiées avant toute candidature à l’affichage. Commencer par les Why de SERI. Sur WA30 A608, vérifier séparément le retour du porteur et celui de la charge. Les 8 340 positions certifiées restées orange ne sont pas admises automatiquement.

## Historique de la campagne 11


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

### Validation et intégration

La [PR 323](https://github.com/yannick-fontan-1981/sra-playground/pull/323) est fusionnée sur main à `0831c47de2efed3467355569a24bf52a3ac141e9`. La tête qualifiée `dd924be47ea5cc91543ca02e4f1f55201a5cc288` et la fusion d’essai `b467e17a3a5960a57f3e1d6f59df2fe57751b109` sont identiques au commit intégré, arbre `53bd9a3992537a4d307cbd331a1f27c966c7f5d1`. Main de départ `e2b163365c6dbd3c8e41c51d9d56ef4502ce8864`. La branche de développement est `codex/sic-clarity-lot-4`.

- [Compilation et contrôles croisés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48922116287) · 112 tests, 512 fichiers produits. Les registres du navigateur sont inchangés. [Continuité SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48922117946) · les 30 tâches sont passées.
- [Rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48922117819) · les dix parcours sont terminés au premier essai, 69 niveaux et 3 308 commandes. [Reçu strict complet](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48922117819/artifacts/16594815076). WA30 termine au geste 613. Au L9 les 66 commandes ont nécessité 43 142 ms comptabilisées, 43 780 ms actives, pour 51 000 ms. Les plafonds sont ceux d’origine.
- [Dix groupes du lot 4](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48922116245) · 524 tests ciblés, 21 jeux depuis L1, 136 niveaux, 3 882 commandes. LS20 conserve 7 niveaux et 393 commandes. Les traces, les effets physiques et les préfixes concordent avec F. Les 143 budgets sont respectés. La mesure instrumentée distincte de WA30 L9 donne 41 502 ms comptabilisées. Les archives totalisent 652 visites ciblées.
- [Résumé ordinaire en mode SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48922116284) · 21 parties lancées par l’interface depuis L1, sans injection des reçus. Le détail complet révèle 1 739 compositions blanches et 9 907 textes préécrits orange. Sur les 10 079 positions certifiées de P11, 8 340 restent orange. Aucune perte, aucun gain et aucun changement de texte affiché par rapport au relevé Chromium P11. Les 102 liens contrôlés sur dix décisions mènent tous à la bonne action. Leurs 45 preuves distinctes comportent une image visible. [Archive Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48922116284/artifacts/16594667462).
- Les [163 différences avec les candidats P11](delivery/candidates.json) concernent des champs restés orange. Parmi elles, 68 touchent une position certifiée. La qualification reste attachée au texte relu. On observe 122 différences de candidats par rapport à e9a20a99. Les références de preuve, critères, verdicts et textes hérités concordent sur les 3 882 gestes. La comparaison entre les trois états conserve également les cas revenus au texte de P11.
- Chronométrage des cinq contrôles GitHub jusqu’à la dernière tâche · 22 min 55 s, pic de 20 tâches. Les dix groupes natifs occupent 65 min 10 s de tâches cumulées, dont 35 min 51 s entre les bornes des reçus et 20 min 17 s actives. Pic de huit groupes, sept simultanés dans les reçus. Le navigateur totalise 25 min 38 s de rejeux et 6 min 52 s du premier départ à la dernière visite, sur huit groupes simultanés au maximum.

[Tableau des 21 jeux et captures](delivery/table.md) · [Par niveau](delivery/timings.json) · [Résultats](delivery/report.json) · [Durées et archives](delivery/checks.json) · [Empreintes du build](delivery/checksums.sha256)

Le [premier relevé de livraison](https://github.com/yannick-fontan-1981/sra-playground/commit/5c52aa4077bb1a24ad770973bd841996f40d1457) est poussé. Le checkout de publication `094653f54428c25ce0a52314a46d3d1c19ff869c` reprend l’arbre exact de main. Des essais de compilation locale ont été interrompus, l’un par le système durant le contrôle TypeScript et l’autre durant la transformation Vite. La source reste inchangée. La compilation a réussi sur GitHub Actions. Les résultats et le point de reprise figurent en tête de ce journal.
