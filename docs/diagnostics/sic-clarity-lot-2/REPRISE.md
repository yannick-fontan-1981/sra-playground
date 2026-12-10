# SIC · Lot 2 · Campagne 5

**Source du code et du registre** [0681ed52](https://github.com/yannick-fontan-1981/sra-playground/commit/0681ed52370085531e6fdb374808fb13a671be38). [Bilan des 22 jeux](campaign-5/BILAN.md) · [Avis et preuves](campaign-5/verdicts.json) · [Corpus coté](campaign-5/quality-c5.json).

La [conservation historique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48675892782) passe, avec six tests, la construction et les 957 champs des trois jeux et des cinq réinitialisations. La [vérification locale](campaign-5/project.mjs) sur les reçus de la quatrième campagne retrouve 9 859 blancs et 1 805 orange. Aucun changement du solveur. Le contrôle combiné de Playground et des contacts est en cours sur [48675892661](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48675892661).

**Prochaine action** · Lire la conclusion des jobs `render` et `contact` de ce run avant de faire le rapprochement final depuis main. Si l’un échoue, reprendre les dix archives de [sources.json](campaign-4/sources.json). Conserver les signatures de 0681ed52. Le dossier [d’intégration](campaign-5/INTEGRATION.md) distingue les vérifications C4, C5 et communes.

## Archive des reprises précédentes

# SIC · Lot 2 · Reprise après la troisième campagne

Le 10 décembre 2026, la branche `codex/sic-clarity-lot-2` contient tous les commits de [main à 1e48ce6c](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01). Après le présent commit documentaire, elle compte **37 commits d’avance et 0 de retard**. La dernière vérification du code porte sur [b28e6b13](https://github.com/yannick-fontan-1981/sra-playground/commit/b28e6b13ae99d72f614b28fe474096d9abc3bfad). Le [reçu de synchronisation](campaign-3/post-main.json) conserve les sources de chaque contrôle et la comparaison qui précédait ce commit (36 et 0).

Le registre à conserver est [celui de la branche](https://github.com/yannick-fontan-1981/sra-playground/blob/b28e6b13ae99d72f614b28fe474096d9abc3bfad/src/sic/exact-field-reviews.json) après la fusion [ee25188f](https://github.com/yannick-fontan-1981/sra-playground/commit/ee25188fd76ad129dad35f9a6eaae93462fd54e6) de la PR #320. Il préserve SS01 et SS05 ainsi que les 8 421 admissions du lot. Reprendre les [contrôles après synchronisation](BILAN.md#synchronisation-finale), les [preuves du navigateur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644790579/artifacts/16456757582) et les [témoins de contact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644790579/artifacts/16456642025) avant de relancer un jeu. La [dernière vérification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646083838) inclut la construction du site et l’import optionnel pour les cinq lots. Le lot 2 n’a pas été fusionné vers main. La campagne des 109 jeux et la publication restent réservées à l’intégration coordonnée des cinq lots.

## Référence avant synchronisation

Le [registre signé](https://github.com/yannick-fontan-1981/sra-playground/commit/8e8e62bfe27d3a11ce58c4e096d0c4fb77dd167c) est celui de la PR #319 enrichi sur la branche. Le [contrôle du registre et de Playground](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265) est attaché à [7576efdb](https://github.com/yannick-fontan-1981/sra-playground/commit/7576efdb6a6cf08755e43a14c8e11c0f26736b0a). Les SHA natifs sont distincts et indexés par jeu.

**8 421 blancs sur 11 664 champs** (72,2 %), dont 2 362 nouveaux, et **3 243 orange**. Les 6 059 blancs de départ sont préservés. Dix-neuf d’entre eux ont une meilleure formulation, 168 autres ont changé de signature à texte identique. R11L, SEQN, MEMO et LOGI ont les trois champs blancs sur toute leur chronologie. La revue qualitative reste ouverte, y compris sur ces quatre jeux.

## Documents de travail

1. [Bilan et notes des 22 jeux](BILAN.md) puis [anglais comparé sur les gestes critiques](campaign-3/lecture.md).
2. [Rendu de Playground](PLAYGROUND.md) et [résultats par jeu](campaign-3/browser.json).
3. [Index des décisions](campaign-3/review-index.json), [archives natives](campaign-3/sources.json), [comptes et budgets](campaign-3/account.json), [coûts des rejeux](campaign-3/native-timing.json).
4. [Avis exacts](campaign-3/admissions.json), [comparaisons et preuves](campaign-3/reviews/README.md), [emplacements orange](campaign-3/remaining.json).
5. [Dossier pour le rapprochement des branches](campaign-3/common-integration/README.md). Les tests indépendants s’y trouvent avec les modules concernés.

## Prochaine campagne

Commencer par les [cas de SS07](campaign-3/ss07-cwse-final.md). Relire dans le contexte A41–43, A172, A221, A416, A445–446, A498 et A549. Expliquer la sélection, la réflexion et le maintien nécessaire sans anticiper un résultat. Poursuivre sur M0R0 et BP35 puis les retours physiques de RE86. Pour DNOI, les deux derniers Why sont à A2 et A3. Pour CATL, la prochaine acquisition utile est la variation du compteur.

Réutiliser les comparaisons tant que les faits et les textes concordent. Si le producteur, la preuve ou la formulation changent, contrôler les jeux touchés depuis le niveau 1. Recalculer les signatures après revue. Respecter le budget natif. Contrôler le rendu du composant et la continuité séparément. La fusion du lot vers main, le contrôle global des 109 jeux et la publication restent à coordonner avec les cinq lots.

## Historique des campagnes 1 et 2

# SIC · Lot 2 · Deuxième campagne

**6 059 champs admis sur 11 664, soit 51,9 %** sur la branche `codex/sic-clarity-lot-2`. Le [registre contrôlé](https://github.com/yannick-fontan-1981/sra-playground/commit/ea1d227ee3060f2ac9e4c064ad94959b2d3844e9) ajoute 383 blancs et conserve les 5 676 de la v382. Les 5 605 champs restants gardent le libellé orange **Prewritten explanation**. Le déploiement v382 et `main` n’ont pas été modifiés par le lot.

| Champ | Blanc v382 | Orange v382 | Blanc branche | Orange branche | Gain |
|---|---:|---:|---:|---:|---:|
| Why | 2 407 | 1 481 | 2 485 | 1 403 | +78 |
| Check | 3 039 | 849 | 3 218 | 670 | +179 |
| Observed | 230 | 3 658 | 356 | 3 532 | +126 |

Les [385 décisions](campaign-2/validated.json) contiennent l’hérité, les anciennes variantes, le texte retenu, le critère, la référence avant le geste, le retour pour Observed et la signature. Deux textes blancs ont changé, le Check de R11L A2 et le Why de CATR A50. Les 152 autres signatures renouvelées conservent la phrase précédente. Les [comptes et empreintes](campaign-2/account.json) et la [référence par jeu](campaign-2/baseline.json) distinguent ces renouvellements des gains. Aucun champ déjà admis n’a été retiré.

**Rendu contrôlé sur `ea1d227e`** · [Run 48608536952 et artefact 16437228007](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48608536952/artifacts/16437228007). Sur 592 actions ciblées des 22 jeux, le composant réel de Playground a affiché 1 163 champs blancs et 613 orange. Les 385 avis individuels concordent avec leurs textes affichés, dont les 383 nouveaux blancs. Les contrôles couvrent 1 772 comparaisons d’images pixel par pixel et 3 846 liens de preuve. Les [résultats du navigateur](campaign-2/browser.json) distinguent les contrôles sur reçus de la partie lancée en direct.

Le bouton **Solve All** de la version compilée a mené R11L du premier au sixième niveau en 97 actions. Les neuf champs A42–44 étaient visibles, blancs et conformes aux signatures prévues. Le reçu natif compte 3, 12, 20, 17, 19 et 26 actions par niveau. Le contrôle en direct complète la lecture des actions sur reçus. Le site privé n’a pas été modifié.

Un [second passage dans Chromium 141](campaign-2/compiled-browser.json) sur `40a0b739` a reproduit les 1 776 champs et couleurs et les 1 772 comparaisons d’images. Les 82 liens échantillonnés recoupent le contrôle GitHub. Les 35 tests du dossier d’intégration et les 9 tests de référence passent sans exclusion.

[Bilan par jeu](BILAN.md) · [Index de campagne](campaign-2/review-index.json) · [Jeux et actions à ouvrir](PLAYGROUND.md)

## Reçus

La branche est passée de `e0069cdb` à `8ba33093` par avance rapide. Le registre de `68e774ac` et le [run 48573613590](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba515` fixent la v382. Les 15 archives pertinentes ont été réutilisées. Les 22 jeux couvrent 143 niveaux et 3 888 actions distinctes. Pour 14 jeux, la deuxième passe relit les reçus communs. Les huit autres ont été rejoués depuis L1. La somme des exécutions ci-dessous inclut des reprises de R11L et de SNAR.

| Source | Run et artefact | Jeux | Niveaux | Actions |
|---|---|---|---:|---:|
| `b0f70823` | [48601497854 · 16430039607](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601497854/artifacts/16430039607) | R11L, UPST, CATR | 18 | 290 |
| `11e9a7be` | [48603060246 · 16432706171](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603060246/artifacts/16432706171) | R11L, MEMO, SEQN | 18 | 203 |
| `b0598931` | [48603492783 · 16431154637](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603492783/artifacts/16431154637) | SNAR, RE86, AR25 | 22 | 979 |
| `ad9a5958` | [48605177814 · 16434320397](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48605177814/artifacts/16434320397) | R11L | 6 | 97 |
| `bee68c12` | [48607372979 · 16434771257](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607372979/artifacts/16434771257) | SNAR | 6 | 163 |

La première [projection sur reçus](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607233330/artifacts/16435141914) précède le dernier raccord de SNAR. Les nouveaux reçus retenus conservent les commandes, les observations publiques complètes, les animations, les empreintes de préfixe, les limites d’actions et de temps. Les anciens essais locaux interrompus de CATR A86 et SEQN A42 sont remplacés par les runs complets. Le contrôle de continuité s’appuie sur les 26 archives communes, soit 27 jeux, 175 niveaux et 8 551 commandes. Aucune campagne globale supplémentaire.


## Prochaine intégration commune

1. Reprendre [l’adaptateur et les contre-épreuves](campaign-2/common-integration/README.md). Les 92 propositions de Check SS07, les 16 Why CATL et les lectures expérimentales DNOI, M0R0 et CATR restent isolés. Commencer par l’identité de l’acteur au moment de l’action et par la séparation des effets immédiats et des engagements de maintien.
2. Traiter les 3 532 Observed restants par famille. Les 946 autres retours des trois jeux de la série physique et RE86 A419 appellent une comparaison des positions, des dimensions et des effets différés. Sur R11L, conserver les six fins orange tant que le lecteur ne distingue pas le contact montré de la position finale inconnue.
3. À la réunion des cinq lots, recalculer les signatures sur la source commune et comparer le rendu à la branche. Réserver la fusion, les 109 jeux et la publication à cette étape. La [PR 319](https://github.com/yannick-fontan-1981/sra-playground/pull/319) est déjà livrée. Conserver l’historique ci-dessous comme archive.

---

## Archive du premier passage · consignes d’intégration déjà exécutées

# SIC — lot 2 | Point de reprise

Branche `codex/sic-clarity-lot-2` issue de main PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Dernière source de production `cb1edceabd04ab5cf431d932367d3a9a02271fd6`. Les revues 15–16 ont été déposées sur `f04b17260c1f50cb83cdcaf404ca70400a97dccc`, puis les preuves 17–18 sur `3d054e2ff4a8cf059086e526cb745acca6521e77`. Le présent assemblage améliore l’essai isolé de A43 et regroupe les liens. Les SHA des reçus restent distincts.

**[Bilan des 22 jeux](BILAN.md) · [342 repères Playground](PLAYGROUND.md) · [Sources, artefacts et empreintes](review-index.json) · [Rapprochement des cinq lots](rapprochement-observed.md) · [État opérateur](operator-checkpoint.json) · [Historique](HISTORIQUE.md)**

## Prochaine action exacte

Lors de l’intégration commune, ouvrir **R11L L4 A42, A43 puis A44** depuis la session continue de L1. Pour A42, accepter un fait de refus prouvé même si la prédiction a échoué. Vérifier séparément le centre testé (33, 56), le marqueur essayé en (20, 59) et la pièce restée en (47, 45). Contrôler le lien du retour de A42 vers la décision de A43. À A43 c’est le marqueur en (47, 53) qui devient actif. À A44 la pièce rejoint (25, 44). Échanger les reçus doit annuler la substitution.

Poursuivre par **UPST L3 A28** puis **CATR L4 A44–46, L5 A49–50 et A111**. Reproduire le [comparateur des huit retours](common-candidates/observed-priority/review.md) avec les artefacts 16406863294 et 16406359189. Vérifier une seule alternative à la fois, les images avant et après et le maintien des verdicts indépendants de Why et Check. Les [17 groupes de cas et les 14 contrôles SS07](common-integration.md) restent à rapprocher dans le code commun. Reprendre en particulier DNOI et M0R0 pour les Check manquants.

## Résultat vérifié

22 jeux, 143 niveaux, 3 888 actions distinctes, 11 664 champs, contrôlés sur les sources de chaque ligne. Les 139 Why absents sur F ont un candidat. **5 566 avis favorables** se répartissent en 2 407 Why, 3 039 Check et 120 Observed. Les 6 098 autres champs ne sont pas proposés. Ces chiffres ne mesurent pas les couleurs de l’écran. Les textes des trois priorités restent identiques à ceux de 046. Leurs notes antérieures sont conservées, dont UPST sur 5c.

| Série | Source et reçu depuis L1 | Contrôle et portée |
|---|---|---|
| 15 · SNAR | `8216c070312c77c6eb4ed8a8881638178767f7b7` · [48548855768](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768) | 297 tests · 6 niveaux · 163 actions · 163 / 163 / 0 · **4,1/5** |
| 16 · RE86 | `bd7359e19d5cfd8358f7f853a3975dffd5f0b03d` · [48549146496](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549146496) | 299 tests · 8 niveaux · 561 actions · 561 / 561 / 0 · **4,4/5** |
| 17 · R11L, UPST, CATR | `4373f85f21e7e3b9359c5aad32abb1598c49d92a` · [48550034475](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) | 303 tests · 18 niveaux · 290 actions · 110 faits transmis. Les trois écarts CATR sont repris en série 18. |
| 18 · CATR | `cb1edceabd04ab5cf431d932367d3a9a02271fd6` · [48551471206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206) | 304 tests · 6 niveaux · 121 actions déjà comptées · 429 positions et 101 mouvements vérifiés sur les 36 retours concernés. |

Tous ces rejeux retrouvent les préfixes F. Les journaux restent dans les artefacts. Les contrôles physiques et les décisions de revue figurent dans les dossiers liés.

## Exemples et preuves

- [SNAR L5 A103–106 et A114–115](snar-review-8216c070.md). « The known opening … » devient « The earlier crossing at row 7, column 6 remains occupied, but the passage at row 8, column 7 opened after Space. » Le retour de A104 explique le choix de Right à A105. Le deuxième témoin conserve sa cible. [Test de six substitutions](common-candidates/snar/README.md).
- [RE86 L8 A411–412](re86-review-bd7359e1.md). Le changement de dimensions ne disait pas pourquoi il fallait revenir ensuite à la taille finale. « The selected route uses a temporary width of 22 pixels to touch the magenta source at pixel (10, 21). » Le Check immédiat reste 19 × 7. Contrôler A419–420, A430, A448–452, A458–466, A494–496 et A533. [Test de quatre échanges](common-candidates/re86/README.md).
- [R11L, UPST, CATR](common-candidates/observed-priority/native-verification.md). À R11L A43, « The selected piece » a été retiré du candidat au profit de « The mark at pixel (47, 53) became active. » À UPST A28, la salle s’ouvre et les deux pièces deviennent accessibles. À CATR A111, « reversed the arrangement » devient dans l’essai une séparation horizontale de 5 à 11 pixels. En A44, A45 et A49, les cibles déjà reconnues avant le clic donnent respectivement 1/5, 2/6 et 2/4. [Anglais et références](common-candidates/observed-priority/candidate-review.json).

Le lecteur isolé produit 110 phrases, dont huit paires relues ici. Il rejette 103 variantes invalides. Aucun avis supplémentaire ne découle de ce nombre. Les 14 tests locaux des priorités passent sur les témoins. [Le contrôle de périmètre](source-boundary.json) confirme l’identité de la grammaire, du rendu et des registres communs avec la base. Aucun essai de navigateur, changement d’admission, fusion sur main, campagne globale ou publication du site.
