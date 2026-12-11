# SIC — clarté du lot 1

## 10 décembre 2026 · Cinquième campagne

[Reprise](campaign-5/REPRISE.md) · [Bilan](campaign-5/BILAN-21.md) · [Contrôles](campaign-5/CONTROLES.md)

1. [DC22, SS03, G50T et REGN](campaign-5/serie-1.md). Comparaison sur les preuves de C4. Les décisions distinguent une fermeture d’une prise démontrée, une projection d’une pièce visible et un mouvement préparatoire de la traction.
2. [SS04, ETAG, TU93 et SWCH](campaign-5/serie-2.md). Le gel transversal confirme les 174 nouveaux champs. Le reset est une opération séparée.
3. [FUIT, FITE, GIGO et EVAS](campaign-5/series-3-5.md). 24 observations retenues. Les hypothèses de mouvement restent séparées du contact.
4. GORI, ISOS, KEYD, THER et HOLE. Huit observations retenues. GORI A13 maintient le lien avec l’obstacle.
5. CD82, KLOT, SP80 et SB26. Relecture des blancs, dont le rôle du geste précédent et la forme de la pièce à KLOT A14.
6. Comparaison des 21 sessions sur les mêmes preuves. Les lectures anciennes et le catalogue commun restent disponibles.

Le gel corrigé `0afd203e` conserve les 49 Check communs que la première tentative remplaçait. Le [run 48692838879](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692838879) et l’[artefact 16477732499](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692838879/artifacts/16477732499) confirment 396 tests, 11 230 blancs, 431 orange, 3 569 triplets, une note moyenne de 4,49 et les 256 résumés accessibles. Main reste à `1e48ce6c`, sans retard. Aucun changement publié. Prochain point de lecture de C6, G50T A29–33 puis A280.


## 10 décembre 2026 · Quatrième campagne

[Bilan des 21 jeux](campaign-4/BILAN-21.md) · [Contrôles](campaign-4/CONTROLES.md) · [Reprise](campaign-4/REPRISE.md) · [Intégration](../sic-clarity-integration/lot-1-campaign-4.md)

**10 789 champs blancs sur 11 661, soit 92,5 %.** 3 274 triplets entièrement blancs. Moyenne éditoriale de 4,37 sur 5, 21 jeux à 4 ou plus et trois à 4,5. La projection de revue reste distincte du résumé ordinaire. Le lot est à jour de main. Aucune publication.

- Série 1 · REGN +111, SS03 +84, FUIT +47. Le déplacement mesuré, la traction différée et les réponses concurrentes sont distingués. REGN A92 révise aussi un blanc. Les anciennes formulations sont conservées sur les projections de barrière incomplètes.
- Série 2 · GIGO +59, EVAS +78, SWCH +147. L’ouverture, le coût du détour, la recharge et l’éclairage sont mesurés séparément. Les contacts ambigus et les fins sans mesure restent ouverts.
- Série 3 · DC22 +218, G50T +185, SS04 +153. Les appuis, retours simultanés et signaux transitoires sont comparés aux images. Le reset de SS04 est une opération distincte. Ne pas remplacer une attente qui perd une pièce à surveiller.
- Série 4 · TU93 +134, ETAG +40, CD82 +43. Les passages superposés, changements de surface et comptages concurrents sont comparés dans l’ordre. Le masque seul ne prouve pas une disparition.
- Série 5 · FITE +30, KEYD +33, THER +32, ISOS +25. Les mesures et résultats de détour sont localisés. La confirmation de position ne suffit pas pour qualifier tout le trajet.
- Série 6 · GORI +12, SP80 +19, HOLE +9, SB26 +8, KLOT +6. Les derniers écarts de surface et les essais de commande sont confrontés aux champs hérités. Les données trop ambiguës restent orange.
- Relecture transversale · REGN gagne encore 21 champs, dont les attentes de mobilité, le contrôle de la préparation et l’essai du repère. Les moments décisifs complets passent à 34 sur 37.

## 10 décembre 2026 · Troisième campagne

[Bilan des notes](campaign-3/BILAN-21.md) · [Exemples anglais](campaign-3/EXEMPLES.md) · [Contrôles](campaign-3/CONTROLES.md) · [Reprise](campaign-3/REPRISE.md) · [Intégration](../sic-clarity-integration/lot-1-campaign-3.md)

**9 295 blancs sur 11 661, soit 79,7 %.** Le nombre de triplets entièrement blancs passe de 476 à 2 150 et la moyenne provisoire de 3,47 à 4,01/5. Quinze jeux atteignent 4/5. La prochaine action est de revoir la perte de suivi à REGN A91–93 et les correspondances ambiguës entre plusieurs silhouettes.

Le code de composition, les 21 comparaisons et les admissions sont scellés sur `ef61a589`. Le [premier contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48656647822) valide les sept séries dans Chromium et la continuité, mais révèle une empreinte de grammaire périmée. `e138d37c` rapproche les quatre catalogues à l’identique après inversion de l’empreinte. Le [second contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658462259) porte sur le code corrigé. Les catalogues communs préservent 1 143 correspondances et 217 revalidations. Les 3 939 admissions de la deuxième campagne sont toutes conservées.

La branche du lot intégrait déjà `main` `1e48ce6c` via `80644ee0`. La synchronisation finale depuis main confirme cette ascendance. Aucun commit dans main et aucune publication. Les résultats ci-dessous portent sur la lecture consolidée avec les correctifs transversaux, y compris ceux apportés après le premier examen de chaque série.

| Série | Jeux | Étape | + Why | + Check | + Observed | Gains | Refus | Orange |
|---|---|---|---:|---:|---:|---:|---:|---:|
| 1 | DC22, REGN | cdca5560 | 606 | 578 | 376 | 1560 | 70 | 644 |
| 2 | SS03, SS04, G50T | 61d6cd9d | 619 | 749 | 695 | 2063 | 143 | 821 |
| 3 | ISOS, FUIT, KEYD | 41bb2fe5 | 353 | 141 | 0 | 494 | 4 | 120 |
| 4 | GIGO, EVAS, SB26 | 6348bbed | 256 | 137 | 0 | 393 | 0 | 157 |
| 5 | TU93, FITE, SWCH | 7ef45f16 | 333 | 128 | 0 | 461 | 14 | 404 |
| 6 | GORI, CD82, THER | 86515c39 | 88 | 35 | 73 | 196 | 0 | 91 |
| 7 | HOLE, ETAG, KLOT, SP80 | ef61a589 | 108 | 52 | 29 | 189 | 1 | 129 |
| **Total** | 21 jeux | `ef61a589` | **2 363** | **1 820** | **1 173** | **5 356** | **232** | **2 366** |

<details>
<summary>Étapes de développement et réserves intermédiaires</summary>


### Série 1 · première passe

Contrôles et marqueurs `bc5abc3b`. Résumé et reset `68bb3633` (A129–132 relues dans Chromium sur les données de campagne 2). Les essais de panneau et l’appui à distance ont 503 Why et 535 Check proposés pour DC22 après comparaison. Les 5 tests de déplacement à distance et les 3 tests de comparaison passent. Vérifier les retours, les exclusions et les sceaux sur les 21 sessions avant de compter ces gains.

### Série 2 · appuis et effets simultanés

DC22 `cdca5560`. Comparer les empreintes avant et après pour éviter de transformer une perte de suivi en transfert (REGN A92). Distinguer contact, poids maintenu, retrait, ouverture et fermeture. SS03 A48 conserve le Why antérieur si le lien vers le futur contrôle manque. SS04 A129–132 exige le résumé ordinaire en plus des deux lectures. G50T distingue déplacement attendu, autres pièces enregistrées et fenêtre de passage. Les cinq tests de retour et les cinq tests de pression, de prévision et de rattachement passent. Prochaine étape : figer les plages revues et les exclusions par canal.

### Série 3 · faces, poursuite et inventaire

Le point de départ de l'observation est `61d6cd9d`. ISOS distingue la face choisie du contour à obtenir. FUIT n'utilise le bout d'une projection que si le départ, le premier pas et la longueur coïncident avec la décision avant émission. Préserver les autres hypothèses de A1, A2, A14 et A28. KEYD sépare l'objet utile plus loin et la première case de la route. Recomposer les 21 sessions à partir des preuves scellées et comparer les variantes. Le même passage complète SS03 A483 et les lecteurs de placement utilisés en série 7.

### Série 4 · pièces et expériences successives

Source initiale `41bb2fe5`. GIGO replace l’ouverture dans la salle mobile. EVAS précise la durée déjà observée et l’attente. SB26 lie le jeton à la séquence du modèle. Sur les séries 3 et 4, 607 Why et 278 Check de ces familles sont retenus pour scellement, en plus des marqueurs transversaux. Les neuf tests passent. G50T conserve la durée du trajet concurrent et SP80 distingue le dernier déplacement du lancement. Prochaine action : valider les prévisions temporelles et les contacts.

### Série 5 · temps, danger et coût du trajet

Source précédente `6348bbed`. A175 et A190–197 de TU93 séparent le prochain passage du garde et une superposition. FITE A34, A43 et A61 comparent les issues réellement ouvertes. SWCH conserve notamment les descriptions héritées si le critère de recharge manque. 544 nouveaux champs de ces producteurs proposés, 8 tests réussis. La comparaison des clics de même surface distingue les ex æquo des préférences de taille. Vérifier les mesures et les comptages.

### Série 6 · mesures et conclusions

Source précédente `7ef45f16`. GORI relie le point mesuré au second essai. Pour CD82, recompter les différences sur les deux images et réserver les retours exigeant un nombre de modèles non établi. THER conserve la distinction entre le dernier essai et le quota. Avec les couleurs de HOLE, 202 nouveaux champs de ces familles et 5 tests de mesure. Prochaine action : rapprocher les plages des sept séries, leurs sources et les lecteurs.

