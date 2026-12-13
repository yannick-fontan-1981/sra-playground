# C16 · PR #351, vérification des parcours et du résumé

Le candidat de production 3871742648dfc2fdc4c14528bc12e6dd99a7178e a passé 49158309347, archive 16694892182. Source et signatures identiques pour la suite. Les contrôles historiques C13/C14 avaient déjà échoué sur la synchronisation (registre exact 4bbcdcaf, ancien verrou 45fca624). La vérification en deux temps de C16 passe sur les sources historiques et contemporaines, dont 56 contrôles de producteurs. Aucun registre existant modifié.

- Base 563bdab7d91f5842d562db03939baeca4e0ebb85, 49157094641 / 16695721167. 143 victoires, 3 783 gestes. Les 18 parcours stables reproduisent exactement C15. Quatre parcours ont changé sur main, dont CONN 66 → 45. Le test F historique les refuse. La nouvelle comparaison vérifie chaque plafond F et exige les mêmes décisions, commandes, effets et preuves que sur le parcours synchronisé.
- Dans 49158309266, groupe 5, les 159 champs RECR sont identiques une fois sérialisés. Le navigateur expose une propriété variant indéfinie pour les 147 champs préécrits et JSON l’omet. Le collecteur conserve désormais cette propriété uniquement si l’attribut existe. Les valeurs présentes, y compris vides, restent comparées exactement. Relancer le collecteur corrigé avant intégration. Ne créditer à C16 que les changements à trajectoire constante.

# C16 · Deux séries SK48 soumises à qualification

- Synchronisation 563bdab7d91f5842d562db03939baeca4e0ebb85, run 49157094641. Les reçus révèlent de nouveaux parcours de main. RECR 134 → 53, CATR 121 → 119, UPST 72 → 71. Comparer les rendus non alignables à un deuxième Chromium sur la source synchronisée. Conserver F pour les plafonds et les divergences historiques.
- Sur 28 signaux, 6 gestes prioritaires et 20 autres déplacements sont justifiés par le même lecteur. A322 et A340 changent la sélection. Ils restent orange, comme A124/157/158/261. A333 reste qualifié. Contrôles locaux C15 et C16 réussis, typage réussi.
- Valider les reçus, les témoins et les registres dans le workflow C16 et le navigateur dans le workflow ordinaire. Sur main, C16 doit produire un nouveau dist.tar et le contrôler en Chromium avant publication.

# C16 · Synchronisation et mesure initiale

Branche codex/sic-clarity-lot-2. Fusion de main 49a59e1ad77339e3e983338f3fdd2001610330c3 avec 1603b615. Les seuls écarts à main sont les sept fichiers documentaires C15. Site observé v407, source 1f2e2f66807f108048ad1d6deff7cb415832bb49. Mesurer les 22 jeux par rapport aux rendus 16656413737 avant de compter tout gain. Étudier uniquement les connexions SK48 L8. Le ticket compare à sa scène initiale, comparer aussi les deux images consécutives avant toute affirmation de changement.

# C15 · Livrée et vérifiée sur le domaine privé en v400

[Livraison](delivery/site-400/README.md) · [Bilan](campaign-15/BILAN.md) · [Scores](campaign-15/qualification.json) · [Contrôles](delivery/site-400/controls.json).

- #339, tête 61d42d23e0190ee709e592e76747c68f32ce8a7a, intégration d1d623beb6d42fd407e46dc4c655a24e5fe2fdc1, source privée f284eb108b69bdce86ac5a36ddf338b8eb15160f, arbre 9825324def5409b55956411d8c3715beb794eb31. Rebuild 49068268420 / 16656019903, continuité 49068268450, strict 49068268446 / 16657173150 réussis.
- 22 jeux, 143 niveaux, 3 888 actions, 10 455 composés et 1 209 orange, dont 398 Why, 109 Check et 702 Observed. Seul gain C15, 35 Observed SK48. Chrome sur le domaine privé depuis L1, WIN 8/8, 348 gestes, 963 composés, 81 orange, 4,6/5 après réévaluation. Les 21 autres notes sont reconduites.
- Repartir de la branche documentaire et recontrôler main et Sites. #341 intégrée après v400 à d6afd73d8bf48a63f8d5073f11db4c74e11eb332. Préserver les ajouts temporels et rebaser les mesures sans toucher aux signatures historiques. Prochaine cible proposée, SK48 L8, 28 Observed de connexions de rails, d’abord A311, A312 et A318–321. La v401, source 5f7259cf31437ff830a35265fb4c9160bd074096, a ensuite été vérifiée directement pour SK48, aucun écart sur les 348 triplets ni leurs références. Aucun travail C16 engagé.

# C15 · PR #339 fusionnée · Reconstruction après intégration

[Bilan](campaign-15/BILAN.md) · [Contrôles et scores](campaign-15/qualification.json).

