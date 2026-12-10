# SIC · Lot 2 · Deuxième campagne

La [PR 319](https://github.com/yannick-fontan-1981/sra-playground/pull/319) a livré la v382. La branche du lot a avancé de `e0069cdb` à `8ba33093` sans réécriture. Le registre de `68e774ac` et le rapport de [48573613590](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba515` ont les empreintes publiées. Le [décompte reproductible](campaign-2/baseline.mjs) donne [5 676 admissions et 5 988 champs en attente](campaign-2/baseline.json) sur les 11 664 champs. Les notes du premier passage restent attachées à leur propre source.

**Rejeu 1 validé** · [48601497854](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601497854) sur `b0f70823`, artefact 16430039607. Typage, 305 tests, 290 actions et 18 niveaux depuis L1, aucun écart de parcours. La [revue CATR](campaign-2/catr.md) inclut le nouvel essai de fenêtre d’UPST. Conserver A50 Why en réexaminant la projection de la pièce qui quitte temporairement le cadre. [Croissance](campaign-2/upst.md) et [réparations](campaign-2/rewrite.md) restent des propositions avant installation.

**Rejeu suivant** · R11L après correction du contrôle des quarts de couleur, puis MEMO et SEQN. Vérifier les reçus avant de relancer. Le premier rejeu local de CATR s’est arrêté à 86 commandes, le rejeu GitHub complet fait foi.

**Référence initiale** · 503 champs admis sur 870. Reprendre les 92 champs orange de R11L, 92 d’UPST et 183 de CATR à partir des lots de rejeu 12, 21 et 24. Préserver les Observed déjà intégrés et vérifier les trois signatures après une modification de la décision capturée. Ni publication ni campagne de 109 jeux sur cette branche.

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