### Série 7 · scellement des 21 lectures

Mesures `86515c39`. HOLE distingue la sélection et le recoloriage. ETAG compare les ouvertures disponibles. KLOT A55 et A68 utilisent la forme quand deux couleurs ont le même nom anglais. SP80 sépare la prévision de l’essai du flux. Recomposition hors moteur sur les reçus L1, 5 356 gains et 232 réserves parmi les formulations nouvelles. Résultat local : 9 295 blancs et 2 150 triplets, 48 tests ciblés. Vérifier les huit contrôles GitHub de cette source puis comparer la branche à main.

</details>

## 10 décembre · Fin de la deuxième campagne · Lot 1 synchronisé

[Résultats des 21 jeux](campaign-2/BILAN-21.md) · [Exemples anglais](campaign-2/EXEMPLES.md) · [Mesures et limites](campaign-2/CONTROLES.md) · [Passage à l’intégration commune](../sic-clarity-integration/lot-1-campaign-2.md)

Branche `codex/sic-clarity-lot-1`. Fusion de main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` dans le lot par `80644ee0341241730cc8dc10547b9ae8d7b54271`. Vérification finale du code sur `cdd56f96ae19d5d1e7ae908a4567e6de90803119` avec le [run 48646382558](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646382558). Les deux conflits du lecteur de retours ont été résolus en conservant les mesures du lot 1, les lecteurs du lot 3 et la distinction entre image transitoire et état final. GitHub confirme que main est un ancêtre. Le contrôle porte sur le dernier changement de code, suivi de cette seule mise à jour documentaire. Code et reçus poussés, aucun commit du lot envoyé dans main et aucune publication du site.

Les quatre sources natives sont `5fc2bedb`, `195f23c1`, `a20d0eae` et `1ab0eafe`. Les 21 parcours de 136 niveaux ont conservé 3 886 commandes et un reset indépendant. Les 3 939 champs blancs comprennent 914 Why, 1 709 Check et 1 316 Observed. Le total passe de 16,9 % à 33,8 %, les triplets de 1 à 476 et la note provisoire de 2,85 à 3,47. Trois jeux atteignent 4/5. Les 7 722 champs hérités restent orange.

Le contrôle final comprend le typage, 288 tests, la reproduction de la campagne 1, des deux registres, des 21 catalogues, des 2 999 choix couverts par les producteurs et des 1 498 mesures. Les 217 paires reconfirmées rétablissent les 1 143 correspondances existantes, sans nouvelles admissions dans main. Les tickets protégés sont validés sur la branche synchronisée et rapprochés de SS03, SS04, DC22 et ETAG. Les contrôles en navigateur conservent leur SHA propre. Le résumé ordinaire de SS04 reste indisponible dans les quatre sélections A129 à A132 du viewer. Les modes de comparaison et de lecture y fonctionnent.

Prochaine étape sur le lot, reprendre DC22 A42 puis A349 et REGN A92. Capturer le critère qui départage les points de commande avant le clic et distinguer une disparition d’une perte de suivi après le geste. Pour les travaux communs, relire le document d’intégration et comparer chaque nouvelle proposition aux preuves de la prochaine source commune. La publication reste distincte.

## 10 décembre · Synchronisation effective avec main à la tête de la PR #320

Fusion poussée `80644ee0341241730cc8dc10547b9ae8d7b54271`, zéro commit de retard sur `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Le [contrôle 48645699240](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645699240) a réussi la comparaison des 21 catalogues et les 217 revalidations exactes. FT09, SPOR, ESCT et les cinq resets communs sont également vérifiés. L’étape de reconstruction a échoué sur l’option ajoutée `--require-all`. Le manifeste de main déclare déjà deux catalogues G manquants, `review-root.json` et `review-architecture-b.json`. Conserver cette liste exacte et vérifier la reproduction des deux registres générés octet par octet. Relancer le typage, les tests des deux lots, le rapprochement des preuves et les tickets scellés sans relancer le solveur.

## 10 décembre · Prise en compte de la PR #320 pendant le contrôle final

La [vérification sur `ebba9420`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48643549045) a réussi avec 248 tests. Elle a reproduit 2 999 choix et les 1 498 mesures dédiées. La tête de main a ensuite été revérifiée. Les quatre commits de la PR #320 sur SS01 et SS05 l’ont portée à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`.

Fusion de main dans le lot, premier parent `ebba94205f71afc85153a5861ab63b07c4c0ce96`. Le catalogue conserve la séparation du reset et les décisions de la série 17 du lot 3. La grammaire associe le pluriel de switch à stripe et aux références de lignes, colonnes et cases d’inventaire. Les deux conflits dans `resolution-reasoning.ts` portent sur les imports et le choix de l’observation. La mesure locale reste liée à ses deux références, puis les lecteurs de contact et de préparation de la PR #320 gardent leur priorité sur le retour général. La révision des quatre empreintes des sources du registre G garde les catalogues d’origine reconstructibles.

Le premier contrôle a retrouvé 926 des 1 143 signatures exactes sur les nouveaux reçus. Le digest contient le choix entier. Le Why revu de DC22 A570 et 216 Check d’ETAG liés à des raisons différentes exigent une seconde signature. Les paires exactes ont été recalculées uniquement pour ces champs précédemment admis et toujours blancs, avec maintien du registre de main. Le test de synchronisation doit confirmer les 1 143 correspondances, la révocation si l’ancienne signature est supprimée et les refus sur faits ou textes altérés.

## 10 décembre · Campagne 2 · Bilan et synchronisation de main vers le lot 1

[Tableau avant et après des 21 jeux](campaign-2/BILAN-21.md) · [Exemples](campaign-2/EXEMPLES.md) · [Sources et contrôles figés](campaign-2/verification.json) · [Intégration](../sic-clarity-integration/lot-1-campaign-2.md)

Tête vérifiée et poussée `609734d38b26dbdcd470d89094f761b6a70ca855`. [Chromium pour ETAG](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642626881) valide les 690 blancs et les 132 orange. Les 21 catalogues finaux donnent 914 Why, 1 709 Check et 1 316 Observed blancs, soit 3 939 sur 11 661. Le gain est de 1 969. La moyenne provisoire passe de 2,85 à 3,47. Les deux modes couvrent chacun 7 774 images. 84 liens, 279 captures ciblées, quatre sélections dont le résumé ordinaire reste indisponible autour du reset de SS04.

La [continuité native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558) a réussi sur `195f23c161021d9e74001a7eefbc99e63adbf5ea` en 42 min 10,642 s. 27 témoins, 175 niveaux et 8 551 commandes, dont 4 945 prolongent une décision. Maximum 16. SS01 conserve dix séries de caisse, huit de miroir et quinze de positionnement. Les corrections intervenues ensuite concernent l’explication et le viewer. SS04, TU93, CD82, DC22 puis ETAG ont leurs propres rejeux depuis L1.

Après la dernière vérification des 21 jeux, la tête de main et l’ancêtre commun valent tous deux `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`. La précédente fusion de main dans le lot, `e1a28c5e91de7e326e92ffeef737b044d81cc7cb`, reste effective. GitHub confirme 44 commits d’avance et **zéro de retard**. Aucun nouveau commit de main à appliquer, aucun conflit. Les branches des lots 2 à 5 sont distinctes et conservées. Les deux registres d’admission, la capture du choix et le contrat de continuité sont identiques à main. Les différences de grammaire, des lecteurs et de l’index de récupération sont conservées sur le lot. Aucun changement de main ou du site. Prochaine action, vérifier à nouveau après rapprochement les sources, les clauses, les deux campagnes et les 26 fichiers de tickets.

## 10 décembre · Campagne 2 · Revue des passages

[Rejeu ETAG](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641856266) sur `1ab0eafe625d44100d8df1280289ba37c0eb6a90`. 204 tests réussis, 6 niveaux, 274 commandes conformes. Les 231 blancs de départ ont le même texte et les mêmes preuves. Les 220 mesures de mouvement restent identiques au gel `195f23c1`.

Les 252 raisons modifiées ont été rapprochées de leur texte hérité, de la position de l’ouverture et de l’étape du trajet. Les 51 préparations et 10 tests fondés sur un précédent comparable ainsi que les 154 préparations et 24 tests d’une connexion possible sont retenus. Les 13 cas où une seule ouverture est accessible perdent cette précision. Ils restent orange. Les [décisions](campaign-2/decisions-04.json) donnent 690 blancs proposés contre 451 au premier passage et 231 à la campagne 1. Vérifier les deux modes et les raccords autour des essais, puis arrêter le bilan des 21 jeux.

## 10 décembre · Campagne 2 · Relier la préparation au précédent

[Troisième installation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48640210821) contrôlée sur `96013be6` et poussée dans `2ede2e5a222283ae0e3260b7bc24e33a75c6cd6d`. Les deux modes et les liens de SS04, TU93, CD82 et DC22 sont validés. Les [quatre catalogues](campaign-2/series-03-results.json) comptent 372, 251, 151 et 57 blancs.

Sur ETAG, la revue de `195f23c1` relève 220 nouvelles observations mais seulement cinq Why déjà qualifiés. À A131, un seul essai avec le sol prolongé a été retenu, en L2 à A8. Le motif opposé a échoué à A13. Le retour ultérieur d’A83, dans cet autre contexte, ne constitue pas un deuxième précédent pour le geste considéré. La révision des observations ne représente pas une numérotation des commandes. La phrase cite le niveau du témoin et ses deux références restent dans les preuves. Le changement distingue la marche jusqu’à l’ouverture du test effectif et l’hypothèse d’une connexion de sa confirmation. Quatre tests isolés réussis avant gel. Prochain contrôle sur le parcours ETAG uniquement, puis comparaison des 822 champs et des anciennes admissions.

## 10 décembre · Campagne 2 · Quatre contre-exemples rejoués

