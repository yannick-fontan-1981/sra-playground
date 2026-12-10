# SIC — lot 2 | Point de reprise

## Série 17 en vérification

Parent publié `136ad2d6d48ba417c361653db66b44d5d264af3c`. La mesure du retour est désormais exposée dans les trois producteurs privés. R11L A42 sépare la position essayée du centre testé. UPST A28 distingue les pièces du compartiment ouvert. CATR A111 compare les positions des échantillons, celles des pièces et les cadres connus. Le témoin de 046 et ses neuf tests restent isolés. Quatre nouveaux tests de mesure passent sur les cinq gestes. Contrôler le passage effectif des faits dans nativeCheck.observationFacts et les joindre à la décision et au retour exacts. Le rendu et l’admission restent en attente du rapprochement. Le rejeu RE86 de bd7359e1 se poursuit dans le run 48549146496.

**Prochaine action**  Relever le run du dernier changement de replay-request.json. Vérifier les tests et les préfixes F depuis L1 pour R11L et UPST et CATR. Comparer chaque texte modifié au dernier reçu et à l’hérité avec les preuves avant et après. Les avis et les notes du bilan restent liés aux sources précédentes en attendant le contrôle.


## Série 16 en vérification

Parent publié `8216c070312c77c6eb4ed8a8881638178767f7b7`. RE86 sur 6e0047b4 conservait dix Why en orange. Le changement de dimensions à A411 paraissait éloigner le cadre de son objectif. Le trajet choisi réutilise une largeur de 22 pour toucher la source magenta. À A448 la largeur 4 permet un passage entre deux sources en gardant la couleur. Les tests locaux distinguent ces usages et le cas A266. Contrôler les dix textes natifs et vérifier la reprise de taille. SNAR est suivi séparément sur 8216c070, run 48548855768.

**Prochaine action**  Relever le run du dernier changement de replay-request.json. Vérifier les tests et les préfixes F depuis L1 pour RE86. Comparer chaque texte modifié au dernier reçu et à l’hérité avec les preuves avant et après. Les avis et les notes du bilan restent liés aux sources précédentes en attendant le contrôle.


## Série 15 vérifiée sur 8216c070

[Run 48548855768](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768), job 149160137432, source `8216c070312c77c6eb4ed8a8881638178767f7b7`. Typage, 297 tests, 6 niveaux et 163 actions conformes à F. Un seul Why modifié à A105. Le passage à droite vient de s’ouvrir après Espace, tandis que l’autre passage reste occupé. A115, A123 et A149 restent identiques. [Rapport](series15-8216c070-report.json). Revue de note à consigner sur ce reçu uniquement.

## Reprise des retours physiques prioritaires

[Les cinq témoins et neuf tests isolés](common-candidates/observed-priority/README.md) reproduisent les quinze variantes sur le reçu 046. CATR A111 montre l’écartement des deux échantillons sans permutation des couleurs. À UPST A28 un seul compartiment devient accessible, avec deux pièces. À R11L A43, le nouveau marqueur actif ne prouve pas encore le déplacement observé à A44.

