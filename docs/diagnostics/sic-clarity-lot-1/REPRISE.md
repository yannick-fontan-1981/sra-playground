# Lot 1 · Résumé ordinaire

**Livraison #321 terminée.** [Bilan de livraison vérifié](#bilan-de-livraison-vérifié) avec les 21 victoires sur le site et les 63 lignes contrôlées. Les étapes intermédiaires ci-dessous retracent le travail déjà réalisé.

## Historique de reprise

[PR 321](https://github.com/yannick-fontan-1981/sra-playground/pull/321), branche `codex/sic-clarity-lot-1`. C10 896fcb059a5b87857af369eb8b44da7099c21717, [revue](campaign-10/BILAN-21.md) sur 2a34ae3d8807745c662b56210017210ca002c83f, run 48788148139 avec 8 succès. Main initial 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 à [929 blancs](main-1e48ce6c.json), C10 à 1 146. Les 47 révisions ne valent pas admission.

Pilote DC22 48818700931, archive 16542980154, trois liens et deux comparaisons. Première qualification fee5da3b, run 48820703949, 278 tests et 26 témoins. SS04 en budget ordinaire, reset A130, trois champs et retour à A120 validés par 48824648955 (16543359239). Les [45 rapprochements](ordinary-pairs.json) complètent 5 428 signatures. [6 619 composés](ordinary-admissions.json), [5 042 replis](ordinary-unresolved.json) à contrôler sur les 21 parties.

Production combinée 6155eb0f8cbd2594f2061506d619496a7efa76b4 avec main a892ea9f7bde40ee8f3b8d13615660591a5d0441 (#322). Site v383, source 2479a83d248be1dd76cfdb5ea41ec118a3efef4d identique à ce main avant livraison. [Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651) en cours. Contrôles 16546340173, 957 champs protégés identiques, seul le test historique ESCT attend encore l’empreinte de choice-rationale.ts avant #322. Le test corrigé exige les empreintes des fichiers réels et le catalogue G complet. Les 118 gestes dont 20 escortes et les contrôles négatifs passent en local. Ce changement ne touche aucun fichier livré.

Comparer les 21 rapports au SHA de production, vérifier les contrôles de PR et le contrôle corrigé, fusionner puis publier. Contrôle local utile avec `node scripts/verify-sic-integration-retained.mjs && node --test tests/sic-esct-g-escort-admission.test.mjs`.

## Livraison #321 · 11 décembre 2026

Têtes relues avant intervention, `e96c3b360b742037a0c8cc9ae4d1cbabbbb4273d` et `a892ea9f7bde40ee8f3b8d13615660591a5d0441`. Fusion de contrôle `cfa0d0d1e8f73ce9179dea589a31ff66e2f43d87`. [Continuité 30/30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826954917) et [ESCT corrigé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826944809) réussis.

[Strict 48826954902](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826954902), archive 16548111051. Seul WA30 s’arrête au L9 après A608 (P02, 50 497 ms), 61 gestes sur 80, à 51 001 ms pour 51 000. Huit préfixes publics identiques à 48820710078 et 48815814852, 547 gestes. L8 coûte 83 730 ms contre 63 743 sur le lot 2 (48825834019). Le L9 réussi de 48820710078 coûte 44 990 ms pour 66 gestes. Vérifier le coût du même trajet sans modifier les limites, le chronomètre ou les conditions d’arrivée. Ne pas relancer seulement l’agrégateur.

Les neuf groupes Chromium 48825689651 sur 6155eb0f ont réussi. Agrégation initiale ignorée après le contrôle ESCT depuis corrigé. Rapprochement indépendant des 63 canaux des 21 rapports, 136 niveaux, 3 886 gestes et un reset, 6 619 composés et 5 042 orange RGB(232,149,56), aucun absent. Les 597 variations de texte par rapport à C10 interdisent de recopier sa note. Empreinte SHA-256 de la liste index et JS `18fdfade0b9ce56932378d9ca05fa6b7d32d46dc68b0dca9012d93d5ef2371ff`. Conserver le lien A130→A120 de SS04 et les deux sens A195↔196 de DC22. À faire ensuite, vérifier les contrôles sur le dernier candidat, fusionner, comparer l’arbre et le build à livrer, puis contrôler le site privé en partant du L1.

## Qualification du candidat df430b7a

Branche de livraison `codex/sic-clarity-lot-1-delivery-321`, séparée de la PR pour ne pas interrompre les contrôles de la tête `df430b7a2d4efab07e846cc1728a352e199c8108`. Le commit documentaire du candidat ne modifie aucun octet de production, aucune limite et aucun garde. La fusion de test sur a892ea9f est `fc064febf68d19410e834e5764d9ef8ee1835947`. Le [strict 48864629611](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864629611) reproduit le trajet complet de WA30 depuis le L1 sur un nouveau runner, 26, 59, 76, 48, 113, 48, 42, 135 puis 66 commandes, soit 613. Reçu 16564852930 à comparer à 16545623659. La variabilité du temps d’exécution est l’hypothèse la mieux étayée. Aucune accélération durable du moteur n’est revendiquée. [Continuité 48864629603](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864629603).

[Reconstruction et agrégation 48865290503](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48865290503) sur la branche de livraison à `88db5268f97e3addb6579346ca87dbdd019b743d`. Les 9 archives originales sont authentifiées par SHA-256. L’audit existant sur leur SHA d’origine donne exactement les 63 compteurs des reçus, 0 absent. Durée murale des groupes Chromium 1 682,242 s, somme des rejeux 2 705,906 s, pic de 6. [Agrégat 16565506416](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48865290503/artifacts/16565506416). [Build 16564518145](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48865290503/artifacts/16564518145) depuis df430b7a, arbre `8692a0714823da805a7aac17c886c6ed7242fb37`, liste d’empreintes identique aux neuf groupes.

### Témoins du résumé ordinaire sur le build qualifié

- DC22 L5, six champs composés. À A195, la pince change de forme, la pièce et le curseur restent immobiles. La prise reste à prouver. À A196, la pièce et l’outil glissent ensemble de quatre pixels vers la gauche et le curseur reste en (33,35). Liens 197→196, 196→195 et 195→196, double comparaison des plateaux. L’après A195 et l’avant A196 ont l’empreinte `7d116d03fffe8300435d2c930a4499ca802eec80a0193c6f41e8e7afccf3d5f0`.
- SS04 L4, le geste Right perdu à A130 garde deux champs orange et un résultat composé. Le reset autonome qui suit a ses trois champs composés, 589 actions restantes et aucun undo possible. Le retour et l’état initial avant A120 ont l’empreinte `32e94c3ea8519595a936b9de0bc2a8cbecade5b21c2dce8f387c74c2f1343053`. A131 reste distincte.
- Les chiffres du tableau concernent le rendu Chromium du build. Seule C10 a été notée.

| Jeu | C10 / 5 | Composés | Orange |
|---|---:|---:|---:|
| CD82 | 4,7 | 151 | 182 |
| DC22 | 4,8 | 1509 | 381 |
| ETAG | 4,7 | 690 | 132 |
| EVAS | 4,8 | 40 | 218 |
| FITE | 4,7 | 71 | 121 |
| FUIT | 4,7 | 294 | 276 |
| G50T | 4,8 | 284 | 619 |
| GIGO | 4,7 | 27 | 183 |
| GORI | 4,7 | 99 | 39 |
| HOLE | 4,7 | 182 | 52 |
| ISOS | 4,7 | 11 | 88 |
| KEYD | 4,8 | 209 | 250 |
| KLOT | 4,7 | 262 | 38 |
| REGN | 4,8 | 35 | 361 |
| SB26 | 4,8 | 223 | 149 |
| SP80 | 4,7 | 234 | 96 |
| SS03 | 4,8 | 1285 | 188 |
| SS04 | 4,7 | 466 | 866 |
| SWCH | 4,7 | 214 | 380 |
| THER | 4,8 | 82 | 59 |
| TU93 | 4,8 | 251 | 364 |
| **Total** | | **6 619** | **5 042** |

Attendre les deux agrégats verts, revérifier les deux têtes et fusionner. Reconstruire sur le SHA d’intégration. V383 privée, source `2479a83d248be1dd76cfdb5ea41ec118a3efef4d`, arbre local vérifié `c383b867b24c9718ffa47d3c49a5418613d0c203`. L’environnement local a perdu sa connexion après l’ouverture du Site. La publication et les vérifications en ligne restent distinctes des contrôles de build.

## Fusion vérifiée, publication à suivre

[PR #321 fusionnée](https://github.com/yannick-fontan-1981/sra-playground/pull/321) sur [main a1be1762](https://github.com/yannick-fontan-1981/sra-playground/commit/a1be176212b7fc47d7d425cd2539c24f53f5b798) à `a1be176212b7fc47d7d425cd2539c24f53f5b798`. Parents attendus a892ea9f et df430b7a. Les 30 tâches de continuité 48864629603 et les 11 tâches strictes 48864629611 (archive 16565745728) sont vertes. La comparaison des reçus 16545623659 et 16564852930 vérifie les huit mêmes préfixes, deltas, nœuds, nombres d’appels et les mêmes commandes et familles pour A601–608. Les 16 coûts de reprise et d’avancement sur L1–8 étaient tous plus élevés dans le premier run. L8 passe de 83 730 à 64 741 ms, L9 atteint le score en 44 074 ms sur 51 000, marge de 6 926 ms. Aucun budget ni test de victoire modifié.

L’accès au dépôt du site a été rétabli. Son HEAD local et distant est bien 2479a83d, v383. Prochain contrôle sur la branche de livraison, reconstruction de l’arbre intégré, empreintes JS et transfert du différentiel depuis l’arbre de la v383. Publier avec les accès privés existants et vérifier sur [DC22](https://sra-playground.yannick-fontan.chatgpt.site/?game=DC22&runThrough=6#playground) et [SS04](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS04&runThrough=8#playground) depuis le niveau 1.

## V384 publiée · contrôles en ligne à réaliser

[Construction 48869616553](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869616553) sur `a1be176212b7fc47d7d425cd2539c24f53f5b798`, branche de livraison `077d09034021b2bce9c390be485c0e868d1e94ba`. Les deux parents sont ceux attendus. Le différentiel Git [16566649511](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869616553/artifacts/16566649511) part exactement de l’arbre c383b867 de la v383. [Build intégré 16566777467](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869616553/artifacts/16566777467) avec 512 fichiers vérifiés octet par octet dans l’archive avant envoi. SHA-256 de dist.sha256 `6671da1fe3574119bc94ac19753ef4d33c1c43cc18dfb817e05967905897ee18`. La liste des empreintes de l’index et des JS est identique à celle des 9 groupes Chromium. Limite de transfert Git résolue en recompressant les mêmes objets, sans retrancher de fichier.

[SRA Playground](https://sra-playground.yannick-fontan.chatgpt.site) v384, déploiement `appgdep_6b1c5ecbdd6c81918a31cabbabcc0c58` réussi. Source du Site locale puis distante `d0620526b675c305a87b4e9e7aef1ea3b2529738`, même arbre `8692a0714823da805a7aac17c886c6ed7242fb37` que le candidat et le main intégré. URL et politique d’accès identiques à la v383, propriétaire seul. Étape suivante, ouvrir les parties ordinaires en SIC depuis L1, contrôler les témoins et comparer les compteurs visibles aux reçus et aux rapports Chromium. Conserver les écarts éventuels sans changer les notes C10.

## Contrôle des reçus après publication

Le [strict de main](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869503579), archive 16566603431, a réussi les 11 tâches. WA30 atteint 9/9 en 613 commandes avec les neuf mêmes préfixes que la PR et 38 681 ms au L9, reçu 16566068758. Les 30 tâches ont réussi sur [la continuité de main](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869503658). [Contrôle Chromium du build publié](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48871544671) pour DC22 et SS04, en utilisant directement l’archive de production vérifiée du commit intégré, sans reconstruction. Le navigateur accédant au domaine privé a rencontré la demande de connexion Google du propriétaire.

### Détail des neuf archives de qualification vérifiées contre la livraison

Recomptage sur les lignes visibles, avec une paire composé/orange par colonne, zéro absent partout. Les 11 661 champs ont exactement un statut, chaque repli porte le style orange et la mention de texte préécrit. Les 13 empreintes de l’index et du JavaScript concordent avec l’archive envoyée. Les nombres de gestes par niveau excluent le reset autonome de SS04, qui ajoute trois champs. Les chemins sont ceux du résumé ordinaire depuis le L1.

| Jeu | Gestes par niveau | Why | Check | Observed | Archive |
|---|---|---:|---:|---:|---|
| CD82 | 9, 12, 22, 27, 19, 22 | 58/53 | 87/24 | 6/105 | [16544939141](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16544939141) |
| DC22 | 22, 44, 45, 76, 185, 258 | 559/71 | 562/68 | 388/242 | [16545877059](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16545877059) |
| ETAG | 7, 35, 40, 46, 66, 80 | 244/30 | 226/48 | 220/54 | [16546206072](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546206072) |
| EVAS | 3, 4, 13, 16, 27, 23 | 16/70 | 19/67 | 5/81 | [16547250062](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16547250062) |
| FITE | 12, 20, 6, 9, 10, 7 | 12/52 | 34/30 | 25/39 | [16548220317](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16548220317) |
| FUIT | 48, 18, 25, 47, 26, 26 | 16/174 | 141/49 | 137/53 | [16548220317](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16548220317) |
| G50T | 27, 32, 65, 32, 51, 50, 44 | 7/294 | 77/224 | 200/101 | [16545581669](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16545581669) |
| GIGO | 6, 9, 9, 13, 19, 14 | 7/63 | 18/52 | 2/68 | [16546711417](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546711417) |
| GORI | 2, 6, 7, 3, 25, 3 | 32/14 | 43/3 | 24/22 | [16546711417](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546711417) |
| HOLE | 5, 6, 10, 9, 21, 27 | 64/14 | 77/1 | 41/37 | [16546940572](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546940572) |
| ISOS | 3, 4, 5, 5, 7, 9 | 5/28 | 1/32 | 5/28 | [16547250062](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16547250062) |
| KEYD | 34, 6, 30, 26, 26, 31 | 2/151 | 89/64 | 118/35 | [16544939141](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16544939141) |
| KLOT | 14, 16, 17, 16, 18, 19 | 79/21 | 89/11 | 94/6 | [16546206072](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546206072) |
| REGN | 2, 7, 10, 59, 26, 28 | 2/130 | 19/113 | 14/118 | [16548220317](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16548220317) |
| SB26 | 9, 15, 15, 15, 17, 19, 17, 17 | 1/123 | 106/18 | 116/8 | [16546206072](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546206072) |
| SP80 | 8, 11, 10, 25, 21, 35 | 55/55 | 88/22 | 91/19 | [16545756487](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16545756487) |
| SS03 | 47, 27, 63, 40, 38, 56, 60, 160 | 371/120 | 444/47 | 470/21 | [16546711417](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546711417) |
| SS04 | 51, 54, 14, 47, 79, 35, 82, 81 | 30/414 | 61/383 | 375/69 | [16545756487](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16545756487) |
| SWCH | 25, 20, 30, 28, 48, 47 | 14/184 | 170/28 | 30/168 | [16547250062](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16547250062) |
| THER | 25, 3, 4, 4, 5, 6 | 23/24 | 35/12 | 24/23 | [16544939141](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16544939141) |
| TU93 | 30, 15, 19, 20, 29, 28, 14, 21, 29 | 91/114 | 134/71 | 26/179 | [16546940572](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651/artifacts/16546940572) |

## Résultats Chromium sur l’archive v384

[Deux succès sur 48871544671](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48871544671). Le contrôle part du commit d’intégration, télécharge la distribution 16566777467 et vérifie les 512 fichiers avant et après les deux sessions. Chromium 141 ouvre l’entrée ordinaire du build dans le runner depuis L1 en mode SIC, sans viewer de campagne. Les 19 autres jeux réutilisent les rapports des neuf groupes avec index et JS identiques.

- [DC22, archive 16567849929](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48871544671/artifacts/16567849929). VICTORY, 6 niveaux en 630 gestes. Les 1 890 champs concordent. [A195](delivery-384/DC22-195.png) se termine par « The grip remains unconfirmed. » L’encadré technique en bas porte encore « carried support effect observed », qui peut prêter à confusion. [A196](delivery-384/DC22-196.png) conclut « This shared movement confirms the grip. » Les six champs sont composés, les trois liens et les deux paires de plateaux sont conformes. Seul le bord inférieur de la capture A195 varie sur une ligne de pixels, sans différence de texte, de statut ou de plateau.
- [SS04, archive 16567988173](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48871544671/artifacts/16567988173). VICTORY, 8 niveaux en 443 gestes et un reset. Les 1 332 champs concordent. [Reset après A130](delivery-384/SS04-reset.png) avec les trois champs composés, le lien vers A120 et les plateaux vérifiés. La capture est identique à celle de qualification.
- [Reçus compacts](delivery-384/receipts.json). La version hébergée est confirmée par le service de publication. La page privée a demandé une authentification Google. Aucun accès élargi. Reprendre dans le navigateur authentifié avec les deux liens ci-dessus et confirmer le résumé sur le domaine privé. Ne pas confondre ces contrôles avec une notation du rendu livré.

## Vérification sur le domaine privé ouverte

La session propriétaire est désormais ouverte. Accès et version contrôlés à nouveau, v384 sur main a1be1762. DC22 et SS04 ont démarré depuis le L1 en SIC avec les liens runThrough. Poursuivre la lecture directe des champs, des preuves et des compteurs sur l’URL hébergée. Pour les 21 jeux, utiliser les cibles des rapports : DC22, CD82, ETAG, EVAS, FITE, FUIT, GIGO, GORI, HOLE, ISOS, KEYD, KLOT, REGN, SP80, SWCH et THER ont 6 niveaux, G50T en a 7, SB26, SS03 et SS04 en ont 8 et TU93 en a 9. Vérifier l’arrivée depuis L1 et les commandes avant d’ouvrir Objectives, Summary.

## Premières observations sur le site

Les 21 compteurs Why, Check et Observed des sept premiers résumés lus sur le domaine privé (SS04, THER, ISOS, FUIT, HOLE, GORI et KLOT) concordent, 1 396 composés, 1 418 orange et 0 absent. SS04 a gagné en 443 actions, niveau 4 après Right à A130. Les trois champs du reset apparaissent en blanc, le tableau de récupération montre la disposition rétablie, le clic A120 ouvre « Action 120 · Up ». Les deux premiers champs du geste perdu restent orange. La note provisoire affichée correspond à F et ne peut servir à noter le résumé livré.

Pendant les parcours, [#326](https://github.com/yannick-fontan-1981/sra-playground/pull/326) a intégré PRSM, main `7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6`, descendant de la fusion #321. Le site est passé à la v385, source `a1f943ad21608134999014bb5728e04099567b76`. Conserver cette publication plus récente. Plusieurs onglets ont été interrompus avec la charge du navigateur, y compris DC22 au L4. Repartir depuis le L1 et ne compter que les parcours avec victoire et tableau complet.

## Lecture directe de DC22 et point à douze jeux

Sur [DC22 depuis le L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=DC22&runThrough=5#playground), SIC a terminé le L5 en 372 actions cumulées. Dans Current decision → Resolution summary → Full timeline, les trois champs à A195 et les trois à A196 ont le statut composé qualifié. A195 explique l’alignement et le test de fermeture, avec une pièce et un curseur immobiles (« The grip remains unconfirmed. »). A196 teste le suivi de la pièce, puis décrit le déplacement commun de quatre pixels vers la gauche, curseur fixe en (33, 35), et conclut « This shared movement confirms the grip. » Les boutons ont bien donné le focus à A196 depuis A197, à A195 depuis A196 puis à A196 depuis A195. L’ouverture du comparatif montre Before et After.

Avec CD82, KEYD, SP80, GIGO et ETAG, 12 jeux terminés et 36 lignes Why, Check et Observed relues sur le domaine privé correspondent au décompte de référence, soit 2 707 composés et 2 261 orange. Main reste à 7a2ff595, v385, révision des accès 3. Pour la suite, achever REGN et le L6 de DC22 dans cette session, puis contrôler SWCH, SS03, TU93, SB26, EVAS, FITE et G50T depuis le L1. Ne pas additionner de parcours partiels.

## Quinze jeux rapprochés sur le domaine privé

DC22 a gagné dans la même session, en 630 actions. Le navigateur a d’abord conservé les compteurs de 372 actions pendant « Resolution summary updates pending ». Attendre la disparition de cet état et lire la couverture de 630 actions. Why 559/71, Check 562/68 et Observed 388/242, soit 1 509 composés et 381 orange, aucun absent. REGN a gagné en 132 actions (35/361), SWCH en 198 (214/380). Sur les 45 lignes de ces quinze jeux, 4 465 composés et 3 383 orange, aucun écart. Prochain contrôle groupé sur les six restants, SS03, TU93, SB26, EVAS, FITE et G50T.

## Contrôle des dix-huit premières victoires en ligne

SS03 (491 actions, 1 285/188), TU93 (205, 251/364) et SB26 (124, 223/149) ont gagné avec les trois compteurs attendus. Les 54 lignes lues sur 18 jeux donnent 6 224 composés et 4 084 orange, zéro absent. Les six champs de DC22 ont toujours la couleur calculée rgb(227, 225, 223) après la victoire et les deux volets de comparaison ont bien des vues Before et After.

Prochaine vérification sur le domaine privé, terminer EVAS, FITE et G50T, puis comparer les 63 lignes de couverture et relire la version courante. Aucune autre publication nécessaire pour #321.

## Dernier parcours à contrôler

EVAS a gagné en 86 actions, 40 composés et 218 orange. FITE a gagné en 64 actions, 71 composés et 121 orange. Les 60 lignes observées donnent 6 335 composés et 4 423 orange. G50T a redémarré au L1 en SIC. Vérifier la victoire au L7, les 301 actions et les trois lignes avant de clore. Dernières références relues, #321 fusionnée à a1be1762, main 7a2ff595 et v385 privée.

## Bilan de livraison vérifié

La [PR #321](https://github.com/yannick-fontan-1981/sra-playground/pull/321) a été fusionnée sur [main a1be176212b7fc47d7d425cd2539c24f53f5b798](https://github.com/yannick-fontan-1981/sra-playground/commit/a1be176212b7fc47d7d425cd2539c24f53f5b798). Après la fusion, [30/30 en continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869503658) et [11/11 au contrôle strict](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869503579). WA30 L9 termine en 38 681 ms sur 51 000, après 44 074 ms sur le candidat. La variabilité temporelle reste à surveiller, sans modification du moteur ni des budgets.

La v384 issue de ce commit a été publiée sur le site privé existant. La [PR #326](https://github.com/yannick-fontan-1981/sra-playground/pull/326) a ensuite ajouté PRSM. À la clôture, main est à `7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6`, la v385 est servie depuis `a1f943ad21608134999014bb5728e04099567b76` et la révision d’accès reste 3. Les sessions sur le domaine privé couvrent les deux versions successives. La qualification de la v384 s’appuie sur les empreintes des neuf groupes Chromium et sur le rejeu de DC22 et SS04 depuis l’archive intégrée. Aucun retour à une version antérieure.

### Résultats lus sur le site

Dans chaque jeu, départ en SIC au L1, victoire confirmée, puis lecture du tableau Session explanation coverage du Resolution summary ordinaire après actualisation. Seuls les parcours complets sont retenus. Le dernier, G50T, a gagné au L7 en 301 actions. Les 63 lignes correspondent aux reçus jusque dans la répartition par champ. Les colonnes Why, Check et Observed indiquent les nombres composés/orange. Aucun champ absent. Les liens lancent les parties, la position dans la chronologie se choisit après exécution.

| Jeu | C10 / 5 | Niveaux | Actions | Why | Check | Observed | Composés | Orange |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [CD82](https://sra-playground.yannick-fontan.chatgpt.site/?game=CD82&runThrough=6#playground) | 4,7 | 6 | 111 | 58/53 | 87/24 | 6/105 | 151 | 182 |
| [DC22](https://sra-playground.yannick-fontan.chatgpt.site/?game=DC22&runThrough=6#playground) | 4,8 | 6 | 630 | 559/71 | 562/68 | 388/242 | 1509 | 381 |
| [ETAG](https://sra-playground.yannick-fontan.chatgpt.site/?game=ETAG&runThrough=6#playground) | 4,7 | 6 | 274 | 244/30 | 226/48 | 220/54 | 690 | 132 |
| [EVAS](https://sra-playground.yannick-fontan.chatgpt.site/?game=EVAS&runThrough=6#playground) | 4,8 | 6 | 86 | 16/70 | 19/67 | 5/81 | 40 | 218 |
| [FITE](https://sra-playground.yannick-fontan.chatgpt.site/?game=FITE&runThrough=6#playground) | 4,7 | 6 | 64 | 12/52 | 34/30 | 25/39 | 71 | 121 |
| [FUIT](https://sra-playground.yannick-fontan.chatgpt.site/?game=FUIT&runThrough=6#playground) | 4,7 | 6 | 190 | 16/174 | 141/49 | 137/53 | 294 | 276 |
| [G50T](https://sra-playground.yannick-fontan.chatgpt.site/?game=G50T&runThrough=7#playground) | 4,8 | 7 | 301 | 7/294 | 77/224 | 200/101 | 284 | 619 |
| [GIGO](https://sra-playground.yannick-fontan.chatgpt.site/?game=GIGO&runThrough=6#playground) | 4,7 | 6 | 70 | 7/63 | 18/52 | 2/68 | 27 | 183 |
| [GORI](https://sra-playground.yannick-fontan.chatgpt.site/?game=GORI&runThrough=6#playground) | 4,7 | 6 | 46 | 32/14 | 43/3 | 24/22 | 99 | 39 |
| [HOLE](https://sra-playground.yannick-fontan.chatgpt.site/?game=HOLE&runThrough=6#playground) | 4,7 | 6 | 78 | 64/14 | 77/1 | 41/37 | 182 | 52 |
| [ISOS](https://sra-playground.yannick-fontan.chatgpt.site/?game=ISOS&runThrough=6#playground) | 4,7 | 6 | 33 | 5/28 | 1/32 | 5/28 | 11 | 88 |
| [KEYD](https://sra-playground.yannick-fontan.chatgpt.site/?game=KEYD&runThrough=6#playground) | 4,8 | 6 | 153 | 2/151 | 89/64 | 118/35 | 209 | 250 |
| [KLOT](https://sra-playground.yannick-fontan.chatgpt.site/?game=KLOT&runThrough=6#playground) | 4,7 | 6 | 100 | 79/21 | 89/11 | 94/6 | 262 | 38 |
| [REGN](https://sra-playground.yannick-fontan.chatgpt.site/?game=REGN&runThrough=6#playground) | 4,8 | 6 | 132 | 2/130 | 19/113 | 14/118 | 35 | 361 |
| [SB26](https://sra-playground.yannick-fontan.chatgpt.site/?game=SB26&runThrough=8#playground) | 4,8 | 8 | 124 | 1/123 | 106/18 | 116/8 | 223 | 149 |
| [SP80](https://sra-playground.yannick-fontan.chatgpt.site/?game=SP80&runThrough=6#playground) | 4,7 | 6 | 110 | 55/55 | 88/22 | 91/19 | 234 | 96 |
| [SS03](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS03&runThrough=8#playground) | 4,8 | 8 | 491 | 371/120 | 444/47 | 470/21 | 1285 | 188 |
| [SS04](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS04&runThrough=8#playground) | 4,7 | 8 | 443 | 30/414 | 61/383 | 375/69 | 466 | 866 |
| [SWCH](https://sra-playground.yannick-fontan.chatgpt.site/?game=SWCH&runThrough=6#playground) | 4,7 | 6 | 198 | 14/184 | 170/28 | 30/168 | 214 | 380 |
| [THER](https://sra-playground.yannick-fontan.chatgpt.site/?game=THER&runThrough=6#playground) | 4,8 | 6 | 47 | 23/24 | 35/12 | 24/23 | 82 | 59 |
| [TU93](https://sra-playground.yannick-fontan.chatgpt.site/?game=TU93&runThrough=9#playground) | 4,8 | 9 | 205 | 91/114 | 134/71 | 26/179 | 251 | 364 |
| **Total** | **4,74** (moyenne C10) | **136** | **3 886** | **1 688/2 199** | **2 520/1 367** | **2 411/1 476** | **6 619** | **5 042** |

Les 3 886 actions et la récupération autonome de SS04 donnent 3 887 triplets, soit 11 661 champs. Les 5 042 formulations préécrites restent orange. La [revue C10](campaign-10/BILAN-21.md) note son propre corpus. Le bandeau provisoire « candidate F » affiché par le site est un repère historique. Le résumé livré n’a pas reçu de note.

### Deux contrôles à reproduire

- [DC22 jusqu’au niveau 5](https://sra-playground.yannick-fontan.chatgpt.site/?game=DC22&runThrough=5#playground). Choisir Current decision → Resolution summary → Level 5 → Full timeline → 195. [A195](delivery-384/DC22-195.png) laisse la prise incertaine. [A196](delivery-384/DC22-196.png) la confirme par le déplacement conjoint vers la gauche. Les deux comparatifs s’ouvrent et les renvois 197→196, 196→195 et 195→196 ciblent bien les gestes annoncés. La légende technique à A195 reste à clarifier lors d’une future revue.
- [SS04](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS04&runThrough=8#playground), niveau 4, A130. Le [reset autonome](delivery-384/SS04-reset.png) explique la perte sans annulation, vérifie le rétablissement du plateau et constate le retour à l’état initial avant A120. Le lien amène à « Action 120 · Up ». La commande Right qui précède le reset garde ses deux premiers champs orange. [Captures et reçus](delivery-384/receipts.json).

### Suite

Livraison terminée. Conserver la publication la plus récente et ces preuves. Pour une éventuelle campagne ultérieure, repartir du main courant, maintenir les deux témoins et réévaluer le rendu ordinaire avant de lui attribuer une note.

## Campagne 11 · ISOS et GIGO

Synchronisation de la branche documentaire 2254becf avec main 405f7fb9a28a0383ff344d6c6210d88adfc98b79. Départ vérifié sur la v390 privée, source fb4887dedcbdcac4ee15caa81985ccb423637e5d, révision d’accès 3. Preuves v384 conservées. Prochaine étape, mesurer les trois champs sur les 103 décisions depuis L1, puis revoir les familles dominantes. Aucun résultat C11 acquis à ce stade.

Contrôle initial sur le moteur de 405f7fb9. Le contrôle ciblé ouvre les deux sessions Chromium sans paramètre de revue et conserve les chronologies, les palettes, les verdicts et les comptes par champ. Les tests communs restent séparés.

[Mesure initiale Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49001422296) sur cea63b542d49cabcb58360c6190185845c64d365 (production inchangée). Victoires ISOS 33 et GIGO 70. Orange Why/Check/Observed, ISOS 28/32/28 et GIGO 63/54/70. Écart historique GIGO +0/+2/+2, soit 275 en tout. Les assertions C10 signalent cet écart. Deux tests d'anciennes grammaires input échouent également avant tout changement de production. Qualification des nouvelles phrases en cours, registre additif vide, sans nouvelle admission.

[Propositions contrôlées](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002171163) sur 3f47927e. TypeScript et transferts de forme validés. ISOS 24/29/25 et GIGO 61/52/62 clauses supplémentaires proposées, comparées aux dossiers avant/retour dans l’ordre. Tentative de qualification Chromium avec ces seules empreintes. Les 4 anciens champs GIGO A25–26 concernent la vérification d'un aperçu, dont le producteur a changé. Les deux erreurs de grammaire input sur la base sont signalées distinctement, sans toucher aux assertions ni au moteur.

[PR #331](https://github.com/yannick-fontan-1981/sra-playground/pull/331). Source 1e98e07d643287863ee7743ad6dd42fdd2696c3c. Sur la première base, [30/30 en continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002484664) après relance des seuls téléchargements en erreur et [11/11 en strict](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002484637). Le contrôle de rapprochement doit aussi être reconnu sur le nouveau main après #329.

Le [rejeu du candidat](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002436287) et le [rejeu avec #329](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49007867791) coïncident pour les 309 champs, le texte, les couleurs et les 11 comparaisons. Arbre 0fb28498c9512eb4e607d177f7c407fa4e5cb09c avant le présent point documentaire, source 7271e91e65121ef433e1ff94d66870b32095aa19. Les 512 fichiers compilés ont été contrôlés par SHA-256. Réutiliser l’archive 16631560906 du second rejeu. Site v391 confirmé sur l’arbre GitHub de 180c8213941a24358a4680f39386bac57af3c449. Résultats Chromium avant publication, ISOS 89/10 (orange 4/3/3), GIGO 198/12 (orange 2/2/8). Deux anciens tests de grammaire input restent en échec sur les deux versions, sans perte supplémentaire constatée. Étape suivante, fusion et livraison après contrôle du nouveau rapprochement.

Actualisation C11 après la PR #332. [Continuité 30/30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49012827916) et [rejeux stricts 11/11](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49012827929) sur c5ecd323. Nouvelle combinaison avec le lot 5, main a89ff0b3177bc2a110f6f2897311c7a4fb417103, [Chromium complet et archive](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49016107951) réussis, arbre cf1860581089223135591b537e363d480fba799f avant ce seul ajout documentaire. Admissions communes vérifiées. GitHub exige de répéter la réconciliation sur la base qui incorpore aussi #332. Aucune modification de production du lot 1 depuis 1e98e07d.

La PR #333 a intégré le transport des charges et la compatibilité des aperçus pendant la qualification de C11. Synchronisation avec a22b9f0d2ca7e84a5db92985772c2870cb44f06c dans le seul point de conflit, decision-reading.ts. Les deux chemins, les anciennes attestations et leurs priorités sont conservés. Rejouer les deux chronologies et contrôler le registre commun avant livraison. [Continuité 30/30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49016529818), [strict 11/11](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49016529787) et [archive combinée avec #332](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49016107951) sur la base précédente.

### Bilan final C11 · v393

[PR #331](https://github.com/yannick-fontan-1981/sra-playground/pull/331) fusionnée, tête 5ec54adf, main 45afe381865d14532afbfdd7e483c92ddfa65c22, source Sites eac4960d462eca75c7faf8fea94677e44e7d2cfd, arbre commun 0ae4ddad458646dff7c2ff486b2bc2520344332d. Voir [le bilan de livraison, les preuves et les limites](campaign-11/BILAN.md). Deux victoires Chromium sur le paquet publié, 253 champs convertis sur 275, aucun champ absent. Sur le domaine privé, les deux entrées et 40 fichiers ont été vérifiés après publication. Reste à reproduire les deux parcours directement dans le navigateur du domaine privé. Pour C12, EVAS seul après ce contrôle.

### C12 · EVAS seul · témoin ordinaire

Branche synchronisée à abf68d81 avec main d4ea40169ff5b5bba31714f8d91048ad0f0aa6f3. Le site a avancé à la v398 (f062fb4cf4c17b1a9814a6c83b1815f394f3b070). Reçus C11 et contrôles postfusion 49023270787 et 49023270804 vérifiés. Avant toute évolution du rendu, mesurer les 86 gestes depuis L1 dans Chromium, comparer les 258 champs à la référence 40/218 et vérifier les images. Périmètre envisagé, les attentes de mesure et les traversées synchronisées. A63 doit distinguer l'image initiale des intervalles de déplacement.

### C12 · Candidat temporel et réconciliation des admissions

Le témoin [49061305550](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061305550), archive 16654124804, et le domaine privé v398 donnent 6 niveaux, 86 gestes et 70/67/81 replis. Sur cette même version privée, ISOS et GIGO ont gagné en 33 et 70 gestes avec 89/10 et 198/12. Les 462 renvois EVAS du témoin Chromium ont abouti. Les deux exécutions du témoin précèdent tout changement du rendu.

Le build de d4ea4016 écartait les 298 variantes du registre commun, ajoutant deux échecs de récupération aux deux tests input historiques. Vérification des empreintes des cinq producteurs et des quatre catalogues actifs. Identité binaire du registre navigateur 838d5d8b après recompilation et contrôle de 957 champs, dont cinq resets. Les protections de C11 restent actives. La qualification doit retrouver 179 phrases distinctes de leur repli dans la chronologie L1–6, 219 composés et 39 replis. Lancer admissions communes, continuité et strict sur ce candidat avant toute fusion.

### C12 · Dernier contrôle des sources partagées

Candidat de production 29f0ecc3078ddf8d5fc2dddc1cb41de745a28bc1, PR #341. Les 179 signatures et les 39 refus sont reproduits en local. L’essai isolé du catalogue G a aussi révélé un écart antérieur sur resolution-language-en.ts, déjà présent dans le catalogue de production. Le contrôle compare désormais les cinq producteurs modifiés depuis G avec les octets effectivement lus. Tous les termes et décisions du catalogue restent comparés au gel G. Test ESCT isolé vert. Refaire la qualification du paquet final après cet ajustement de test, sans modification applicative.

### C12 · Rapprochement P13

La PR #338 a livré HANO pendant la qualification. Contrôler l’arbre de fusion sans conflit avec 86d01759, les catalogues du lot 4 et les 179 propositions, sans rejouer HANO. Le parcours Chromium 49063375984 sur f5af6c0c donne 219 composés, 39 orange, 56 comparaisons et 504 liens. Recontrôler le paquet combiné sur le domaine privé.

### C12 · Exigence de la base actualisée

Le candidat f5af6c0c est vert en [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49063379885) et [strict](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49063379877). GitHub exige aussi la vérification du rapprochement sur la nouvelle base, depuis la livraison de la PR #338. Intégrer 86d017595074beaf93dee3e555c12a16639c9ad1, en conservant ses 180 admissions HANO et les 179 signatures EVAS recalculées sur l’arbre combiné fc38b0d0d6efea2f1dd37cccb95b960bcfbbe986. La seule différence supplémentaire est ce point de reprise. Reprendre la PR #341, sans écrasement du site v399.

### C12 · Intégration des contacts du lot 2

La PR #339 a intégré 35 retours de contact supplémentaires sur d1d623beb6d42fd407e46dc4c655a24e5fe2fdc1. Fusion des deux lecteurs dans decision-reading.ts sans conflit. Le contact ordered_contact conserve sa branche dédiée, les lectures temporelles restent réservées aux décisions lit-route. Rejouer Chromium sur la source commune avec les 179 signatures inchangées et les contrôles des quatre catalogues avant de publier.

### C12 · Livraison et vérification directe

[PR #341](https://github.com/yannick-fontan-1981/sra-playground/pull/341) intégrée dans d6afd73d8bf48a63f8d5073f11db4c74e11eb332 après #338 et #339. Source Sites v401 5f7259cf31437ff830a35265fb4c9160bd074096, arbre commun 15c9f65adf272460d52e83291208ee72c39e65f6. Couverture du résumé, couleurs et textes contrôlés sur le [domaine privé](https://sra-playground.yannick-fontan.chatgpt.site/?game=EVAS&runThrough=6#playground). Les [preuves](campaign-12/served.json) concordent avec [Chromium](campaign-12/EVAS-browser.json). La qualification avant fusion est complète. Les rejeux stricts postfusion 49070436897 sont terminés. Suivre la réconciliation de 49070436867 sans relancer de partie.

### Bilan final C12 · EVAS

[Rapport et tableau des 21 jeux](campaign-12/BILAN.md) · [preuve sur le site privé](campaign-12/served.json) · [rejouer EVAS depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=EVAS&runThrough=6#playground).

[PR #341](https://github.com/yannick-fontan-1981/sra-playground/pull/341), tête qualifiée 9fd27bf75539b34b6dbcc46f05ec85aad390bcd4, intégrée sur main d6afd73d8bf48a63f8d5073f11db4c74e11eb332. Site privé v401, source 5f7259cf31437ff830a35265fb4c9160bd074096, arbre commun 15c9f65adf272460d52e83291208ee72c39e65f6. Les contrôles postfusion sont terminés avec succès, [continuité et réconciliation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49070436867) et [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49070436897).

[Chromium 49068928466](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49068928466), archive 16657253841, continuité 49068932473, strict 49068932559. WIN en SIC depuis L1 sur le domaine privé, 3 + 4 + 13 + 16 + 27 + 23 = 86 actions. Full timeline et couverture actualisée identiques sur les six niveaux. A63 distingue 60 intervalles et l’image 61. Sur 258 champs, 40 → 219 composés, 218 → 39 orange (10 Why, 4 Check, 25 Observed). 179 conversions, 82,11 %. Note ordinaire 4,5/5, distincte de C10 et de l’indication provisoire F. Lot mixte 7 047 composés et 4 614 orange sur 11 661. Les deux échecs historiques de grammaire input restent visibles. Les témoins DC22 L5 A195–196 et SS04 L4 reset A130 → A120 restent protégés. Les contrôles privés résiduels de C11 ont été achevés sur la v398.

Pour la prochaine reprise, vérifier les têtes distantes et la version publiée avant de synchroniser. C13 proposée sur REGN seul, sans mesure nouvelle dans cette campagne. Conserver les lecteurs de C11 et C12 ainsi que les livraisons concurrentes.


### C13 · REGN seul · témoin depuis L1

Branche synchronisée à 7fd5d0d6 sur main 49a59e1a (#347), v407 déployée, source 1f2e2f66. Les huit fichiers de livraison C12 sont conservés. Archive 16548220317 retrouvée, 132 gestes et 361 replis à confronter au navigateur ordinaire. Mesurer les six niveaux, classer les décisions et isoler les effets réellement prouvés avant toute modification de production. Les deux échecs input restent suivis par comparaison exacte. Voir [la demande de contrôle](campaign-13/request.json).

### C13 · Relecture des essais et transferts

Le témoin 9f45ac11 est lancé sous 49157043823. Le rapprochement des deux arbres de départ donne e474846fc01803c90612ba77665bd5e51a5b92d8. Les 361 textes historiques sont identiques au calcul ordinaire sur la preuve scellée. Les essais directs, les retours et les indicateurs produisent 276 propositions avant relecture. Aucune signature ajoutée. Contrôler la grammaire et la projection des décisions actuelles sur la même suite de retours, puis les refus et les signatures avant Chromium.

### C13 · Candidat et vérification navigateur

Le témoin actif de décision distingue 25 pertes historiques (18 Check et 7 Observed). Reconstruction des producteurs avec les mêmes faits, comparée à 130 décisions du moteur courant sur les retours publics. A83 et A84 n’ont pas de décision dans le reçu initial et ne sont pas signées. Les neuf tests des deux lecteurs passent, y compris le transfert sur deux scènes, la réfutation et la perte du suivi. Cible Chromium 301 signatures, 22/23/40 replis. La qualification doit confirmer les 132 gestes, les pages L4, les images, les liens et les compteurs. Le job de propositions 49158160591 a validé les types avant les derniers ajustements.

### C13 · PR #352 · rétablissement des admissions partagées

Le témoin Chromium 49157043823 (archive 16695087119) confirme WIN en 132 gestes et 386 replis, dont 25 pertes depuis v384. Le contrôle historique échoue sur cet écart et le registre commun perd les admissions de récupération après compilation. Sur la tête 26096fbb, le contrôle du registre doit encore échouer. Les sept producteurs ont évolué depuis #341. Les douze substitutions d’empreintes restaurent intégralement les quatre catalogues après inversion et le registre navigateur 838d5d8b. Les contrôles locaux valident 957 champs, les 132 champs du lot 3 et 21 tests protégés. Il ne reste que les deux échecs de grammaire identifiés par leur libellé. Nouvelle qualification sur l’arbre réconcilié, sans modification des lecteurs.

### C13 · Vérifier le retour public A18

Les passages 49158737757 et 49159111670 ont obtenu WIN et 110/22, 109/23 et 92/40 mais se sont arrêtés au contrôle visuel A18. Le second a validé les admissions communes et isolé exactement les deux échecs input. A18 affiche la première zone modifiée, les neuf pixels du rectangle [52,60,54,62] en coordonnées internes, et non la vignette inchangée du contrôle précédent. Vérifier le masque recalculé et les deux grilles du reçu scellé. Contrôler aussi A32 immobile et confronter chaque phrase à la mesure initiale et aux propositions. Aucune modification de production depuis aed14be2.

### C13 · Qualification et intégration de #350

La tête 5259c6d1 est qualifiée par Chromium 141 (49161205654, archive 16697365144). WIN depuis L1, 132 gestes, 311 champs composés et 85 orange, 564 liens suivis, 301 changements dont 25 réadmissions historiques. Les 11 tâches de rejeu strict 49161209991 passent. La fusion concurrente #350 avance main à b070125c21fde42742e332a56dfaf4891d00baa9. Ses 26 fichiers sont disjoints des 27 de la PR #352. Recompiler et vérifier le parcours sur cet ensemble avant livraison. Les contrôles de continuité et de rejeux du nouveau candidat feront foi.

### C13 · Publication v409 · contrôle privé en cours

PR #352 fusionnée au de98078520e6f097c1e9edcd7dafca1942df3e04 sur main après #350. Candidat 541bf7ef5f0c1d083e292a9677411e41ca8e88b4 contrôlé par Chromium 141, 49165010533 et archive 16698701053. Les 396 champs correspondent à 5259c6d1, couleurs et statuts compris. Les rejeux stricts 49165015816 et la continuité 49165015780 ont réussi. Publication privée v409 réussie avec accès identiques, source 704f0954f7236f99fcc628e645dec0eb3084f6a5, arbre e47357202961ce7c5b8679ce2febc29e06f10aa9 commun à la production et à GitHub. Vérifier sur le domaine privé le parcours de L1 à L6 et sa chronologie complète, puis contrôler les exécutions postfusion 49169753109 et 49169753087.

### C13 · Victoire sur le domaine privé

v409 vérifiée depuis L1 en SIC. Après interruption du premier onglet au niveau 3, le second parcours aboutit à VICTORY, 132 gestes et 6 niveaux, aucune récupération. Dans Full timeline, les six empreintes des 396 champs, y compris les couleurs calculées, correspondent à Chromium. Renvois testés A16→17, A16→12, A60→22, A47→7, A126→108 et A47→48. Images A18 et A47, dont la comparaison avec l’image 34. Consulter campaign-13/served.json et audit.json. Rejeux stricts postfusion 49169753087 réussis. Attendre le verdict global de la continuité 49169753109 avant de clore.

### C13 · Bilan final · REGN livré et vérifié

[Bilan et tableau du lot](campaign-13/BILAN.md) · [Relevé privé](campaign-13/served.json) · [Audit](campaign-13/audit.json). Candidat 541bf7ef5f0c1d083e292a9677411e41ca8e88b4, PR #352 intégrée à main au de98078520e6f097c1e9edcd7dafca1942df3e04, v409 privée publiée et vérifiée, source 704f0954f7236f99fcc628e645dec0eb3084f6a5, arbre commun e47357202961ce7c5b8679ce2febc29e06f10aa9. Chromium final 49165010533, archive 16698701053. Les contrôles de continuité et rejeux stricts ont réussi avant fusion (49165015780, 49165015816) et après fusion (49169753109, 49169753087). Les deux échecs de grammaire input restent identifiés, aucun nouvel échec du panel.

REGN depuis L1 en SIC, six niveaux, 132 actions. Témoin synchronisé 10/386, historique 35/361, résultat 311/85. Why 110/22, Check 109/23, Observed 92/40. Baisse de 301 sur 386 (77,98 %), dont 25 réadmissions. Gain historique 276 sur 361 (76,45 %). Note de lecture ordinaire REGN 4,5/5. C10 4,8/5 et estimation provisoire F 2,0/5 distinctes. ISOS 4,5, GIGO 4,6, EVAS 4,5. Bilan mixte 7 323 composés et 4 338 orange (37,20 %) sur 11 661. Les reçus et le bilan après publication restent sur la branche documentaire du lot. Aucun travail C14 engagé.