Les treize catalogues de la [deuxième installation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637507760) sont vérifiés à la tête `d0a420c6558e40b53ed812c382260ad7bf266dcf`. Les deux modes couvrent chacun 4 953 champs et 3 302 images. 152 actions ciblées, 52 liens et 2 019 champs blancs.

Le [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637188301) de `a20d0eae5d7b6ad74a1a34e2c06bd32942b13164` a reproduit SS04, TU93, CD82 et DC22 depuis le L1. 200 tests par groupe. Les [verdicts exacts](campaign-2/decisions-03.json) sont prêts pour Chromium. SS04 et TU93 remplacent les deux verdicts du premier passage. Ne pas les recompter. [La revue de FUIT, DC22 et REGN](campaign-2/FUIT-DC22-REGN.md) porte sur les formulations de `195f23c1` qui ont motivé la correction.

SS04 A95 reste orange car l’ouverture est omise. Le reset de SS04 a trois décisions distinctes, après la perte à A130. TU93 A175 rétablit le garde à l’entrée. Le contrôle est utile mais la raison reste incomplète. CD82 A21 distingue les deux surfaces et le moment de leur égalité. DC22 A569 prépare la ligne 15, A570 vise la ligne 11. La prochaine étape consolide les résultats du navigateur et les témoins protégés avant de vérifier la synchronisation finale avec main.

## 10 décembre · Campagne 2 · Deuxième installation

Le gel correctif `a20d0eae` est en [rejeu séparé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637188301). La [revue des treize autres parcours](campaign-2/decisions-02.json) retient 2 019 blancs sous réserve du contrôle en navigateur. Les 191 tests et la comparaison des parcours du run 48634467602 sont réussis pour les six séries. Exemple de refus sur FUIT A174, la distance en anglais ne nomme plus la cible la plus proche. À A188 et A189 la prise et le transport sont étayés indépendamment. Sur G50T, seules les 29 marches qui conservent tous les détails de l’hérité sont ajoutées. La prochaine étape est la validation des quatre corrections et des tickets de continuité.

## 10 décembre · Campagne 2 · Vérification puis correction des refus

Les [deux modes contrôlés dans Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635180167) ont validé la première vague sur `826161c9`. Les catalogues et [résultats](campaign-2/series-01-results.json) sont poussés dans `aeea5b76`. 1 308 blancs, 92 triplets, 78 captures ciblées. Les six séries du [run 48634467602](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602) sur `195f23c1` passent également. 191 tests par runner, 93 niveaux, 2 392 commandes.

Une seule pièce immobile exige sa position et le singulier. Le passage que le garde réoccupe ne peut être promis libre. La surface copiée et le modèle doivent être situés séparément. Le clic qui sert de sujet requiert un article. Ces corrections visent respectivement SS04, TU93, CD82 et DC22. Rejouer ces quatre parcours, vérifier les nouveaux énoncés puis remplacer dans la synthèse les seuls verdicts dont le lien de preuve a changé. Les autres parcours gardent leur SHA propre. Voir aussi [la lecture des masques et des inventaires](campaign-2/KLOT-KEYD-SB26.md).

## 10 décembre · Campagne 2 · Revue des six premiers jeux

Les décisions de la [première vague](campaign-2/decisions-01.json) sur `5fc2bedb` proposent 1 308 blancs au lieu de 774, dont 307 Observed sur 1 495 opérations. Le reset est explicitement revu après A130, avant A131, sur l’image cible d’entrée du niveau. Chaque réutilisation d’un verdict de campagne 1 vérifie le même texte, la même clause et les mêmes faits. Les entrées nouvelles sont limitées aux identifiants relus dans le catalogue scellé, sans décision du moteur fondée sur ces numéros. L’installation dans le viewer séparé exige un contrôle des deux modes. Accès au second jeu de catalogues par `?campaign=2`.

Sur `195f23c1`, [les quinze autres jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602) et [la continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558) sont en cours. Aucune intégration dans le registre commun.

## 10 décembre · Campagne 2 · Gel des quinze jeux suivants

[Contrôle 48633888549](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633888549) réussi sur `fb143164` avec typage, 17 tests du catalogue et 99 tests ciblés. Arbre source `0e4fec94f0f38f90c0e9ddc1a05431ed0c66063c` repris pour le contrôle de continuité et six nouvelles séries de deux ou trois jeux. DC22, dont la durée historique dépasse celle des autres jeux, est isolé avec REGN. Pas de relance des six premiers parcours. [Comparaisons SS03 et SS04](campaign-2/SS03-SS04.md) liées à leur source, registre commun inchangé.

## 10 décembre · Campagne 2 · 43 niveaux conformes et extension

[Run 48631980656](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631980656) sur `5fc2bedb`, 170 tests par runner, 43 niveaux et 1 494 commandes avec leur trace, leurs préfixes, les événements et les budgets conformes à F. Un reset distinct. Sur les six jeux, 495 retours mesurés. Les trois champs du reset et cinq attentes de THER exigent une revue de preuve. Voir la [revue THER et TU93](campaign-2/THER-TU93.md).

Le [contrôle 48632838824](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632838824) sur `57003390` confirme 17 + 84 tests et le typage des premiers lecteurs de la suite. Les nouveaux contrôles distinguent sélection et pose, passage et perte de l’objet, mesure et animation, position contrôlée et variation du compteur. À vérifier sur les quinze autres parcours.

## 10 décembre · Campagne 2 · Prises, support et masques

Le [rejeu de préparation et contact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631980656) est lancé sur `5fc2bedb`. Pour la série suivante, le choix de prise distingue les objets des cibles, la commande de déplacement localise le support, et les retours vérifient le masque et le nombre de cellules dans l’ouverture avant de décrire une insertion partielle. À contrôler sur FUIT, DC22, REGN et KLOT, depuis L1. Aucun blanc issu de ces changements avant comparaison.

## 10 décembre · Campagne 2 · Gel des deux premières séries

Sur `0ec1a27a`, [typage, 17 tests du catalogue et 73 tests des lecteurs et choix](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631292452) réussis. La matrice distingue la préparation et les contacts sur deux runners. Chaque série rejoue son parcours depuis L1. Les écarts avec la première campagne sont liés à la commande, aux images, à la clause et aux preuves. Les 1 495 opérations de ces six jeux sont à vérifier avant tout changement de couleur.

## 10 décembre · Campagne 2 · Mesures et choix

[17 tests du catalogue et du reset](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48630432287) réussis sur `dca489b8`. Les six lecteurs de retour sont raccordés à la projection native. La capture associe le choix à la révision suivante et à la progression officielle. Une décision antérieure supplémentaire est recevable pour une case masquée uniquement si les deux observations se raccordent sans récupération. Les comptes de tubes et l’évitement des mobiles sont calculés avant la commande. Aucune admission à cette étape. Prochain contrôle, vérifier les tests du raccordement et les nouveaux candidats sur les parcours complets.

## 10 décembre · Campagne 2 · Identité des récupérations

