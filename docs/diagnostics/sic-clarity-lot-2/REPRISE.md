# SIC — lot 2 | Point de reprise

Dernière source des producteurs `cb1edceabd04ab5cf431d932367d3a9a02271fd6` · [Registre des 22 jeux](review-index.json) · [Lecture des huit paires](common-candidates/observed-priority/review.md).

## Reçus et résultats des séries 17 et 18

- `4373f85f21e7e3b9359c5aad32abb1598c49d92a` · [48550034475](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475). R11L, UPST et CATR depuis L1. 303 tests, 18 niveaux et 290 actions identiques à F. Les 110 observations nouvelles distinguent notamment le refus en (33, 56) du placement en (20, 59), l’accès à une salle du contact avec ses deux pièces et la séparation des couleurs de leur permutation.
- `cb1edceabd04ab5cf431d932367d3a9a02271fd6` · [48551471206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206). CATR depuis L1. 304 tests, 6 niveaux et 121 actions identiques à F. Les 429 positions et 101 déplacements ont été contrôlés. À A44, A45 et A49 le compteur porte désormais sur les mêmes cadres que les positions. Les notes des trois jeux restent celles des revues antérieures. Aucun texte actif ne change sur ces 290 gestes.
- Le lecteur isolé compose 110 résultats et écarte les 103 entrées invalides. Comparaison détaillée de huit exemples, sans admission automatique. [Preuve native](common-candidates/observed-priority/native-verification.md).

**Prochaine action**  Terminer le rapprochement en lecture seule de ces contrôles avec les quatre dossiers voisins, puis ouvrir R11L L4 A42–44, UPST L3 A28 et CATR L4 A44–46, L5 A49–50 et A111 dans le viewer commun après accord de regroupement.

## Séries 15 et 16

## Série 18 en vérification

Parent publié `f04b17260c1f50cb83cdcaf404ca70400a97dccc`. Les trois priorités ont retrouvé les 290 actions des 18 niveaux F sur `4373f85f21e7e3b9359c5aad32abb1598c49d92a`, run 48550034475, 303 tests réussis. 110 faits nouveaux arrivent dans le reçu. R11L fournit 41 sélections, 31 déplacements et un refus. UPST A28 donne accès à une salle où deux pièces ont été repérées. Sur 36 retours CATR, les cibles de A44, A45 et A49 incluaient une découverte du retour alors que le compteur portait sur les cadres connus avant le clic. Comparer désormais chaque position à targetBefore, comme le fait le compteur. Contrôler A44 (1 sur 5), A45 (2 sur 6), A49 (2 sur 4) et A111 (5 sur 7).

**Prochaine action**  Relever le run du dernier changement de replay-request.json. Vérifier les tests et les préfixes F depuis L1 pour CATR. Comparer chaque texte modifié au dernier reçu et à l’hérité avec les preuves avant et après. Les avis et les notes du bilan restent liés aux sources précédentes en attendant le contrôle.


Les [22 jeux relus](BILAN.md) totalisent **5 566 propositions** sur 11 664 champs. Les séries 15 et 16 ajoutent onze Why. Aucun changement d’admission. Parent des pièces de revue `4373f85f21e7e3b9359c5aad32abb1598c49d92a`.

- [SNAR](snar-review-8216c070.md) `8216c070312c77c6eb4ed8a8881638178767f7b7`, run 48548855768. 297 tests, 163 actions sur six niveaux identiques aux parcours F, 4,1/5. A105 passe d’une ouverture connue à l’explication du choix de Right après Space. Le passage précédent reste occupé, le suivant vient de s’ouvrir. Comparer L5 A103–106 et A114–115.
- [RE86](re86-review-bd7359e1.md) `bd7359e19d5cfd8358f7f853a3975dffd5f0b03d`, run 48549146496. 299 tests, 561 actions sur huit niveaux identiques à F, 4,4/5. À L8 A411 le changement 16 × 10 vers 19 × 7 prépare une largeur de 22 pour toucher le magenta en (10, 21). Vérifier A430 puis A448–452 et A458–466, où garder la couleur demande un passage plus étroit.
- Les deux revues comparent les textes hérités et les composés de la même action. Les Check et Observed antérieurs sont identiques. Tous les Observed de ces deux jeux restent réservés.
