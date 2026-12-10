# SIC · Lot 2 · Deuxième campagne

La [PR 319](https://github.com/yannick-fontan-1981/sra-playground/pull/319) a livré la v382. La branche du lot a avancé de `e0069cdb` à `8ba33093` sans réécriture. Le registre de `68e774ac` et le rapport de [48573613590](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba515` ont les empreintes publiées. Le [décompte reproductible](campaign-2/baseline.mjs) donne [5 676 admissions et 5 988 champs en attente](campaign-2/baseline.json) sur les 11 664 champs. Les notes du premier passage restent attachées à leur propre source.

**Rejeu 2 validé** · [48603060246](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603060246) sur `11e9a7be`, artefact 16432706171. Typage et 306 tests, 18 niveaux, 203 actions. Les [42 résultats de SEQN](campaign-2/seqn.md) et les 60 contrôles de MEMO concordent avec les reçus. Le Check de R11L A2 doit être réadmis séparément. La version locale de SEQN arrêtée à A42 est remplacée par le reçu GitHub complet.

**En cours** · Confronter les [33 résultats physiques](campaign-2/physical.md) au [rejeu 3](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603492783) sur `b0598931`. Réserver RE86 A419. Le rejeu 4 ne concerne que R11L, où la lecture des quarts a été regroupée par résultat et couleur. Les [92 contrôles de SS07](campaign-2/ss07.md) et la variante de CATL dans [les sept autres revues](campaign-2/next-1.md) restent isolés pour intégration commune. Aucun de ces avis ne modifie encore la couleur du texte. Ne pas rejouer les 109 jeux ni publier sur cette branche.

---

## Archive du premier passage · consignes d’intégration déjà exécutées

# SIC — lot 2 : ce que le lecteur peut vérifier

**22 jeux, 143 niveaux, 3 888 actions et 11 664 champs.** Les parcours ont été contrôlés depuis L1 par petites séries sur les sources du tableau. Ils retrouvent les commandes, les images publiques, les retours officiels et les préfixes par niveau de [F](https://github.com/yannick-fontan-1981/sra-playground/commit/4f9d2632957dfafcb9752a870435ca91d6ac4bc4). Ce résultat n’est pas une campagne unique sur la dernière tête.

**Les 139 raisons manquantes sur F ont désormais un texte dynamique :** 97 dans R11L, 41 dans UPST et une dans CATR. Le [rejeu des priorités](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48470168870) porte sur 290 actions. Les absences sont résolues ; seules les formulations qui expliquent mieux la décision sont proposées au blanc.

[Actions exactes dans Playground](PLAYGROUND.md) · [Registre par jeu, SHA et artefact](review-index.json) · [Reprise](REPRISE.md) · [Tests à intégrer en commun](common-integration.md)

## Trois passages à lire dans l’ordre

| Jeu · niveau · action de session | Ce qu’il faut regarder | Why | Check | Observed |
|---|---|---|---|---|
| [R11L](r11l-proof-delta-046ec049.md) · L4 · A42 → A43 → A44 | Le motif attendu au centre (33, 56) manque à A42. A43 exclut le placement refusé (20, 59), change la sélection, puis A44 déplace la pièce liée. À A43, le cadre de 5×5 ne montrait que le motif immobile ; celui de 35×24 montre les deux marqueurs, la pièce et la destination. | O / B / O | B / B / B | O / O / O |
| [UPST](upst-delta-046-review.md) · L3 · A28, L4 · A38–40 | À A28, l’hérité disait « reachable ». « reaches » promettait un contact. « can reach » retrouve la distinction et localise la pièce rouge (32, 35) : deux compagnons deviennent accessibles. À A38–39, « 1 other piece » remplace « 1 smaller piece » : 4 = 4 puis 5 = 5. À A40, fermer fait passer un tour, mais le résultat doit encore nommer la croissance de 9 à 13. | B pour les quatre | B pour les quatre | O pour les quatre |
| [CATR](catr-review.md) · L5 · A111 | L’hérité commence par le panneau. Le nouveau Why explique pourquoi le plan vise sept cadres : six occupés sans progression, puis un autre visible en (38, 6). Le contrôle (11, 48) est entre le bleu et l’orange. Check vise cinq cadres sur sept après ce clic ; les deux échantillons s’écartent de trois pixels chacun, le bleu reste à gauche et l’orange à droite. L’hérité conserve le changement de relation et les déplacements. | B | B | O |

**B** = blanc proposé pour ce champ ; **O** = conserver l’hérité orange. Les verdicts sont distincts. R11L A43 reprend la raison déjà composée sur 5c et corrige sa preuve visuelle sur 046. À UPST, le dernier delta touche uniquement Check A28 et Why A38–39. Les dossiers distinguent la comparaison avec l’hérité de celle avec la version composée précédente.

## Avis par jeu et par champ

**5 566 champs proposés au blanc sur 11 664.** Les 6 098 autres comprennent les candidats absents, incomplets ou moins utiles que l’hérité. Ce ne sont pas des compteurs de couleurs affichées. Les notes sont provisoires, sur 5, sans moyenne de versions différentes.

| Jeu et dossier | Niveaux | Actions | Note /5 | Why | Check | Observed | Source → run |
|---|---:|---:|---:|---:|---:|---:|---|
| [R11L](r11l-proof-delta-046ec049.md) | 6 | 97 | 3,5 | 41 | 85 | 0 | [4373f85f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) |
| [UPST](upst-delta-046-review.md) | 6 | 72 | 3,0¹ | 50 | 59 | 14 | [4373f85f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) |
| [CATR](catr-review.md) | 6 | 121 | 3,3 | 38 | 106 | 0 | [cb1edcea](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206) |
| [AR25](ar25-delta-127b6c07-98fad8da.md) | 8 | 255 | 4,2 | 255 | 255 | 0 | [98fad8da](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48480804182) |
| [BP35](bp35-delta-127-review.md) | 9 | 397 | 3,3 | 162 | 262 | 0 | [127b6c07](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475960666) |
| [CATL](catl-review.md) | 6 | 48 | 3,9 | 32 | 48 | 0 | [dcbcd84b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475070372) |
| [CGWL](cgwl-proof-delta-b1b076.md) | 6 | 167 | 3,6 | 107 | 149 | 0 | [b1b076c9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48488819982) |
| [COLM](colm-delta-c410d7e4-eac52f90.md) | 6 | 103 | 3,6 | 67 | 94 | 0 | [eac52f90](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707) |
| [COMB](comb-review.md) | 6 | 90 | 3,7 | 86 | 86 | 5 | [d693e563](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482544000) |
| [CONN](conn-delta-5eeb12da.md) | 6 | 66 | 3,3 | 7 | 66 | 12 | [5eeb12da](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479635078) |
| [CWSE](cwse-delta-b209-d693.md) | 6 | 195 | 3,9 | 177 | 141 | 0 | [d693e563](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482544000) |
| [DNOI](dnoi-review.md) | 6 | 59 | 1,6 | 0 | 0 | 0 | [b2094b93](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48477801292) |
| [LOGI](logi-review.md) | 6 | 30 | 4,0 | 30 | 30 | 0 | [a988df13](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48483478029) |
| [M0R0](m0r0-review.md) | 6 | 210 | 1,6 | 0 | 0 | 0 | [b2094b93](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48477801292) |
| [MEMO](memo-delta-98-a988.md) | 6 | 60 | 3,8 | 60 | 0 | 0 | [a988df13](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48483478029) |
| [RE86](re86-review-bd7359e1.md) | 8 | 561 | 4,4 | 561 | 561 | 0 | [bd7359e1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549146496) |
| [RECR](recr-delta-eac52f.md) | 6 | 134 | 3,7 | 107 | 121 | 61 | [eac52f90](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707) |
| [SELE](sele-review.md) | 6 | 117 | 3,8 | 88 | 93 | 27 | [eac52f90](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707) |
| [SEQN](seqn-review.md) | 6 | 46 | 3,9 | 42 | 42 | 0 | [dd6b4115](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48491114876) |
| [SK48](sk48-review-24cb2043.md) | 8 | 348 | 4,0 | 332 | 338 | 1 | [24cb2043](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48506315389) |
| [SNAR](snar-review-8216c070.md) | 6 | 163 | 4,1 | 163 | 163 | 0 | [8216c070](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768) |
| [SS07](ss07-review.md) | 8 | 549 | 2,5 | 2 | 340 | 0 | [a7382ae9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487009279) |
| **Total** | **143** | **3 888** | | **2 407** | **3 039** | **120** | |

Les retours physiques de R11L et CATR ont été vérifiés sur les sources des rejeux indiqués. Leurs notes restent liées à 046ec049, source des textes relus. La vérification du transport des faits laisse intacts les trois champs.

¹ La note UPST porte sur [5c4e6597](upst-review.md). Les trois champs modifiés ont été relus sur 046ec049 ; les 213 autres sont identiques. Les compteurs intègrent le delta, sans inventer une seconde note.

## Ce que les derniers rejeux ont permis de vérifier

- [SNAR](snar-review-65c45cd3.md) : A8 cite le mouvement vu à A6 malgré le retour immobile A7. À A158, l’obstacle occupe le passage écarté ; à A159 il n’y est plus. L’évitement est donc raconté au passé. [A105 sur 8216c070](snar-review-8216c070.md) relie l’attente, le passage encore occupé et l’ouverture à droite, sans comparer les coûts de deux cartes différentes.
- [RE86](re86-review-6e0047b4.md) : A33 explique l’exclusion de Left, occupé en (37, 28). À A155, « prepares the assigned placement » devient « Down reduces the distance… ». La pose passe de (34, 22) à (34, 25) pour une cible en (16, 31). Les 39 Why de trajet conservent aussi l’immobilité possible des autres pièces, prouvée par 62 comparaisons. [Dix changements de forme sur bd7359e1](re86-review-bd7359e1.md) distinguent le contact prévu, le passage qui conserve la couleur et le retour à la taille finale.
- [SK48](sk48-review-24cb2043.md) : à A172, la pointe atteint la ligne 41. Dire seulement qu’au prochain contact elle atteindra 41 ne permettait pas de comprendre la suite. Le texte dit désormais « Up should shorten the vertical support at pixel (38, 5) from pixel (38, 47) to pixel (38, 41) at the next contact. » La preuve vient de la pose projetée juste avant le contact, pas d’une observation future. À A102 les pièces restent fixes ; à A105 la bleue change de ligne.

| Source du rejeu | Tests ciblés | Parcours depuis L1 | Delta de texte face au reçu précédent |
|---|---:|---|---|
| [SNAR · 65c45cd3](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48503388745) | 292 | 6 niveaux · 163 actions | 6 Why et 1 Check |
| [RE86 · 6e0047b4](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48505029560) | 292 | 8 niveaux · 561 actions | 39 Why après les 42 du premier delta |
| [SK48 · 24cb2043](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48506315389) | 295 | 8 niveaux · 348 actions | 137 Why et 13 Check |
| [SNAR · 8216c070](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768) | 297 | 6 niveaux · 163 actions | A105 seul Why modifié |
| [RE86 · bd7359e1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549146496) | 299 | 8 niveaux · 561 actions | Dix Why de forme |
| [R11L, UPST et CATR · 4373f85f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) | 303 | 18 niveaux · 290 actions | Textes identiques à 046. Trois comparaisons de cadres CATR à reprendre |
| [CATR · cb1edcea](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206) | 304 | 6 niveaux · 121 actions | Même texte. Les cibles de référence précèdent le clic pour les 36 retours |

Les suites de tests se recoupent. Les totaux par jeu ne comptent chaque geste qu’une fois. Le [lecteur d’essai](common-candidates/observed-priority/review.md) compose 110 résultats et rejette 103 variantes incorrectes. Huit comparaisons sont commentées. Aucun de ces essais isolés n’augmente les avis au blanc.

## Priorités de l’intégration commune

Le [rapprochement des dossiers des cinq lots](rapprochement-observed.md) propose de commencer par le refus de R11L A42 et de contrôler ensuite les deux actions qui le suivent.

1. **Décrire l’effet physique acquis.** Le principal manque concerne Observed. À CONN A44, « SIC completed level 3 » perd la diagonale jaune de l’animation ; à CATR A111, le nombre de pixels modifiés ne décrit pas l’écartement des échantillons. Tester les alternatives séparément, sans les concaténer ni utiliser l’image du niveau suivant.
2. **Restaurer les contrôles manquants.** [DNOI](dnoi-common-candidate.md) et [M0R0](m0r0-candidate.md) ont respectivement 59 et 210 Check absents. Leurs candidats isolés ne sont pas activés. À M0R0 A181, distinguer l’obstacle mobile de la plaque ; à DNOI A42/A59, conserver les deux transformations de couleur différentes.
3. **Identifier qui agit et quand.** À [SS07 A41](ss07-common-candidate.md), la prochaine réflexion revient à une autre pièce. À SK48 A96→97, des pixels et des commandes identiques masquent deux essais différents. Les [17 groupes de tests et les 14 cas SS07](common-integration.md) détaillent les faits à conserver et les contre-exemples.

## Portée de la vérification

Les journaux restent dans les artefacts Actions. Chaque ligne de [l’index](review-index.json) rattache les dossiers aux sources, aux empreintes, aux numéros de run, aux coûts par niveau et au résultat vérifié. Pour CATL, seul son résultat valide dans la série dcbcd84b est utilisé ; les deux autres jeux de cette tentative ont été corrigés et rejoués. COMB et CWSE ont des reçus natifs vérifiés sur d693e563 malgré un échec d’export HTML, puis leurs preuves ont été récupérées. Les tentatives en échec ne valent pas validation d’un parcours.

Les contrôles d’images portent sur les exemples précisés dans les dossiers. L’égalité d’une empreinte permet de réutiliser une inspection antérieure ; elle ne vaut pas observation à l’écran de chaque action. Aucun navigateur en direct n’est revendiqué. [Le contrôle du périmètre](source-boundary.json) compare les objets Git des éléments communs à la base de la PR #318. Les modifications du lot ne changent ni les registres d’admission ni les notes publiques. L’intégration sur main, la campagne complète et la publication attendent le rapprochement des cinq lots.