Départ vérifié sur `21426d57`, 28 commits propres et aucun retard sur `8ba33093` (PR #319). Le catalogue de comparaison inclut les commandes de 07 et 08 et réserve une entrée indépendante aux récupérations avant tout remplacement de verdict. Sur SS04, les trois champs d’A130 et d’A131 restent orange et les trois champs du reset restent distincts. Le registre de production est inchangé. Contrôle prévu sur les neuf champs et sur des cas contradictoires. Suite immédiate, raccorder les mesures du retour aux preuves natives et figer la source.

## 10 décembre 2026 · Branche du lot 1 synchronisée avec main

La [fusion `e1a28c5e`](https://github.com/yannick-fontan-1981/sra-playground/commit/e1a28c5e91de7e326e92ffeef737b044d81cc7cb) a pour parents le lot `7ee8e127bf40622821a37381199910741cd74774` et `main` sur `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`. Les 25 commits propres au lot et les 201 commits entrants restent dans l’historique. Aucun changement sur `main` ni sur le site.

Le manifeste du viewer avait été supprimé sur `main` et complété sur la branche. La page de revue et les 127 fichiers de son répertoire public restent ensemble sur la branche du lot, y compris les six archives que Git proposait de déplacer dans `tests/fixtures`. Les 21 archives correspondent au manifeste pour le jeu, la source et les verdicts. Les 2 421 autres changements de `main` sont repris à l’identique, y compris la grammaire commune et le registre d’admission.

Sur `197e9e1a04407793ba0533134cc1d567727f531e`, les **67 tests locaux** ont réussi, dont 23 tests des choix et du reset et 44 tests des lectures expérimentales. Le [run 48616175495](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48616175495) a vérifié le bilan, l’archive navigateur, le typage strict et les comparaisons archivées. Le [contrôle de grammaire](../sic-clarity-integration/lot-1-observed/compare-grammar.mjs) lit désormais les deux révisions figées. Les 4 217 textes des séries 07 et 08 restent identiques, dont 774 blancs. Les 268 candidats absents le restent.

Ces contrôles réutilisent les preuves de la première revue. Aucune admission transférée, aucun nouveau rejeu natif, navigateur ou de continuité. La prochaine étape proposée consiste à distinguer A130, le reset et A131 de SS04 dans le catalogue commun et à tester les trois opérations avant toute nouvelle admission.

## Lot 1 clôturé sur la branche de revue · 10 décembre 2026

Le [bilan détaillé des 21 jeux](BILAN-21.md) et les [preuves de continuité](continuity-061acd6c/README.md) sont enregistrés sur `89c136bce8230101a8caafcc958ef86a4aa9955f`, vérifié sur GitHub. La dernière modification de synthèse ne change ni les sources de contrôle ni les catalogues. **136 niveaux, 3 886 commandes et un reset, 11 661 verdicts.** Les 1 970 blancs comprennent 523 Why, 1 430 Check et 17 Observed. Les 9 691 champs restants conservent l’hérité. REGN garde sa note provisoire.

| Contrôle | Source et run | Ce que la preuve établit |
| --- | --- | --- |
| Série 07 | `9cd99f85` · [48573161532](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573161532) | 3 135 champs, 550 blancs, 2 585 orange. Le reset est le seul Observed admis de 07 et 08. |
| Série 08 | `7deb0a6a` · [48574670714](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574670714) | 1 350 champs, 224 blancs, 1 126 orange. |
| Deux modes du viewer | `f0ab69c0` · [48604129231](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48604129231) | [4 485 champs et 2 990 images par mode](viewer-f0ab69c0/artifact-index.json). 24 liens et 62 opérations ciblées. Le panneau secondaire revient à la comparaison sur la page qui contient le reset. |
| Continuité | `061acd6c` · [48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206) | 27 témoins, 175 niveaux et 8 551 commandes. Les tickets de SS03 et SS04 concordent avec les reçus. |
| Reproduction des archives | `df610e5e5844fa9cef8b34b81963b615deee89fe` · [48611445109](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48611445109) | TypeScript strict et 44 tests réussis. [Les deux catalogues expérimentaux](../sic-clarity-integration/lot-1-observed/COMPARAISONS.md), les deux reçus du viewer et la comparaison de grammaire sont identiques aux fichiers du dépôt. |

**Reprise pour l’intégration commune.** `main` revérifié sur `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`. Suivre la [fiche de rapprochement](../sic-clarity-integration/lot-1-series-07-08.md). Sur une branche d’intégration autorisée, commencer par séparer l’identité du reset de celle d’A130 avant l’insertion au catalogue commun. Tester explicitement A130, reset, A131. Réconcilier les 53 écarts antérieurs et les 771 propositions sur commande, avec le reset à part. Les 156 retours et les 23 raisons expérimentales nécessitent leurs propres captures après raccordement. Aucun transfert d’admission, aucune fusion ni publication dans le lot.

## 10 décembre · Contrat de continuité réussi

Tête vérifiée `df610e5e5844fa9cef8b34b81963b615deee89fe`. Le [run 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206) sur `061acd6ca6b332c241431e67d4803815e4eead99` a réussi. Les [26 fichiers de tickets vérifiés](continuity-061acd6c/README.md) couvrent 27 témoins, 175 niveaux, 8 551 commandes et 4 945 continuations. Les parcours de SS03 et SS04, leurs séries et le reset après A130 concordent avec `9cd99f85`. Le moteur de résolution reste inchangé.

Pour clôturer, contrôler le [run 48611445109](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48611445109) sur `df610e5e5844fa9cef8b34b81963b615deee89fe`, les 44 tests, les deux catalogues expérimentaux et le rendu comparé des grammaires. Relire main et la branche avant d’inscrire le bilan final. Aucun rejeu ni déploiement requis.

## 10 décembre · Comparaison avec la grammaire de main

Dernier SHA poussé et vérifié `e72f7c37ea3e33a9ceca07539bf5150e460ad51a`. Sur les [4 485 champs de 07 et 08](../sic-clarity-integration/lot-1-observed/grammar-8ba33093.json), la grammaire de `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65` rend les mêmes 4 217 textes et laisse les 268 candidats absents. Les faits d’origine sont inchangés pour ce contrôle. [23 Why expérimentaux](../sic-clarity-integration/lot-1-observed/archived-choices.json) complètent les 156 propositions Observed sur archives. TypeScript strict et 44 tests locaux réussis. Aucun changement des admissions.

Vérifier le nouveau run de reproduction des archives sur le SHA du présent commit puis la [continuité 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206) et les tickets natifs. Les résultats du viewer appartiennent toujours à `f0ab69c0`.

## 10 décembre · Comparaisons expérimentales sur archives

Dernier SHA vérifié `fe9502f671841e445fd9a81677bd69f93fb0e5b8`. Les [175 comparaisons Observed](../sic-clarity-integration/lot-1-observed/COMPARAISONS.md) réutilisent les reçus des runs 48573161532 et 48574670714. Les lecteurs restituent désormais les pièces immobiles démontrées sur SS03 et SS04, ainsi que le sol découvert à TU93 A194 sur trois observations consécutives. 156 propositions, 19 abstentions, aucun changement de couleur. 36 tests et typage strict local réussis.

Contrôler les Why de THER et TU93 avec les seules données au choix, puis vérifier les reçus de la [continuité 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206) avant le bilan final.

## 10 décembre · Six mesures de retour expérimentales

Dernière tête vérifiée `5340f416ea7621ed3cf1a1a2021cdd84c8d1fd08`. Le [run 48607643323](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607643323) sur `97cfebc77d867c824c8aaff3389f964d943ea73a` confirme l’archive du viewer, les 21 lignes du bilan, le typage strict et les 27 tests des cinq premiers lecteurs. Le [sixième lecteur](../sic-clarity-integration/lot-1-observed/SS04.md) distingue sur les images de SS04 les trois phases d’A130, l’approche d’A363, le contact à A364 et les contrôles à A438 et A442. TypeScript 5.9.3 et 33 tests passent localement sur l’ensemble. Ces formulations hors moteur ne changent aucun verdict.

Vérifier la [continuité 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206) et ses tickets. Confronter les propositions aux textes archivés sur les mêmes actions avant de préparer une reprise sur une source commune. Ne reporter aucune admission automatiquement.

## 10 décembre · Vérification de l’archive navigateur

Dernière tête vérifiée `97cfebc77d867c824c8aaff3389f964d943ea73a`. Le [rapport Chromium](viewer-f0ab69c0/viewer-check.json) et l’[index des empreintes](viewer-f0ab69c0/artifact-index.json) ont été extraits du [run 48604129231](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48604129231), source `f0ab69c02c49aa1090e1de64f50a50843a40bb27`. L’archive et les 61 captures correspondent à leurs empreintes. Les deux modes concordent sur 4 485 champs et 2 990 images chacun. Les 24 liens renvoient les fichiers attendus. Le panneau secondaire revient à la comparaison pour les cinq essais sur la page du reset. Les deux modes de revue restent complets.

27 tests des cinq lecteurs expérimentaux réussissent en local. Vérifier le [contrôle de reproduction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607643323), séparer la perte, le changement de motif et la sortie de SS04, puis vérifier le résultat et les tickets de [continuité 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206). Ne relancer aucune partie éditoriale.

## 10 décembre · Chromium, séries 07 et 08

Le [run 48604129231](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48604129231) a réussi sur `f0ab69c02c49aa1090e1de64f50a50843a40bb27`. Les deux suites de 100 et 107 tests et la vérification TypeScript sont passées. En plus des deux parcours complets, le journal confirme 61 commandes et un reset, 186 champs et 124 images sans erreur. Le [bilan](BILAN-21.md) a été poussé sur `02ba853d579becc0c5c0af2b8f58926218a722c6`.

Le poste local s’est déconnecté pendant le téléchargement. Vérifier l’archive `16432054287` sur le runner GitHub, comparer son empreinte au [reçu attendu](retained-evidence.json) puis conserver les deux synthèses. Vérifier aussi les deux nouveaux lecteurs [SS03](../sic-clarity-integration/lot-1-observed/SS03.md) et [SWCH](../sic-clarity-integration/lot-1-observed/SWCH.md) sur les archives. Continuité en cours sur `061acd6c` dans le run 48601308206. Aucun rejeu éditorial demandé.

## 10 décembre · 21 catalogues rapprochés

Dernier SHA vérifié `f0ab69c02c49aa1090e1de64f50a50843a40bb27`. Le [bilan des 21 jeux](BILAN-21.md) et les [totaux vérifiés](bilan-21.json) couvrent 136 niveaux et 11 661 champs. Le viewer du lot a 523 Why, 1 430 Check et 17 Observed blancs. 9 691 champs restent orange. Les [conclusions pour la PR #319](../sic-clarity-integration/lot-1-series-07-08.md) distinguent les 771 propositions de commandes, les trois champs du reset et les 53 écarts du gel précédent. Les lecteurs expérimentaux de [SP80](../sic-clarity-integration/lot-1-observed/README.md), [THER](../sic-clarity-integration/lot-1-observed/THER.md) et [TU93](../sic-clarity-integration/lot-1-observed/TU93.md) passent 17 tests sur archives et cas synthétiques, sans modifier les textes installés.

Les 100 et 107 tests ciblés passent en local. Les deux suites partagent des tests. Surveiller le [viewer 48604129231](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48604129231) et la [continuité 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206), puis vérifier leurs artefacts avant de clôturer. Aucun changement de résolution, aucune intégration dans main ni publication.

## Série 08 · Catalogues et demande de contrôle navigateur

THER poussé sur `4fc22f1fa2c660521ed6dd2732be0d9b66967ad6`. [TU93](reviews-7deb0a6a/TU93-review-7deb0a6a.md) termine les [1 350 verdicts](reviews-7deb0a6a/audit.json) de `7deb0a6a`, run 48574670714. 14 Why et 210 Check blancs, 1 126 orange, aucun Observed blanc. Sur les six jeux, 774 blancs, 3 711 orange et 4 485 verdicts. Les essais locaux de Chromium sur SS04 et de TypeScript ont été interrompus. Vérifier la [demande de contrôle du viewer](viewer-request.json) sur son propre SHA, les 43 niveaux dans les deux modes et la continuité isolée de `061acd6c`. Les projections du lot ne changent aucune admission commune.

## Série 08 · THER

SWCH poussé sur `a8f10898aeaa7a2ee36fa2b7536f4ceacfbd5b57`. [THER](reviews-7deb0a6a/THER-review-7deb0a6a.md), source `7deb0a6a`, run 48574670714. 141 verdicts, 17 Check blancs et 124 orange, note 2,8/5. Les 22 éditions de L2–6 ont une solution unique et des comptes remesurés sur la première image. La disparition de ces informations dans Observed reste ouverte. Suivre TU93 jusqu’à A205 en distinguant la position prévue de chaque mobile de celle qui peut réellement être relue.

## Série 08 · SWCH

Série 07 poussée sur `636ee4aa551baea0c8ac2106d855409b8b556140`. [SWCH](reviews-7deb0a6a/SWCH-review-7deb0a6a.md), source `7deb0a6a`, run 48574670714. 594 verdicts, 184 blancs et 410 orange, note 3,0/5. A160 vérifie le sol, A162 est refusée et A168 teste la lumière. Audit et installation du catalogue effectués, navigateur à vérifier avec les cinq autres. Reprendre THER A1–25 puis reconstituer les comptes de chaque tube de L2 à L6 jusqu’à A47.

## Série 07 · Catalogues complets

Dernier palier poussé `26789f8ff1929d5db1b5450dfd11643b09380e87`. [SS04](reviews-9cd99f85/SS04-review-9cd99f85.md) clôt les [3 135 comparaisons](reviews-9cd99f85/audit.json) sur `9cd99f85`, run 48573161532. **550 blancs** dont 213 Why, 336 Check et un Observed, **2 585 orange**. Le seul triplet admis est le reset de SS04. Les 1 042 raccords des 1 045 opérations sont vérifiés. Le navigateur reste à contrôler sur un SHA commun aux six jeux. Poursuivre sur `7deb0a6a` (48574670714) avec SWCH A160 jusqu’au contact réel, puis THER et TU93.

## Série 07 · SS03

Dernier SHA vérifié et poussé `061acd6ca6b332c241431e67d4803815e4eead99`, [continuité 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206) en cours. [SS03](reviews-9cd99f85/SS03-review-9cd99f85.md), source `9cd99f85`, run 48573161532. 1 473 verdicts, 323 blancs et 1 150 orange, note 3,0/5. Les 490 raccords concordent. A343 ouvre le passage qu’A347 emprunte. L’installation locale précède le contrôle navigateur. Poursuivre avec SS04 en isolant A130, le reset, A131, A363–364 et A443.

## Contrôle protégé · 10 décembre

SP80 vérifié et poussé sur `7573bac35999ab5ec5d77fbc6f54c2968c8b6e31`. Le contrôle local sur `1815b2d2` s’est interrompu au premier témoin WA30 avant le premier reçu. Aucun verdict de continuité sur cette tentative. La [demande isolée](continuity-request.json) fige les entrées du contrat. Vérifier le run du commit qui la porte. Le contrôle obligatoire est indépendant de la lecture des six jeux et de la campagne F.

## 10 décembre 2026 · Série 07, SP80

Branche `codex/sic-clarity-lot-1`, reprise vérifiée sur `1815b2d2f92afdbfcd0662cadecf4dd9559d5af3`. La PR #319 sur `main` `8ba33093` a intégré un gel antérieur du lot, à `d81f95b7`. Aucun transfert automatique. [SP80](reviews-9cd99f85/SP80-review-9cd99f85.md), source `9cd99f85`, run 48573161532, 110 commandes et 330 verdicts. 53 Why et 84 Check blancs, 193 orange, note 3,5/5. Installé et audité. Le contrôle des deux modes reste à faire. Les 109 raccords et les 46 continuations concordent. Conserver les 12 contrôles de 03–06. Poursuivre avec SS03 depuis A1 jusqu’à la libération du premier appui à A343 puis l’arrivée à A491.

## Séries 03 à 06 vérifiées le 10 décembre 2026

Branche `codex/sic-clarity-lot-1`. La tête de reprise `14c40c51863719234489e9920c8a83a3134d1849` contenait déjà les douze revues demandées. La [contre-lecture par jeu](cross-check-03-06/README.md) confirme les verdicts, sans promotion ni retrait. **924 champs blancs sur 6 342** dans le viewer du lot. Les 5 418 autres restent en orange. Aucun triplet entièrement blanc. Les notes de F, le registre commun et le site restent inchangés.

| Jeux | Source native et run | Niveaux | Commandes | Why blancs | Check blancs | Observed blancs | Orange |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| CD82, DC22, ETAG | [42e7cd34](native-42e7cd34/artifact-index.json) · [48471840399](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471840399) | 18 | 1 015 | 64 | 313 | 6 | 2 662 |
| EVAS, FITE, FUIT | [17ead5ea](native-17ead5ea/artifact-index.json) · [48473060324](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48473060324) | 18 | 340 | 28 | 53 | 0 | 939 |
| G50T, GIGO, HOLE | [1cbf184b](native-1cbf184b/artifact-index.json) · [48474411488](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48474411488) | 19 | 449 | 78 | 172 | 6 | 1 091 |
| ISOS, KEYD, SB26 | [73aa8ed0](native-73aa8ed0/artifact-index.json) · [48550003121](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550003121) | 20 | 310 | 8 | 196 | 0 | 726 |
| **12 jeux** | **4 archives** | **75** | **2 114** | **178** | **734** | **12** | **5 418** |

**Reçus et chronologie.** Les quatre ZIP récupérés correspondent aux empreintes SHA-256 publiées par GitHub. Les quatre contrôles de reçus et les quatre audits éditoriaux reproduisent les rapports archivés à l’octet près. Les préfixes et budgets des 75 niveaux, ainsi que les traces de commandes et d’événements des 12 jeux, concordent avec F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Aucun reset, Undo ou nouveau rejeu. Les journaux restent dans les artefacts.

Les [contrôles physiques](cross-check-03-06/observations-04-05.json) de `1887322b` et les [preuves des verdicts](cross-check-03-06/reviewed-facts.json) de `2a42da22` complètent les [mesures de 03](reviews-42e7cd34/observations.json) et de [06](reviews-73aa8ed0/observations.json). Les 100 renvois à une action ultérieure concernent uniquement des notes de refus d’Observed. Le [contrôle des événements bruts](cross-check-03-06/raw-events.json) de `a1152faef56ec3fa6bb4db74ec287ff77451af05` rattache 14 865 références déjà connues aux commandes et confirme les 432 liens de continuation avec le retour précédent.

**Lecture dans le navigateur.** Le [run 48581777583](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48581777583) du viewer `ee8038d0b1ab52ee4de4f1ce97d377da7874bb2b` a réussi. Le [rapport](viewer-ee8038d0/viewer-check.json) couvre les 2 114 commandes dans l’ordre, par groupes de 60 au plus. Pour les 6 342 champs, le mode *Read reviewed text* présente une seule formulation, avec le texte, le libellé et la couleur attendus. Le test vérifie aussi le niveau, l’action et le lien de lecture. Le contrôle des deux versions porte sur **62 actions** et **186 champs**, dont 43 blancs et 143 orange en lecture simple. Le résumé s’ouvre aux 62 actions. Les 48 liens ont les empreintes attendues. Les 124 cadrages des 62 captures concordent pixel par pixel avec les matrices natives agrandies six fois. L’[index](viewer-ee8038d0/artifact-index.json) identifie les fichiers, les cadrages et l’[archive des captures et journaux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48581777583/artifacts/16423775226). Le résumé commun n’a reçu aucune admission du lot.

**Point à suivre sur KEYD.** Les sept retours négatifs de marche concernent le deuxième geste du même plan. La case et la réserve sont correctes. Pour identifier la cause, comparer la réserve lue par le contrôle natif à A126 avec les mesures de 19 avant A125, 18 avant A126 et 17 après A126. À A132, c’est la consommation inattendue de l’objet orange qui supprime le besoin de le déposer. Les deux situations demandent des explications différentes.

**Prochaine action exacte du lot** — Ouvrir [SP80 dans la série 07](native-9cd99f85/artifact-index.json), suivre L1 depuis A1 dans l’ordre et distinguer la mise en place de la barre à A82 du lancement à A110. Examiner ensuite SS03 A343 et SS04 A130 → reset → A131, puis A443. Les reçus de 07 et 08 sont déjà disponibles. Conserver les trois verdicts du reset indépendants de ceux d’A130.

## Séries 07 et 08 — contrôle natif du 10 décembre 2026

Source 07 vérifiée `9cd99f85155c81c634eeffa58b0069ca8324604b`, [run 48573161532](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573161532), [empreintes et lien des journaux](native-9cd99f85/artifact-index.json). Le contrôle indépendant a relu les [3 134 emplacements natifs](native-9cd99f85/independent-verification.json). Les préfixes et budgets des 22 niveaux et les deux traces de chaque jeu correspondent à F. Les 100 tests ciblés passent. SP80 termine en 110 commandes, SS03 en 491 et SS04 en 443 avec un reset supplémentaire après A130. La preuve du reset contient deux événements. Son examen porte sur trois champs distincts comme pour les autres opérations.

La [série 08](preflight-swch-ther-tu93.md) conserve les producteurs déjà présents à `1cbf184b`. Les trois empreintes des reçus F et 21 budgets ont été vérifiés avant cette demande. Les 107 tests ciblés passent en local. La demande `series-08-seated-contact-prefix-counts-patrols` porte sur `7deb0a6a133a1f3c46a687d790820b761a2ea9c2`, [run 48574670714](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574670714), sans rejeu des séries précédentes.

Le [contrôle indépendant 08](native-7deb0a6a/independent-verification.json) reproduit les 21 préfixes et budgets, les trois traces des commandes et les trois traces des événements de F. Il rattache les 450 commandes aux 1 350 emplacements des journaux de détail, d’exécution et de retour. SWCH en a 198, THER 47 et TU93 205. Aucun reset ni Undo. TypeScript et les 107 tests passent sur le SHA figé. Voir [l’index des preuves et des journaux](native-7deb0a6a/artifact-index.json).

Le [viewer du lot](../../../src/sic-lot-1-review.ts) mis à jour dans `c8f6e503e4a4fdff36464db591f03f05a700d545` propose aussi **Read reviewed text**. Le lien conserve `view=reading` pendant la navigation. Chaque champ affiche uniquement la version admise en blanc ou le texte hérité en orange. Le bouton de comparaison conserve les deux versions et la note. La récupération a ses propres trois champs. La sélection ne change pas le registre commun. TypeScript et les dix tests de récupération et d’admission passent en local. Les deux lectures sont vérifiées pour 03 à 06. Le contrôle de 07 et 08 reste à faire après leurs verdicts.

**Prochaine action exacte** — Comparer séparément les 3 135 champs de la série 07, vérifier A82 et A110 de SP80, A343 de SS03, A130, le reset, A131 puis A443 de SS04. Reprendre les 1 350 champs confirmés de 08. Vérifier le contact de SWCH A160, les décomptes de THER A47 et les positions simultanées de TU93 A205.

## Série 07 — préparation du 10 décembre 2026

Branche `codex/sic-clarity-lot-1`, point de départ vérifié `d81f95b78713a319b0a7c66c5e824867dd405361`. La vérification des trois empreintes de reçus et des échantillons de F confirme 22 niveaux, 1 044 commandes et un reset. SP80 A82 doit distinguer le déplacement actuel de la barre du lancement A110. À SS03 A343, le premier geste libère déjà un appui. À SS04 A443, le but immédiat est la sortie.

Le contrôle des reçus, l’audit des textes et le test du viewer distinguent désormais les opérations attachées à une commande. Sur les preuves F de SS04, A130 reste la commande 130, le reset est l’opération 131 et A131 est l’opération 132. **10 tests de récupération et d’admission réussis**, dont le refus d’un reset manquant, déplacé ou remplacé par Undo. Le nouvel audit reproduit les quatre rapports des séries 03 à 06 et le contrôle indépendant reproduit le rapport natif 06 sans récupération.

**Demande figée** après le contrôle du harnais `84f953935952fbc539fc580b2e6464c51205c277`. Les [trois corrections et leurs preuves F](series-07-preflight.md) sont documentées. TypeScript et les 100 tests locaux de la demande passent. Les 22 budgets correspondent à F. Le SHA à retenir est celui du commit portant [`series-07-flow-pull-and-exchange`](replay-request.json).

**Étape exécutée** — Vérifier le run de ce commit, récupérer son artefact, comparer les 22 préfixes, budgets et deux traces de chaque jeu à F. Reprendre les 3 135 champs dans l’ordre, y compris les trois champs du reset. Aucun verdict déduit du passage des tests.

## Séries 03 à 06 — bilan du 10 décembre 2026

**Séries 03 à 06 terminées sur la branche `codex/sic-clarity-lot-1`.** Dernier SHA des catalogues et du rendu vérifié [`a7e744ce453a2206f1c03f5b35c2cc4e4afaef67`](https://github.com/yannick-fontan-1981/sra-playground/commit/a7e744ce453a2206f1c03f5b35c2cc4e4afaef67). Les quatre SHA de preuve restent distincts. Les contrôles et la documentation qui suivent ce rendu ne changent aucune phrase.

| Série | Actions | Why admis | Check admis | Observed admis | Blancs | Orange |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [03](reviews-42e7cd34/audit.json) | 1 015 | 64 | 313 | 6 | 383 | 2 662 |
| [04](reviews-17ead5ea/audit.json) | 340 | 28 | 53 | 0 | 81 | 939 |
| [05](reviews-1cbf184b/audit.json) | 449 | 78 | 172 | 6 | 256 | 1 091 |
| [06](reviews-73aa8ed0/audit.json) | 310 | 8 | 196 | 0 | 204 | 726 |
| **12 jeux** | **2 114** | **178** | **734** | **12** | **924** | **5 418** |

**6 342 verdicts, aucun en attente.** Les 75 niveaux concordent avec F, sans rejeu. Les totaux proviennent des verdicts par champ. Le sous-total 05 précédent avait trois blancs de trop. Les 90 admissions de G50T, les 25 de GIGO et les 141 de HOLE en donnent 256. Aucun verdict de ces trois jeux n’a changé.

**Préparation de la série 07.** Commencer par [SP80](remainder-inventory.md#sp80) A82 puis A110 et son [reçu F](../sic-choice-rationale-109/candidate-f-native-receipts/SP80.json) pour distinguer la préparation de la barre du lancement. Poursuivre avec SS03 A343 et [SS04 A130 → reset → A131](ss04-reset-proof.md), puis A443. Avant toute demande de rejeu, vérifier les notes, les reçus et la prise en charge des récupérations dans les contrôles. Le vérificateur initial supposait zéro récupération. SS04 exige 443 commandes et 444 opérations.

## Reçus et revues du 10 décembre 2026

Branche `codex/sic-clarity-lot-1`, tête de reprise vérifiée `2970dd2b71ed13e90cc41b329c9404150cc1e11f` (descend de `1cbf184b`). Référence F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Les sources des reçus restent distinctes.

| Série | Source native | Run | Résultat vérifié |
| --- | --- | --- | --- |
| 03 | `42e7cd34789dd5807f255b8952930dd635c1bd3d` | 48471840399 | CD82 111, DC22 630, ETAG 274. 18 niveaux, 1 015 actions. [3 045 verdicts contrôlés](reviews-42e7cd34/audit.json). |
| 04 | `17ead5ea26d49f15c37a1e45d2ae9bf143feacda` | [48473060324](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48473060324) | EVAS 86, FITE 64, FUIT 190. 18 niveaux, 340 actions. TypeScript et 120 tests réussis. |
| 05 | `1cbf184b1993db969491a811fd242a7ecadd962f` | [48474411488](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48474411488) | G50T 301, GIGO 70, HOLE 78. 19 niveaux, 449 actions. TypeScript et 122 tests réussis. |

Les index [04](native-17ead5ea/artifact-index.json) et [05](native-1cbf184b/artifact-index.json) identifient les preuves, les archives et les journaux. Les deux ZIP correspondent aux empreintes GitHub. Le contrôle indépendant de 04 et 05 compare les 37 préfixes, les budgets, les six traces publiques et les six traces d’événements aux fichiers F. Zéro reset ou undo. Les 2 367 références aux lignes de détail, d’exécution et de retour sont vérifiées aux offsets indiqués. Aucun rejeu nécessaire. Les verdicts éditoriaux des séries 04 et 05 figurent plus bas.

**Série 06 vérifiée** pour `series-06-isos-keyd-sb26-facets-inventory-slots`. Source vérifiée `73aa8ed06f3bfdcf2d64e071d6ae750c8faf2817`, [run 48550003121](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550003121) terminé. Les reçus F, leurs empreintes, les notes et les 20 préfixes ont été relus. ISOS 33, KEYD 153, SB26 124. Les 20 préfixes, les budgets, les trois traces et les trois eventTrace concordent avec F. Aucune récupération. TypeScript et 122 tests réussis. Les [preuves](native-73aa8ed0/artifact-index.json) et le [contrôle indépendant](native-73aa8ed0/independent-verification.json) couvrent les 930 lignes référencées dans les fichiers natifs.

### Série 03 relue sur chaque action

| Note et revue | Why blancs | Check blancs | Observed blancs | Orange |
| --- | ---: | ---: | ---: | ---: |
| [CD82 · 3,3/5](reviews-42e7cd34/CD82-review-42e7cd34.md) | 58 | 87 | 0 | 188 |
| [DC22 · 1,7/5](reviews-42e7cd34/DC22-review-42e7cd34.md) | 1 | 0 | 6 | 1 883 |
| [ETAG · 3,1/5](reviews-42e7cd34/ETAG-review-42e7cd34.md) | 5 | 226 | 0 | 591 |
| **Total** | **64** | **313** | **6** | **2 662** |

383 champs admissibles sur 3 045, aucun triplet. Les catalogues portent sur la session exacte et restent propres au viewer du lot. CD82 A88 situe le geste qui prépare la marque orange, mais le résultat perd l’effet physique. Le clic de DC22 A553 produit un premier déplacement conjoint. Seul le Why d’A570 est admis, car le mouvement d’A569 vient de confirmer l’effet requis pour le dernier pas vers (13, 9). ETAG A131 garde le Check du pas immédiat. Le Why généralise à plusieurs précédents à partir d’un témoin comparable.

**Contrôle navigateur 03 terminé.** Le [run 48550766163](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550766163) a vérifié le viewer `e1545e657a9ec4716249ec9e7bef8017f582d6b2` sans rejeu. 15 actions, 45 textes et couleurs, 30 images comparées pixel par pixel, 12 liens, 15 ouvertures du résumé. Les [captures et le rapport](viewer-e1545e65/artifact-index.json) ont été contrôlés. La comparaison montre les deux versions, l’héritage en orange et les seuls candidats admis en blanc.

### Série 04 relue sur chaque action

| Note et revue | Why blancs | Check blancs | Observed blancs | Orange |
| --- | ---: | ---: | ---: | ---: |
| [EVAS · 3,1/5](reviews-17ead5ea/EVAS-review-17ead5ea.md) | 16 | 19 | 0 | 223 |
| [FITE · 3,2/5](reviews-17ead5ea/FITE-review-17ead5ea.md) | 12 | 34 | 0 | 146 |
| [FUIT · 1,4/5](reviews-17ead5ea/FUIT-review-17ead5ea.md) | 0 | 0 | 0 | 570 |

[81 blancs et 939 orange sur 1 020 champs](reviews-17ead5ea/audit.json). EVAS A86 distingue les 160 images du cycle et les 16 de la traversée. FITE A64 situe les deux rivaux. FUIT reste orange, avec 190 Check absents et 43 Why où le texte confond la prise d’un obstacle et une capture.

**Contrôle navigateur 04 terminé.** Le [run 48551957075](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551957075) sur `49dd3340dac1a24565da13f7fb03a1ed76d7a9c4` a vérifié 17 actions, 51 champs, 34 images, 12 liens et 17 ouvertures du résumé. [Captures et empreintes](viewer-49dd3340/artifact-index.json).

### Série 05 relue sur chaque action

| Note et revue | Why blancs | Check blancs | Observed blancs | Orange |
| --- | ---: | ---: | ---: | ---: |
| [G50T · 3,0/5](reviews-1cbf184b/G50T-review-1cbf184b.md) | 7 | 77 | 6 | 813 |
| [GIGO · 3,0/5](reviews-1cbf184b/GIGO-review-1cbf184b.md) | 7 | 18 | 0 | 185 |
| [HOLE · 3,6/5](reviews-1cbf184b/HOLE-review-1cbf184b.md) | 64 | 77 | 0 | 93 |

[256 blancs et 1 091 orange sur 1 347 champs](reviews-1cbf184b/audit.json). G50T A301 confond les deux pièces enregistrées qui doivent tenir deux contacts distincts. GIGO A27 perd le lien avec les deux refus de Down. HOLE A43 permet de vérifier la bonne région, mais le Why situe mal le bord coupé.

**Contrôle navigateur 05 terminé.** Le [run 48552100556](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552100556) sur `2970dd2b71ed13e90cc41b329c9404150cc1e11f` a vérifié 17 actions, 51 champs, 34 images, 12 liens et 17 ouvertures du résumé. [Captures et empreintes](viewer-2970dd2b/artifact-index.json).

### Contre-vérification du 10 décembre

Les quatre archives natives 03 à 06 ont été téléchargées de nouveau et comparées aux empreintes GitHub. Les contrôles de reçus ont retrouvé 75 niveaux, 2 114 actions et 6 342 emplacements de preuve, tous conformes. Le [rapport 03](native-42e7cd34/independent-verification.json) complète les rapports 04 à 06. Pour les neuf jeux des séries 03 à 05, le nouvel audit des textes, des preuves et des données installées reproduit les trois rapports existants à l’octet près. Aucun rejeu.

Pour 04 et 05, les 102 verdicts du navigateur ont été rapprochés des demandes et des données de chaque SHA de rendu. Les 24 fichiers liés concordent avec les empreintes du transport et du dépôt. Les 68 cadrages avant/après des PNG coïncident pixel par pixel avec les matrices publiques agrandies six fois. Les index donnent les coordonnées de chaque cadrage. La comparaison du lot présente les candidats admis en blanc, les refusés en gris et le texte hérité en orange. L’ouverture du résumé commun ne signifie pas que les admissions du lot y sont intégrées.

### Série 06 relue sur chaque action

Point de contrôle précédent `1788bf74734eaa9bbdee6ae7c7839d8379fe5e58`. Les verdicts portent sur les preuves natives `73aa8ed06f3bfdcf2d64e071d6ae750c8faf2817` du [run 48550003121](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550003121).

| Note et revue | Actions | Why blancs | Check blancs | Observed blancs | Orange |
| --- | ---: | ---: | ---: | ---: | ---: |
| [ISOS · 2,8/5](reviews-73aa8ed0/ISOS-review-73aa8ed0.md) | 33 | 5 | 1 | 0 | 93 |
| [KEYD · 2,7/5](reviews-73aa8ed0/KEYD-review-73aa8ed0.md) | 153 | 2 | 89 | 0 | 368 |
| [SB26 · 3,0/5](reviews-73aa8ed0/SB26-review-73aa8ed0.md) | 124 | 1 | 106 | 0 | 265 |
| **Total** | **310** | **8** | **196** | **0** | **726** |

[L’audit](reviews-73aa8ed0/audit.json) vérifie les 930 comparaisons et leur installation. **204 blancs, 726 orange, aucun triplet**. Les neuf tests locaux d’admission et de récupération passent. Les catalogues gardent les deux textes, leurs preuves et les raisons des décisions. Les quatre séries 03 à 06 totalisent 924 champs admis sur 6 342, dont 12 Observed. Les 5 418 autres gardent l’hérité. Les notes de F, le registre commun et le site restent inchangés.

- **ISOS A2–3**. Les 89 pixels annoncés au retour ne disent pas que le sommet est monté de six lignes, ce qui motive la répétition. À A7 le Why nomme la face verte et le précédent A6, tandis que le Check indique un coin vide.
- **KEYD A132–133**. Le porteur arrive bien à la case prévue. La disparition imprévue de l’objet orange libère la place. Le dépôt prévu devient inutile et SIC repart vers le jaune.
- **SB26 A44–45 et A86–87**. Le Check de sélection montre la bordure. Le placement d’un anneau ne fait pas apparaître la rangée associée. Pour le doublon magenta, le Why perd le numéro de la case, alors que le Check localise les deux extrémités du transfert.

**Contrôle navigateur 06 terminé.** Le [run 48563555357](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48563555357) a vérifié le rendu `a7e744ce453a2206f1c03f5b35c2cc4e4afaef67` à partir du natif `73aa8ed0`, sans exécuter SIC. Les 31 actions demandées ont chacune trois champs vérifiés, deux images conformes et un résumé accessible. Les 12 liens ont les empreintes attendues. Les [captures et le rapport](viewer-a7e744ce/artifact-index.json) conservent les 62 cadrages du plateau, tous comparés pixel par pixel aux matrices. Aux fins de niveau, l’image après commande peut déjà montrer le niveau suivant. Les contrôles physiques utilisent alors les images de l’animation dans la preuve native.

Le [contrôle des observations](reviews-73aa8ed0/verify-observations.mjs) recalcule 620 empreintes, compare les 307 raccords et résout 15 844 chemins de preuve distincts par champ. Il reproduit les deux montées d’ISOS, les trois écarts de recharge de KEYD, les huit désaccords natifs et les dix placements d’anneau de SB26. Le [résultat vérifié](reviews-73aa8ed0/observations.json) est indépendant des admissions éditoriales.

Pour reproduire les deux vérifications depuis la racine du dépôt sans lancer de jeu, utiliser les commandes suivantes.

```sh
node scripts/audit-sic-lot1-editorial.mjs 73aa8ed0 ISOS KEYD SB26
node docs/diagnostics/sic-clarity-lot-1/reviews-73aa8ed0/verify-observations.mjs
```

<details>
<summary>Historique des séries 01 à 05 avant la reprise</summary>

## Série 03 terminée ; série 05 gelée

**Source native 42e7cd34789dd5807f255b8952930dd635c1bd3d, run 48471840399 : 18/18 niveaux, 1 015 actions.** CD82 111, DC22 630, ETAG 274 ; les 18 préfixes, trois traces publiques et trois eventTrace correspondent à F, zéro reset/undo, limites conservées. TypeScript et tests réussis. Archive vérifiée (`92475ed66f197cdcdc1680c7b32ebf539e32667020410fbcbdf7e89d783ddfcd`), preuves/lectures/viewer conservés dans `native-42e7cd34/`. Les revues chronologiques de cette source sont en cours ; aucune admission ni note nouvelle n’est déduite du succès du parcours.

**Série 04 : source 17ead5ea26d49f15c37a1e45d2ae9bf143feacda, run 48473060324 actif.** EVAS/FITE/FUIT, à collecter avant toute nouvelle relance.

**Série 05 : demande `series-05-g50t-gigo-hole-recorded-access-and-layout`.** Le SHA du commit contenant cette demande est sa source exacte. G50T explicite le passage enregistré et les contacts à maintenir au bon pas du rejeu ; GIGO rattache l’ouverture immédiate à la sortie visée ; HOLE conserve région, exemple et priorité réelle du contour. Les préparations ISOS/KEYD/SB26 et SWCH/THER/TU93 sont aussi sauvegardées, sans leur attribuer un reçu natif. Notes de préparation et tests dans les fichiers `preflight-*`.

Le harnais conserve désormais les récupérations comme événements distincts. Le témoin F de SS04 (A130, reset, A131) confirme 443 commandes et 444 opérations ; 6 tests de récupération et les 3 contre-épreuves d’admission du viewer passent. Aucun rejeu SS04 n’est encore revendiqué.

**Prochaine action exacte :** terminer les catalogues exacts CD82/DC22/ETAG à partir de `native-42e7cd34/`, collecter les séries 04 et 05 sans les relancer, puis demander ISOS/KEYD/SB26. Garder tous les champs en attente orange.

## Dernier résultat et prochaine action

**Viewer terminé : `4a2f94be9b65e2c9fbddadb59c9a57bbbc9ca85c`, run 48472069950.** 12 actions, 36 champs, 24 images et 12 liens contrôlés ; les 12 captures ont été inspectées. Rapport/captures/empreintes : `viewer-4a2f94be/`. La tentative précédente a été conservée comme échec du contrôle HTTP gzip, sans résultat positif attribué.

**Série 03 en cours : `42e7cd34789dd5807f255b8952930dd635c1bd3d`, run 48471840399.** TypeScript et tests du SHA figé passent. CD82/DC22/ETAG sont en rejeu séquentiel depuis L1 ; ne pas relancer ce run. Attendre ses reçus, comparer les 18 préfixes et les trois traces à F, puis lire les parcours complets dans l’ordre. Les notes F échantillonnées demeurent inchangées.

**Série 04 demandée : EVAS/FITE/FUIT**, parent sauvegardé `4a2f94be9b65e2c9fbddadb59c9a57bbbc9ca85c`. Le SHA exact à évaluer est le commit contenant `series-04-evas-fite-fuit-physical-preparation`. EVAS sépare le cycle de 160 frames et le trajet projeté de 16 frames ; FITE explique la séparation physique avec les positions actuelles des rivaux ; FUIT fournit la chronologie du producteur commun inchangé, avec ses questions ouvertes. Tests locaux des changements EVAS/FITE : 46/46. Attendre le typecheck et les reçus de ce nouveau SHA avant toute admission.

**Prochaine action exacte :** collecter d’abord le run 48471840399 et ses preuves, puis le run de série 04. Ouvrir CD82 A1/A88/A90/A111, DC22 A1/A389/A630, ETAG A1/A131/A274 ; continuer chaque niveau dans l’ordre. Revoir ensuite EVAS A86, FITE A64, FUIT A174 dans leur chronologie native.

## Série 03 : gel CD82 / DC22 / ETAG

Parent sauvegardé : `bdb0710f3edf409b1414bfb6a23c8705dc6b1b7b`. Le commit qui contient `series-03-cd82-dc22-etag-preparation-and-contact` est la source exacte à vérifier. Les trois reçus F et leurs notes échantillonnées ont été relus avant relance : 18 niveaux, 1 015 actions. Les corrections capturent le geste préparatoire et sa cible physique, gardent les hypothèses ouvertes et ajoutent des Check indépendants. Elles ne changent ni les commandes sélectionnées ni leurs limites.

Tests locaux : CD82 28/28 ; ETAG/DC22 57/57. Le typecheck complet de la source figée reste requis en CI. L'extracteur recompose les cinq producteurs propres ajoutés (CD82/DC22/ETAG/EVAS/FITE) depuis leurs faits conservés ; cette égalité mécanique ne vaut aucune admission. Les notes F demeurent inchangées.

**Prochaine action exacte :** lire le run déclenché par cette demande, contrôler les 18 préfixes et les trois traces, puis attribuer les revues aux reçus de ce SHA uniquement. Lire les trois parcours dans l'ordre ; entrées décisives CD82 A1/A88/A90/A111, DC22 A1/A389/A630, ETAG A1/A131/A274.

Viewer des priorités : le run `48471125787` sur `bdb0710f` a échoué avant le premier contrôle d'action sur la vérification des octets d'un lien. Aucune des 12 actions n'est déclarée vérifiée. Diagnostiquer le transport du lien, corriger le contrôle ou le service selon la cause et relancer seulement le viewer, sans rejeu natif.

## Dernier résultat sauvegardé

**Série 02 vérifiée : `0ebd49b4aefc387a5780fe588c8c496f89b006fc`, [run 48468687513](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468687513).** KLOT 6/6 et 100 actions ; GORI 6/6 et 46 actions. Les 12 préfixes et les deux traces complètes sont identiques à F, sans changement de plafonds. TypeScript et 68 tests réussis. Preuves dans `native-0ebd49b4/` ; archive vérifiée par SHA-256. REGN conserve son reçu natif inchangé sur `475de557`, sans rejeu inutile.

Les revues historiques sont sauvegardées séparément : KLOT 300 champs relus, 113 admissibles (24 Why, 89 Check), note 3,1/5 ; GORI 138 champs, 54 admissibles (28 Why, 24 Check, 2 Observed), note 3,0/5 ; REGN 396 champs, 21 admissibles (1 Why, 18 Check, 2 Observed), note 2,0/5. Ces nombres concernent uniquement le texte exact de `475de557`. Les deux catalogues actualisés sur `0ebd49b4` sont maintenant terminés ; leurs nouveaux verdicts sont détaillés ci-dessous. Les notes F restent intactes.

**Prochaine action immédiate :** lire le run du viewer dédié, vérifier les 12 captures puis conserver son reçu sur son SHA de rendu. Les catalogues KLOT/GORI de `0ebd49b4` sont terminés. La série CD82/DC22/ETAG est préparée à partir des reçus F existants ; ses changements n'ont pas encore de reçu natif.

## Admission des trois priorités et contrôle du viewer

La lecture de la source corrigée est terminée : KLOT **85 Why, 89 Check, 0 Observed** admissibles sur 300 champs, note **3,7/5** sur ses 100 actions ; GORI **32 Why, 43 Check, 2 Observed** sur 138 champs, note **3,4/5** sur ses 46 actions. Ces deux catalogues appartiennent à `0ebd49b4`. REGN conserve **1 Why, 18 Check, 2 Observed** sur 396 champs, note **2,0/5** sur ses 132 actions, source `475de557`. Total **272 champs admissibles / 834**, aucun triplet intégral. Les textes et toutes les preuves exactes sont dans `reviews-0ebd49b4/` et `reviews-475de557/`.

Le viewer du lot charge ces verdicts séparés. L'installation vérifie chaque ancien/nouveau texte, sa source et son empreinte ; trois contre-épreuves empêchent de transférer une admission à un autre SHA, à une phrase modifiée ou à un Observed refusé. Le registre commun de Playground demeure intact en attendant le rapprochement.

Le navigateur local est absent et son téléchargement est refusé (HTTP403). Le contrôle visuel est donc préparé dans le workflow dédié `sic-clarity-lot-1-viewer.yml`, avec la dépendance Playwright 1.56.1 déjà utilisée par le dépôt. Il ouvre 12 actions, compare leurs 36 champs et tous les pixels des 24 images aux reçus, teste les liens et conserve les captures. Il ne rejoue aucun jeu. **Lire son run et ses captures avant de marquer ce contrôle réussi.** Actions : KLOT A1/A8/A62/A100 ; GORI A5/A6/A29/A43 ; REGN A3/A67/A92/A132.

## Première série vérifiée et source

Branche `codex/sic-clarity-lot-1`, issue de `main` `966661d1a2537918c5bb9be20f980efafdabd2ef` (PR #318). Aucun rapprochement sur main ni publication.

Première source native vérifiée : **`475de557a0086129a9bf0c3bd9283dd24c66c830`**, [run 48466663429](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466663429). TypeScript et 66 tests réussis. Un seul worker, trois parcours consécutifs depuis L1, budgets F inchangés.

| Jeu | Niveaux | Actions | Préfixes publics identiques à F | Why composés absents |
| --- | ---: | ---: | --- | ---: |
| KLOT | 6/6 | 100 | oui, chaque niveau et parcours entier | 0 |
| GORI | 6/6 | 46 | oui, chaque niveau et parcours entier | 0 |
| REGN | 6/6 | 132 | oui, chaque niveau et parcours entier | 2 |

Les 132 anciens Why absents de KLOT/GORI disposent maintenant d'un candidat ; cela ne constitue pas une admission. Les 134 absences initiales appartiennent à F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Aucun nouveau score global n'est attribué.

Les reçus, faits avant commande, retours, comparaisons exactes et contrôles sont conservés sous `native-475de557/`. Les journaux complets sont dans l'artefact lié depuis `artifact-index.json`, dont le SHA-256 a été vérifié. La revue des 834 champs des trois parcours reste indépendante de la réussite des parcours.

## Série 02 : défauts trouvés dans la lecture et corrections propres

- KLOT : le candidat A1 L1 nomme l'espace libéré et la pièce qui l'utilisera, mais perd le but final de l'hérité. Le producteur rattache désormais chaque suite préparée à l'insertion du contour complet de la pièce cible dans l'ouverture, avec le nombre de mouvements restants. Faits : cible, masque, ouverture, route et positions retenus avant la commande. Exemple natif avant correction : `native-475de557/KLOT-source-proof.json.gz`, A1 ; la nouvelle phrase attend son propre rejeu.
- GORI : A5 attendait abusivement une hausse de 25 à 28 pixels ; le retour réel est 27. Le garde natif n'utilise que le signe positif. Check vérifie désormais une hausse depuis la valeur courante, tandis que Why conserve la hausse antérieure réellement mesurée. A6/A12 expliquent les deux réglages requis par la projection ; A23 conserve l'essai animé antérieur ; A1 commence par chercher la présence d'un mouvement ; A13 garde l'ambiguïté entre pièces candidates.
- REGN : les producteurs concernés sont communs ; aucune modification propre à ce jeu. A83/A84 restent sans Why candidat. Son reçu 475 est réutilisé.

Les deux producteurs et leurs tests sont sauvegardés avec la demande `priority-series-02-goal-and-gauge-check`. Le SHA à évaluer est celui du commit contenant cette demande. Ne pas lui attribuer les preuves natives de 475.

## Défauts communs à rapprocher

`common-integration-gori-regn.md` et les catalogues de revue détaillent les faits et tests proposés. La lecture a également trouvé des noms de couleurs ambigus dans KLOT (palette 6 mauve appelée gray, palette 9 bleue appelée cyan alors que la vraie cyan 10 coexiste), la perte d'une insertion partielle dans Observed, des coordonnées REGN de transfert mal converties, et l'assimilation GORI d'une absence de confirmation à une contradiction. Les champs concernés restent orange ; aucun producteur commun n'est modifié dans le lot.

## Périmètre restant et prochaine action exacte

1. Le run `48468687513` a été lu et vérifié ; ne pas relancer les mêmes sources. Conserver les preuves sous leur propre SHA.
2. Achever les catalogues exacts Why/Check/Observed pour KLOT, GORI, REGN, avec preuves avant/après et verdicts séparés ; reporter seulement le périmètre effectivement relu dans les notes.
3. Installer les preuves et catalogues dans le viewer du lot, ouvrir les actions décisives et vérifier leurs images, liens et la continuité de lecture par niveau.
4. Passer à CD82, DC22, ETAG à partir de l'inventaire et des reçus déjà relus, puis EVAS, FITE, FUIT, G50T, GIGO, HOLE, ISOS, KEYD, SB26, SP80, SS03, SS04, SWCH, THER, TU93 par petites séries. Les 54 actions historiques de l'inventaire sont des échantillons, pas une revue intégrale des 18 jeux.

## Règle d'admission

Chaque canal est comparé à l'hérité sur la même action. Il faut un texte exact plus clair, fidèle et traçable pour l'admettre. Une réussite du jeu, une forme AST similaire ou l'approbation d'un autre canal ne suffit pas. Les textes en attente ou moins précis restent orange. Les notes F restent liées à F jusqu'à une nouvelle revue explicitement bornée.

</details>