Branche `codex/sic-clarity-lot-2` · base main / PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef` · dernière source de code `24cb204382dd0c488c9b8b882632b2e168dcea8f`. Le SHA du commit d’assemblage se lit dans l’historique de ce fichier ; il ne se substitue pas aux SHA des reçus.

**[Bilan par jeu et par champ](BILAN.md) · [320 actions à ouvrir](PLAYGROUND.md) · [Preuves et SHA](review-index.json) · [Remise commune](common-integration.md) · [Historique initial](HISTORIQUE.md) · [État opérateur](operator-checkpoint.json)**

## Périmètre vérifié

Les 22 jeux ont été relus, soit 143 niveaux, 3 888 actions et 11 664 champs. Vérification sérielle depuis L1, à budgets conservés, sur les sources du registre ; aucune extrapolation d’une seule source aux autres jeux. Contrôle des commandes, retours officiels, cadres publics et préfixes F. Aucun Why absent ni preuve future, étrangère ou introuvable sur ces reçus. Les verdicts sont des **propositions de revue**, pas des admissions actives.

## Changements à ouvrir en premier

- [R11L L4 A42–44](r11l-proof-delta-046ec049.md) : après le centre non confirmé (33, 56), le plan écarte le placement (20, 59). A43 montre les deux marqueurs au lieu d’un carré de 5×5.
- [UPST L3 A28, L4 A38–40](upst-delta-046-review.md) : « reaches » devient « can reach » ; « smaller » devient « other » quand les tailles sont égales. Note complète conservée sur 5c ; delta de trois champs sur 046.
- [CATR L5 A111](catr-review.md) : six cadres occupés sans progression expliquent l’attention portée au septième, pixel (38, 6). Le contrôle (11, 48) est situé entre deux échantillons.
- [SNAR L1 A6–8 et L6 A158–159](snar-review-65c45cd3.md) : A7 immobile ne remplace pas le témoin du mouvement A6. Le départ du détour ne prouve pas qu’un obstacle reste en place au geste suivant.
- [RE86 L2 A33 et L4 A155–163](re86-review-6e0047b4.md) : Left est exclu parce que la cible est occupée. Le déplacement qui réduit l’écart est distingué de celui qui atteint la pose ; la stabilité des autres pièces est conservée dans Why et testée dans Check.
- [SK48 L6 A172, L7 A261–262](sk48-review-24cb2043.md) : la destination du contact ne donnait pas le sens du mouvement. Le texte distingue l’extension actuelle du retrait prévu à partir de (38, 47). Après le retrait sans les cubes à A261, A262 explique la limite apprise.

## Derniers contrôles

| Jeu | Source | Rejeu vérifié | Avis Why / Check / Observed | Note |
|---|---|---|---:|---:|
| SNAR | `65c45cd3bc8b6a6478d74b39f79c4425c78a0988` | [48503388745](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48503388745) · 6 niveaux, 163 actions | 162 / 163 / 0 | 3,9 |
| RE86 | `6e0047b498234cd48652034bb1122c15336d7121` | [48505029560](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48505029560) · 8 niveaux, 561 actions | 551 / 561 / 0 | 4,3 |
| SK48 | `24cb204382dd0c488c9b8b882632b2e168dcea8f` | [48506315389](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48506315389) · 8 niveaux, 348 actions | 332 / 338 / 1 | 4,0 |

Le dernier run (job 149012998133, ZIP 16384746059, SHA-256 `bd662cb11cbef17247d0de7b8270411529a70a504088da5dde27b60f2cd9abed`) a passé le typage et 295 tests. [Rapport natif](series14-24cb2043-report.json). SK48 : 50 extensions, 39 retraits et 48 translations explicités, 13 contrôles d’immobilité corrigés, 14 contre-exemples mobiles conservés. Les [résultats des trois jeux avant ces deux reprises ciblées](series12-65c45cd3-report.json) et le [rapport RE86](series13-6e0047b4-report.json) restent disponibles.

**Lot 2 : 5 555 avis favorables** (2 396 Why, 3 039 Check, 120 Observed). Les 6 109 autres emplacements incluent les candidats absents ou insuffisants ; ce chiffre ne mesure pas le nombre d’étiquettes orange à l’écran. Les 139 Why absents sur F dans les trois jeux prioritaires ont un texte produit. Le guide est vérifié sur les index des reçus ; la navigation en direct n’a pas été testée.

## Prochaine action exacte — rapprochement des cinq lots

1. Prendre [les 17 groupes de cas et les 14 sous-cas SS07](common-integration.md), puis rapprocher en premier `common-observed-physical-result` des autres lots. Ouvrir R11L L4 A42–44, UPST L3 A28 et CATR L5 A111. Pour chaque action, comparer les alternatives Observed une à une, sans perdre le motif absent, l’accès créé ou l’écartement des échantillons sans permutation des couleurs.
2. Confronter les candidats isolés DNOI / M0R0 / SS07 aux producteurs partagés avant branchement. Pour la suite propre au lot, conserver à SNAR A103→105 la cible avant attente et la raison réellement consommée au changement de trajet ; opposer A114→115 où la cible ne change pas. Pour RE86 A411 exiger un sous-but prouvé, pas la seule réussite finale.
3. Après rapprochement uniquement : valider champ par champ le registre commun sur les bonnes sources, contrôler les liens et les animations dans le viewer. La fusion sur main, la campagne complète et le site restent à coordonner.

Aucune relance du lot 2 requise pour reproduire ces constats : utiliser les SHA, identifiants d’artefact et empreintes de l’index. Les journaux sont dans les artefacts de run, les comparaisons et échantillons d’images dans les dossiers. [Périmètre Git](source-boundary.json).