- Main d1d623beb6d42fd407e46dc4c655a24e5fe2fdc1, tête 61d42d23e0190ee709e592e76747c68f32ce8a7a, même arbre 9825324def5409b55956411d8c3715beb794eb31. 10 455 composés, 1 209 orange. SK48 963 composés et 81 orange. Aucun autre changement d’affichage.
- Reconstruction intégrée 49068268420, rejeux 49068268446 et continuité 49068268450. Comparer les 512 fichiers à l’archive 16655592100 avant de publier avec les mêmes droits. Vérifier le résumé SK48 sur le site et conserver séparément les reçus HTTP et Chromium.

# C15 · Synchronisation finale de la PR #339 avec HANO

- La PR #338 a livré le lot 4 en v399 pendant la qualification. Main `86d017595074beaf93dee3e555c12a16639c9ad1` et la source Sites `26d301ba913635811116e76fbf7569f1699e7c48` partagent l'arbre `61b1c163f767a3df2853ce6d5297c34718e8bc80`. Les 21 fichiers intégrés sont disjoints du lot 2. Les 180 admissions HANO sont conservées, sans gain pour le lot 2.
- Le contrôle des producteurs et des registres utilise ce main sur la branche et le parent réel de la fusion sur main, afin de contrôler les nouveaux registres installés. Les empreintes historiques de C14 demeurent celles de la source qualifiée. Réutiliser les propositions abbfdd63 et les preuves de provenance 49063358253.
- Le contrôle de navigation sur `07ffe67b` inclut tous les niveaux. Dans le premier contrôle inter-niveaux, le retour vers A101 après la consultation du niveau 1 échoue, car le contrôle n'a pas envoyé l'événement de changement du niveau qui met à jour la plage des actions. Voir 49064113153, archive 16655681184. Déclencher les événements du formulaire, contrôler chaque destination et, si le panneau est en reconstruction, reprendre la navigation par les contrôles visibles. Vérifier le nouveau rendu de la même façon sur les sources combinées. Réserver la publication au paquet intégré signé par source.txt et files.sha256.

# C15 · PR #339 · Liens entre les niveaux

Les contrôles C15 sur 620ddb96 ont réussi (49063358253, archive 16654862744). 63 comparaisons de producteurs, dont 12 écarts historiques, aucun écart entre main et le candidat. Les registres suivis, leur régénération et les différences binaires sont identiques entre les deux branches. Le témoin historique est 16634537584.

La première exécution 49061984329, archive 16655365643, donne 143 niveaux et 3 888 actions aux budgets initiaux sur abbfdd63. Les 11 629 champs hors cible sont identiques. 35 Observed SK48 changent, les 35 passent de préécrit à composé. Le contrôle du navigateur a échoué sur A158 après avoir examiné 117 images et 208 liens du niveau courant. La capture montre six liens vers d'autres niveaux. L'origine de A158 est le retour de A157, action du niveau 5 dont l'observation ouvre le niveau 6.

Le nouveau contrôle du résumé ordinaire vérifie 436 références tirées du reçu de lecture 16539490157, y compris les liens vers un autre niveau et les plateaux initiaux. Il impose le libellé, l'empreinte publique, le niveau source et le focus de destination après activation. Les assertions sur les couleurs, images et 208 liens locaux sont conservées. Seul le contrôle évolue. Attendre le passage de cette version et les contrôles de PR avant fusion.

# C15 · PR #339 · Point de contrôle avant intégration

La v398 `f062fb4cf4c17b1a9814a6c83b1815f394f3b070` et le main de synchronisation ont le même arbre `0de6050a74e7400c498414e8ee6a364917e573e6`. Les 22 fichiers de la PR sont confirmés à la première tête `8e003f21`. La production reste celle de `abbfdd63`. Reprendre les contrôles de la dernière tête de PR.

Le premier passage C15 49062430689 valide les propositions, les retraits et les positions partagées. Le contrôle de provenance s'arrête sur resolution-reasoning.ts. Après C14, main précise le titre d'une étape d’approche avant une interaction. L’empreinte de ce producteur passe de ecc12635 à 280d5ba4. [Contrôle des parents](campaign-15/parents.mjs) exige l'empreinte de main pour chacun des producteurs actuels comparés et l'empreinte C14 sur sa source originale. Il conserve tous les tests, les imports et les résultats du moteur courant. Le résultat doit correspondre au certificat archivé 16634537584. Les signatures historiques et les fichiers exécutés ne sont pas modifiés.

# C15 · Contrôles avant fusion

- Production `abbfdd633e980757a704dd7aec67b2304f3b9d1f`. Comparaison sur le SHA synchronisé `438037fda6e402e9d275f8f7cca2da5dec1d002f` réussie dans 49060880900, archive 16654456361. Les 3 888 lignes du résumé ordinaire concordent intégralement avec la v392. 10 420 composés et 1 244 orange. Aucun gain, aucune régression imputable à main sur les 22 jeux.
- Contrôle ordinaire et strict 49061984329 en cours. C14 49061984340 réussi. Même dérive du générateur dans 49061984352 que dans 49060880872, 85 145 insertions et 150 822 suppressions sur deux fichiers. Le workflow C15 compare les produits de deux reconstructions indépendantes ainsi que les registres suivis et leurs écarts binaires. Seules les admissions suivies dans Git sont utilisées dans le build.
- Relecture native des 100 replis et tests négatifs réussis localement. Le script [compare.mjs](campaign-15/compare.mjs) compare les deux archives ordinaires, en exigeant la conservation de chaque champ non ciblé.

# C15 · Candidat à contrôler depuis L1

Sur les 100 Observed orange de SK48, les deux lectures de la comparaison de contact produisent 14 + 21 propositions. Le garde natif et les deux observations sont nécessaires. Les couleurs sont retrouvées par position unique. Les copies ne sont jamais appariées individuellement sur les supports croisés. Les gestes A124, A157, A158 et A261 restent préécrits. A291 et A302 ne passent pas la relecture. [Propositions](campaign-15/verdicts.json).

Les tests négatifs et la comparaison des 22 jeux doivent réussir avant intégration. Le générateur des deux fichiers choice-rationale-reviewed diverge déjà sur le témoin de synchronisation (49060880872). Comparer séparément son produit et les registres suivis par Git, sans substitution. Le contrôle ciblé 49060881007 réussit. Ne créditer aucune restauration comme gain.

# C15 · Synchronisation et mesure avant modification

- Fusion de main `d4ea40169ff5b5bba31714f8d91048ad0f0aa6f3` dans le lot 2 à `438037fda6e402e9d275f8f7cca2da5dec1d002f`. Les douze fichiers propres à la livraison v392 sont conservés. Site v398 à l’ouverture, source `f062fb4cf4c17b1a9814a6c83b1815f394f3b070`.
- Mesure initiale ordinaire et stricte des 22 jeux 49060880900, contrôles de conservation 49060880872 et preuves C14 49060881007 en cours. Comparer à l’archive 16636106339 avant de compter les gains. Aucun changement de production dans cette étape.
- Étude ciblée du seul Observed de l’ordre des contacts. Sur les reçus 16460451199, le contrôle natif confirme A105 et A112–115. L’encre absente des destinations exige de recouper les pièces avec les images. A124, A157 et A158 ne confirment pas ces positions.

# SIC lot 2 · C14 terminée · Site v392

[PR #333](https://github.com/yannick-fontan-1981/sra-playground/pull/333) · [Bilan](campaign-14/BILAN.md) · [Compteurs et durées](campaign-14/qualification.json) · [Livraison, captures et limite de vérification](delivery/site-392/README.md).

- Dernière tête de code contrôlée `bdfae73ab332371d27bad1bd07a42b97ff8cc111`. Fusion sur main `a22b9f0d2ca7e84a5db92985772c2870cb44f06c`. Source Sites `b851339fed51b759bf68bcca80f0289c1e2dfdf7`, version 392. Même arbre Git `6b7f0c2e39a42d4c67610430359a8517d85fe433`. Les reçus de livraison sont sur la branche du lot.
- Après fusion, les 30 jobs de continuité 49019507644 et les 11 jobs de rejeu strict 49019507436 ont tous réussi. Archive stricte 16636741663. Reconstruction 49019507518, archive 16635368526. 512 fichiers vérifiés. Même URL et accès propriétaire.
- Vérification HTTP sur le domaine privé, puis [Chromium après livraison](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49020298049) sur le paquet intégré comparé aux 40 ressources réellement servies, archive 16636232812. Le navigateur géré manquait pour une interaction directe dans la page privée. Les 12 niveaux de CGWL et UPST sont gagnés depuis L1. Les 717 champs correspondent au passage de qualification. A21, A25, A26, A29, A55 ont 15 images et 29 liens vérifiés. Observed A26 reste orange.
- C14 concerne CGWL uniquement. Au total 143 niveaux, 3 888 gestes et 11 664 champs. 10 420 composés et 1 244 orange, soit 398 Why, 109 Check, 737 Observed. 673 restaurations liées aux intégrations et 51 gains nouveaux. CGWL 448/53, note maintenue à 4,7/5. Autres notes reconduites.
- Suite proposée pour C15, SK48 niveau 4 sur l'ordre du contact. A105, A112–115 puis A118–119, A121–122 et A124. Sur 44 Observed décisifs seuls en orange, 41 se rattachent à la famille P07. Ne pas extrapoler à partir du seul nom de famille. Examiner les preuves action par action. A157 ambigu et A158 témoin. Utiliser campaign-13/checks/proofs.json, candidate-fields.json et candidate-absence.json, le reçu F natif 16460451199 du run 48653889696 et le rendu ordinaire 16636106339.
- Le générateur historique C13 sur le nouveau producteur signale COLM A39. Voir la section suivante pour la double preuve. Ne pas substituer un nouveau registre au registre historique.

# C14 · Revalidation après #332 · PR #333

Qualification finale sur `bdfae73ab332371d27bad1bd07a42b97ff8cc111`, arbre `6b7f0c2e39a42d4c67610430359a8517d85fe433`, avec `a89ff0b3177bc2a110f6f2897311c7a4fb417103`. Comparaison intégrale des lignes des 22 jeux avec le premier passage. Les 3 888 actions, les 11 664 champs et les cinq captures de CGWL sont inchangés. Bilan 10 420 composés et 1 244 orange, dont 398 Why, 109 Check et 737 Observed. Aucun champ absent. Détail dans [le relevé final](campaign-14/qualification.json).

- Rendu et rejeux des 22 jeux 49016180769, archive 16636106339. 143/143. Durée murale de 1 522,776 s du plan à la fin de l'agrégat. Pic de 6 groupes. Natif cumulé 1 366,603 s, décompté 1 311,479 s. Chromium cumulé 2 115,409 s, pic de 4.
- Conservation 49016180763, archive 16634537584. Build comparatif 16634014232. Contrôle ciblé 49016180750, archive 16634838052.
- Rejeux stricts de PR 49016186927, archive 16635558082. Dix jeux, 69 niveaux, 3 308 actions. Temps mural 1 344,068 s, pic de 5, cumul 1 475,922 s.
- Le générateur historique C13 a aussi été déclenché par le changement de main. Son témoin de contact réussit. Le job 150766731623 du run 49016180744 s’arrête sur COLM A39 Why. Il tente de recréer directement la signature native C13 sur un producteur différent. Le registre conserve `cbdab7ac0e790ff45d566c95b45662f69f95f9b5967393fcc0b9c5d9fb6c7a6d`. Le certificat complémentaire `ed582fae17ef40c22c4fb2df6baddd43f725d7e31562b1032de423fe100bfc73` est vérifié dans [join.mjs](campaign-14/join.mjs), avec comparaison des choix, des faits, des preuves et du texte identique. Les deux passages ordinaires l'admettent. Garder l'archive historique de référence 16539490157 et la validation C13 48911794714. Aucune assertion historique modifiée.

# Campagne 14 · Qualification après PR #329

Branche codex/sic-clarity-lot-2, main 180c8213941a24358a4680f39386bac57af3c449, fusion de préparation 02533c01ac92ac3e66135582f3ed218d34899beb. Site v391, source 3bf3d6e326da4ec4cb256c1235f300987287807e. L'apport PRSM ne change ni le moteur ni les lecteurs SIC de la v390.

Base sans C14 sur l’arbre SIC de 405f7fb9, Chromium depuis L1, runs 49004061618 et 49006644833. Ces diagnostics échouent intentionnellement sur la comparaison stricte avec C13. Les 22 rendus ont 673 pertes, dont 244 Why, 236 Check et 193 Observed. Base 9 696 composés, 1 968 orange. Le transfert sur une marque de CGWL (A32, 126 et 127) retrouve ses neuf textes avec la projection typée. Les 664 autres rapprochements conservent le registre historique et exigent ensuite le certificat complet de la nouvelle projection. 595 textes identiques et 69 reformulés sur main. Voir campaign-14/synchronization.json, join.mjs et les archives vérifiées par le workflow C14. Les témoins UPST A26 et A43 restent dans la comparaison globale.

Campagne propre : 53 décisions éditoriales dans campaign-14/verdicts.json. 27 Why et 24 Observed gagnés, deux textes blancs corrigés à A25. Essai Chromium 49004477752, archive 16631007472, 6 niveaux de CGWL, 167 gestes, 448 composés, 53 orange. 15 images et 29 liens contrôlés. Les 40 tests locaux, 219 positions SS07, les mutations des 53 propositions et la vérification des 664 certificats sont passés. Total attendu 10 420 composés, 1 244 orange. Contrôler le run ordinaire, la continuité et le rendu de la PR avant toute fusion.

# Livraison du lot 2 · PR [#324](https://github.com/yannick-fontan-1981/sra-playground/pull/324) · v387 vérifiée

La [PR #324](https://github.com/yannick-fontan-1981/sra-playground/pull/324) est intégrée sur `main` au commit `1aca148b794b27b4e699af46651722af6b4e7bb0`. La branche qualifiée `codex/sic-clarity-lot-2` a porté le SHA `791e5049a46dad4c87213974bbb8f651fd29130e`. L’arbre `d552a0a3c686a778c961f94c255c1886c7b619dc` est identique après fusion, sans fichier modifié. Les preuves antérieures restent lisibles plus bas.

La [reconstruction du commit intégré](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48914331162) réussit. [Archive 16589342719](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48914331162/artifacts/16589342719). Le build de publication a été produit après fusion par `npm ci` puis `npm run build` sur le même arbre que `main` à `1aca148b794b27b4e699af46651722af6b4e7bb0`. Les 512 fichiers des deux reconstructions et du contrôle en PR coïncident, empreinte du manifeste trié `0431342f7876b980cfad7656c542f34e3409a42ae6dd4c699e9e911569f2ee54`. Les 512 fichiers ont aussi été relus dans l’archive privée de livraison, seul le manifeste d’hébergement est ajouté.

L’exécuteur est revenu en ligne. Publication réussie de la version 387 du [Playground](https://sra-playground.yannick-fontan.chatgpt.site) à partir de la source Sites `171a432c7b0ceeea4a728696880b2c874b87c24d`, même arbre `d552a0a3c686a778c961f94c255c1886c7b619dc`. Accès du propriétaire inchangés, déploiement `appgdep_6b1ca6eb332481918e9fe0bbf12dde87`. SHA-256 de l’archive `664cd7016270a6a08c46bdf7e7bea0db95e9daee4259c8709a627cc2de5133cc`.

Après fusion, les [30 contrôles de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48914026482) et les [11 jobs de rejeu strict](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48914026551) de main ont réussi. Le code déployé est sur main. Les reçus après fusion sont conservés sur la branche du lot.

## Contrôle direct du domaine publié

[Protocole, 11 captures et reçus](delivery/site-387/README.md) · [Comptage des 22 jeux](delivery/site-387/counts.json) · [Réponses du serveur](delivery/site-387/responses.json)

Chromium 141.0.7390.37 a ouvert le Playground privé en mode SIC ordinaire depuis L1, sans mode campagne. Les deux parties indiquent WIN et VICTORY. Les 1 500 champs, leurs couleurs, les commandes et leurs retours correspondent au contrôle du build qualifié. Les six champs témoins sont composés. Chacun des neuf liens ouvre et sélectionne la bonne action, y compris les deux retours au niveau 8. Les 33 images de plateau et de preuve sont identiques au pixel près.

- [COLM L4 A56](delivery/site-387/COLM-A56.png) · [reçu](delivery/site-387/COLM.json). Six niveaux, 103 actions, 266 champs composés et 43 orange. Haut avait laissé les deux carrés immobiles. SIC essaie Bas et compare les coins aux pixels (4, 29) et (19, 29). Les deux carrés restent en place. A55 montre le test précédent.

- [BP35 L9 A311](delivery/site-387/BP35-A311.png) · [reçu](delivery/site-387/BP35.json). Neuf niveaux, 397 actions, 1 005 champs composés et 186 orange. La trajectoire demande une chute vers le bas. SIC clique la tuile ligne 5, colonne 1 et vérifie la pièce et son appui. La tuile s’ouvre, la pièce reste à la ligne 5, colonne 8 et la vue descend de deux lignes. Le [cadrage de A272](delivery/site-387/BP35-A272.png) est celui du clic au niveau 8.

Le premier essai du navigateur a refusé une redirection auxiliaire de l’hébergeur. Au second, le navigateur a géré lui-même les requêtes du CDN, sans en-tête privé de l’application. La requête auxiliaire du CDN a échoué dans les deux contextes. Les 27 ressources applicatives reçues dans chaque parcours ont toutes répondu 200 et correspondent aux empreintes publiées. Aucune erreur de page ni aucun écart de jeu ou de rendu. Aucun changement apporté aux accès. Après la fermeture du navigateur lors de la première lecture de BP35 et une coupure réseau au redémarrage, le nouveau parcours complet a réussi. Le contrôle a ouvert les liens avant de parcourir les 397 lignes. Les deux parcours publiés validés totalisent 522,058 s de chargement et de jeu, avec un seul navigateur à la fois. L’intervalle entre le départ de COLM et la fin du contrôle BP35 est de 1 130,321 s, reprises et lecture comprises.

## Qualification des 22 jeux

Les cinq workflows ont réussi avant la fusion.

- [Registres et conservation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911794769), reçus 16588993393 et manifestes 16588848809. 24 827 signatures, dont 14 458 hors lot préservées. Le build de contrôle sert à la comparaison uniquement.
- [Rendu C13 et contact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911794714), archives 16589431808 et 16588149091. 644 tests de la suite de rendu réussis. Le contrôle des témoins SS01 et SS05 examine 33 champs et images et 73 liens. Les 219 positions SS07 partagées avec le lot 5 ont été vérifiées indépendamment.
- [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911799904) 30 jobs et [rejeux stricts de PR](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911799897) 11 jobs.
- [22 jeux en Chromium ordinaire et en natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911794720) 12 jobs. [Archive des reçus et captures](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911794720/artifacts/16589687240) de SHA-256 `e30aef5c12549b4faf438bf6f38ae7a2ab20234b2df1c28377db45087bfb4106`. Chronologie dans [delivery/jobs.json](delivery/jobs.json).

L1 jusqu’au dernier niveau, 143 niveaux gagnés en 3 888 gestes, sans Undo ni Reset. Temps mural de la campagne ordinaire du premier journal à la fin de l’agrégat 976,062 s, pic de 10 groupes. Les relectures natives totalisent 1 204,629 s, dont 1 154,096 s décomptées. Le temps décompté de RE86 L7 est de 24,873 s sur 29. CWSE L6 demande 79 gestes sur 80. Chromium cumule 1 937,742 s de jeu et 492,106 s de temps mural avec au plus neuf navigateurs en jeu ou en lecture.

Relevé du panneau ordinaire du code qualifié. Why 3 463 composés et 425 orange. Check 3 779 et 109. Observed 3 127 et 761. Les 11 664 champs sont renseignés. Aucune perte ni admission supplémentaire, les 110 nouvelles signatures de C13 correspondent aussi à leurs textes. Les 118 seules différences de formulation proviennent de DNOI. Les notes restent celles de C13, sans nouvelle évaluation.

|Jeu|C13 /5|Composés|Orange|
|---|---:|---:|---:|
|SS07|4,7|1329|318|
|M0R0|4,6|494|136|
|BP35|4,6|1005|186|
|RE86|4,8|1450|233|
|SK48|4,6|928|116|
|CGWL|4,7|397|104|
|AR25|4,6|718|47|
|DNOI|4,3|177|0|
|SNAR|4,6|489|0|
|COMB|4,4|268|2|
|CWSE|4,7|571|14|
|CATL|4,4|144|0|
|UPST|4,5|207|9|
|CATR|4,4|343|20|
|COLM|4,5|266|43|
|SELE|4,2|335|16|
|CONN|4,1|171|27|
|RECR|4,6|378|24|
|MEMO|4,5|180|0|
|LOGI|4,4|90|0|
|SEQN|4,6|138|0|
|R11L|4,5|291|0|
|Total||10 369|1 295|

Les témoins du build qualifié montrent trois champs composés chacun et neuf liens vers neuf actions antérieures, soit 11 actions avec les deux sources avec 33 images contrôlées au pixel. [COLM](https://sra-playground.yannick-fontan.chatgpt.site/?game=COLM&runThrough=6#playground) L4 A56 vers A55, 17 / 17 / 20 / 23 / 10 / 16 gestes. [BP35](https://sra-playground.yannick-fontan.chatgpt.site/?game=BP35&runThrough=9#playground) L9 A311 vers A310 à A305 puis L8 A272 et A237, 16 / 47 / 34 / 19 / 32 / 42 / 46 / 51 / 110 gestes.

## Reprise après livraison

La livraison est terminée. C14 reste distincte. Reprendre la liste des 318 décisions en fin de document, en commençant par CGWL A25 puis UPST A22 et A48. Conserver les 1 295 champs préécrits en orange tant qu’une composition fondée sur les faits n’a pas été relue. Avant un nouveau chantier, vérifier les têtes et les admissions ajoutées depuis cette version.

Pour reproduire le contrôle du site, utiliser le script [ordinary.mjs](delivery/ordinary.mjs) et les arguments `run OUT COLM,BP35 --site --auth-stdin` avec `C13_DIR` pointant sur l’extraction de 16539490157. Utiliser l’accès propriétaire en entrée masquée. L’exécuteur initial a subi une déconnexion 502 avant publication. La reprise sur le nouvel exécuteur a confirmé les SHA, l’état du site v386 et les empreintes avant la reconstruction et le déploiement de v387.

## Historique de l’intégration avant livraison

## Correction après la première qualification combinée

Source `105fbf2eb56b989b6a86c1898673a20bb8bdc202`, arbre `42f3b865100c0e79be9ce9565ce2c2f08ee14880`. Retained 48909518830, archive 16587786802, et contact du run 48909518769, archive 16588612232, sont passés. Le contact compte 33 champs, 33 images et 73 liens. Le contrôle strict de PR 48909523858 passe. Continuité 48909523861 réussie, 30 jobs dont l’agrégat.

Sur [48909518865](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48909518865), dix groupes, 22 jeux, 143 niveaux, 3 888 gestes dans les budgets F, sans Undo ni Reset. 1 146,523 s cumulées, dont 1 098,937 s décomptées. Du plan à l’agrégat 898,596 s et pic de dix jobs. Les commandes, effets, trajectoires, préfixes et décisions sont identiques. Seuls des décomptes de références augmentent sur 217 gestes BP35, 18 MEMO et un R11L. Le comparateur strict vérifie aussi les sources des budgets et l’absence de recul de ces décomptes.

Le panneau ordinaire ne conservait que 10 172 compositions et 1 492 replis. Les écarts suivants bloquaient la fusion.

- COMB A1 Check puis Observed. Première erreur de la projection intégrale C13 dans 48909518769. Sans plateau, le lecteur rétablissait un essai direct que le contour avait écarté. Vérifier les deux formes complètes avec leurs faits, prédiction et preuves. Le test rejette une prédiction contradictoire.
- [SK48 A93 à A97](delivery/sk48.json). Le test de contact a changé de formulation. Les cinq choix gardent leurs faits et preuves. La reconstruction exige la forme courante valide et le certificat historique. 13 compositions rétablies, deux replis conservés. Les 372 textes et statuts de L1 à L4 coïncident et 83 contrôles négatifs passent.
- [CATR A109 et A110](delivery/catr.json). La clé JSON d’un opérande contenait la session. Avec les mêmes décisions, un nouvel identifiant invalidait cinq champs. Vérifier les couples de références, l’ordre, la cible et les témoins avant de neutraliser ce préfixe. Les cinq signatures historiques restent exigées. 46 contre-épreuves. [Le test indépendant](delivery/operand-revalidation.mjs) vérifie aussi huit champs signés et un repli sur deux sessions avec 92 contre-épreuves. Le diagnostic natif local de ces gestes va jusqu’à L5, la qualification complète relève du workflow ordinaire.
- [DNOI](delivery/dnoi.json). Le lecteur de main ajoute aux faits le clic, la taille, les retours de même couleur et le préfixe de la réparation. [Les 177 comparaisons avant et après](delivery/dnoi-review.json) lient chaque certificat initial au nouveau choix complet. Les deux lecteurs retrouvent les mêmes commandes et observations sur les mêmes plateaux. Les 59 Check sont identiques. Les 59 Why et les 59 Observed sont reformulés et 767 contre-épreuves passent. Aucune admission supplémentaire. Ces 118 changements sont les seuls textes différents attendus dans le panneau.
- BP35 A311, lien vers L8 A272. Le bon plateau et le bon retour étaient ciblés, mais au-delà de 96 gestes le résumé conservait une zone modifiée à droite au lieu du clic. Les deux empreintes observées 0cb343fa et bd6eb873 correspondent exactement à la zone [43,21,59,54] au pas 2, sur les 1 726 pixels modifiés. La comparaison des plateaux C13 A272 et A273 rétablit le cadrage 7 × 7 du clic (33,3). Conserver la même preuve compacte au débordement, sans changer les 33 empreintes attendues.

Pour reproduire les diagnostics ciblés, lancer `node scripts/check-sic-choice-rationale.mjs CODE auto /tmp/CODE.jsonl 1 sic` avec les références de budget du [workflow](../../../../.github/workflows/sic-lot2-ordinary.yml). Passer le journal .audit.jsonl et le dossier extrait de 16539490157 aux scripts [SK48](delivery/verify-sk48.mjs), [CATR](delivery/verify-catr.mjs) et [DNOI](delivery/verify-dnoi.mjs), avec un troisième argument de sortie JSON pour CATR et DNOI. Les journaux ciblés sont des diagnostics locaux de l’arbre de travail. Requalifier sur SHA propre les relectures, la continuité, les 22 parcours et les liens. Attendre ces contrôles avant fusion et avant reconstruction pour le site. Garder les accès privés et suspendre C14.

## Code combiné prêt à qualifier

Le point `526de09ab552a59cf97e2a893e15dde7ff0db01b` précède la résolution des conflits avec `e11361ea`. Le registre de 24 827 signatures reconstitue les deux parents à l’octet. Les 28 tests d’import passent. [Comparaison des décisions et textes avant mise à jour](delivery/retained-proof.json). Les sources scope attendues ont les empreintes dbc9f6ff et 420bc2c7, les références obsolètes de l’index étaient 1bcec941 et e3507b6f. Le navigateur garde son index 838d5d8b. Les 942 champs G et 15 champs F sont identiques.

[Contact](delivery/contact-preflight.json). L’ancien catalogue ne répertoriait pas les admissions S25. Avec les reçus alignés sur les décisions S25, neuf Why de SS01 restaient altérés par la reformulation d’un test directionnel déjà explicite. Le producteur conserve désormais ce test, même si la liste des directions est une sélection parmi des clics. Reconstruction indépendante des 241 décisions directes sur les deux corpus. Les 837 gestes et 2 511 champs S25 correspondent. Les quatre contacts physiques historiques restent vérifiés.

Contrôles à suivre sur le commit de fusion de branche, puis sur la PR. Les workflows retained et Campaign 13 vérifient les témoins, les archives et le rendu. [La campagne ordinaire](../../../../.github/workflows/sic-lot2-ordinary.yml) compare dix groupes de durées équilibrées aux 22 reçus F, sans changer les budgets. Capturer le premier écart, son champ, sa décision et son texte avant toute correction. Contrôler les jobs de la PR avant intégration. Publication en attente.

## Synchronisation avec le site 386

Branche `codex/sic-clarity-lot-2` à `49668af600cc272f12e136408b29dcf60ba7d480`. Main `e11361eafc109901e2beeaf1a0eb017d51dd500e` et source Sites `be78ed74f181f6800e68a27e92f0f312c7121a83` ont exactement l’arbre `fb4b3e7485ac0b1e86b19e0d202d0d38e363afae`. Ancêtre commun `a892ea9f`, avance 103, retard 152. Les runs 48825834019 et 48825834068 réussissent sur l’ancienne source uniquement.

- 48825813211, job 150126578612. Les 28 tests passent, puis la reconstruction de l’index échoue au contrôle du diff. Première différence dans review-scope.json, empreinte attendue dbc9f6ff, valeur obsolète 1bcec941. Deux sources scope obsolètes ont produit 148 et 65 diagnostics en excès. Comparer les décisions, textes et empreintes F et G avant de reconstruire.
- 48825813068, job 150126577362. Premier écart SS01 A3 Check, absent dans la projection du journal S17 et signé 742f6bb7 dans les deux parents. Conserver les contrôles physiques S17 de CASC et SC25. Vérifier les 837 actions de SS01 et SS05 avec les décisions et le journal S25, puis les 11 témoins Chromium.
- Les deux ensembles de changements de signatures sont disjoints. Reconstituer à l’octet les parents C13 et main. Le registre attendu est `c9a8c84628be0a713ecfc1f14858a392e160246ab8e360c5efc62b974070ad2f`, 24 827 signatures sur 90 jeux, dont 10 369 C13 et 14 458 hors lot. Aucune mise en blanc par défaut.
- [SS07](delivery/ss07.json) et [contrôle reproductible](delivery/ss07-shared.py). Archives 16539490157 (48811220422) et 16537583499 (48811631160). Les 219 Check partagés ont les mêmes prédictions, commandes, captures et textes. Les producteurs conservent des faits distincts et 23 critères diffèrent dès A39. Conserver les certificats routeLeg du producteur C13. La PR #325 est indépendante.

Prochain contrôle sur le code combiné après résolution des 15 conflits. Vérifier les registres, les budgets, la continuité et les textes et liens du panneau ordinaire des 22 jeux en Chromium. Fusionner après validation, reconstruire depuis main intégré et contrôler COLM A56 et BP35 A311 à l’adresse privée existante. C14 reste en attente.

---

# SIC · Lot 2 · Campagne 13 close

Branche `codex/sic-clarity-lot-2`. Production qualifiée `86ccbcaecc033e0f0b6e39c5392a7e007c2fc254`. Main inclus `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Yannick a demandé l’intégration du lot 2 complet à main et la livraison sur le site existant. Vérifier les deux têtes et la version effectivement déployée avant C14.

[Bilan et 22 notes](campaign-13/BILAN.md) · [Cinq axes et versions](campaign-13/checks/notes.json) · [55 gestes avant et après](campaign-13/LECTURE.md) · [Qualification](campaign-13/checks/qualification.json) · [Reproduction](campaign-13/INTEGRATION.md) · [C12](campaign-12/BILAN.md)

## Intégration de main après la clôture

La [PR 324](https://github.com/yannick-fontan-1981/sra-playground/pull/324) inclut aussi main `a892ea9f7bde40ee8f3b8d13615660591a5d0441` (lot 3). Le registre combiné contient 24 301 signatures pour 86 jeux, dont 10 369 du lot 2 et 13 932 hors lot. Les deux registres parents sont vérifiés par empreinte. Une première simulation perdait 61 correspondances sur COLM, M0R0 et RECR. La distinction des teintes à l’écran et du contour des objets rétablit les 11 664 champs de C13 sur les traces archivées. Pour la validation de la source intégrée et son rendu Chromium, consulter les contrôles de la PR.

## Résultat

Les 53 gestes décisifs à deux champs orange, COLM A56 et BP35 A311 ont chacun trois blancs. Les six séries ajoutent 48 Why, 17 Check et 45 Observed. Les 10 259 admissions du lot et les 11 336 signatures externes sont préservées. Sur 11 664 champs, 10 369 sont blancs et 1 295 restent orange. Les 130 relectures concernent huit jeux. Les quatorze autres gardent leur dernière version.

[UPST](campaign-13/passage.md) · [COLM et BP35](campaign-13/gravity-pair.md) · [SS07 et CWSE](campaign-13/transfer-probe.md) · [M0R0 et CGWL](campaign-13/object-route.md) · [COMB](campaign-13/outline.md)

## Reçus à réutiliser

Campagne 48811220422, rendu 16539490157 et témoins 16536437542. Conservation 48811219843, archive 16536573052. Construction depuis la production 48813934830, archive 16537243852. Rapprochement 48815409547, archive 16536854830. Les 633 tests et 28 contrôles historiques réussissent. Les [dix archives natives](campaign-4/sources.json) sont inchangées. Le SHA-256 de `reviews-c13.json.gz` est `a3864a3fed2fde85d2119a9c88d22933029ad82023239bfcb97e833ba8b5444b`.

## Départ C14

La [liste des 318 décisions](campaign-13/checks/proofs.json) contient 232 Observed, 74 Why et 12 Check à relire. Commencer par CGWL A25, où la charge rejoint le bord, puis UPST A22 et A48. Conserver A26 et A43 comme témoins. Reprendre les [155 propositions complémentaires](campaign-13/checks/candidate-fields.json) et [235 absences](campaign-13/checks/candidate-absence.json) avant de modifier les lecteurs. Pour les instantanés de campagne, appliquer `twelfthRegistry` avant `eleventhRegistry`. Si de nouveaux lots sont arrivés sur main, comparer les signatures avant toute reconstruction.

Travailler par petites séries avec tests, reprise et push après chaque série validée. Contrôler séparément Why, Check et Observed, les 10 369 admissions, les 22 notes et leurs cinq axes. Qualifier puis synchroniser et vérifier le registre et le rendu combinés.
