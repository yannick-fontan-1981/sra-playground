# SIC · Lot 2 · Cinquième campagne

[Notes, cinq axes et périmètre des 22 jeux](campaign-5/BILAN.md) · [Dernières vérifications et action suivante](REPRISE.md) · [Dix décisions avec textes et preuves](campaign-5/verdicts.json)

**4,23/5 de lecture en moyenne** sur 22 jeux. Les estimations ciblées portent sur 231 gestes. La présence des trois textes, des faits et des références antérieures est contrôlée sur les 1 120 moments décisifs de la chronologie. Il reste 25 Check à composer sur ces moments. Les admissions atteignent **9 859 blancs sur 11 664 champs**, dont trois Why et sept Observed supplémentaires. Les 1 805 autres champs restent orange.

## Quatrième campagne

La [projection sur 7a8d6011](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48657804950) a vérifié le passage de 8 421 à 9 849 blancs. Les [1 428 nouvelles admissions et 243 reformulations](campaign-4/review-index.json) ont conservé les positions précédemment signées. Les [1 269 renouvellements à texte identique](campaign-4/account.json) ne sont pas des gains. La régression distincte de la recomposition historique de SPOR a été corrigée pendant la cinquième campagne.

---

# SIC · Lot 2 · Troisième campagne

Sur **11 664 champs** de 22 jeux, **8 421 sont blancs et 3 243 restent orange**. La couverture passe de 51,95 % à 72,20 %, soit +20,25 points. La part des anciens champs orange effectivement remplacée est de 42,14 %. Tous les 6 059 emplacements précédemment admis conservent une signature valide.

| Champ | Blanc avant | Orange avant | Blanc après | Orange après | Gain |
|---|---:|---:|---:|---:|---:|
| Why | 2 485 | 1 403 | 2 661 | 1 227 | +176 |
| Check | 3 218 | 670 | 3 489 | 399 | +271 |
| Observed | 356 | 3 532 | 2 271 | 1 617 | +1 915 |
| **Total** | **6 059** | **5 605** | **8 421** | **3 243** | **+2 362** |

La lecture suivie change davantage que ne le montre le seul taux de migration. **1 520 actions** présentent trois champs blancs, contre 309 au départ. Sur 1 744 autres, deux champs sont blancs. Il en reste 373 avec un seul et 251 sans aucun. Les trois premiers jeux totalisent 1 008 nouvelles admissions. Sur SS07, les 92 Check expérimentaux de la deuxième campagne ont tous un avis positif après revue. Quarante-deux reprennent la formulation expérimentale, cinquante ont évolué et trente autres s’ajoutent.

Les [2 381 avis signés](campaign-3/admissions.json) comprennent **2 362 nouvelles admissions** et **19 reformulations de textes déjà blancs**. Parmi les nouveaux blancs, 2 150 reprennent une composition différente et 212 retiennent, après comparaison, une formulation déjà disponible sur RE86, AR25 et SNAR. Les 19 reformulations portent sur R11L (5), CWSE (2), RECR (7) et CONN (5). À part, 168 autres signatures ont changé à texte identique. Avant synchronisation, les entrées des 61 autres jeux présents dans le registre initial sont inchangées.

## Synchronisation finale

Le 10 décembre 2026, la branche `codex/sic-clarity-lot-2` contient tous les commits de [main à 1e48ce6c](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01). Après le présent commit documentaire, elle compte **37 commits d’avance et 0 de retard**. La dernière vérification du code porte sur [b28e6b13](https://github.com/yannick-fontan-1981/sra-playground/commit/b28e6b13ae99d72f614b28fe474096d9abc3bfad). Le [reçu de synchronisation](campaign-3/post-main.json) conserve les sources de chaque contrôle et la comparaison qui précédait ce commit (36 et 0).

Après les validations du lot à [65c62187](https://github.com/yannick-fontan-1981/sra-playground/commit/65c62187d5a6de454e4228a4b2ba48f889b468ea), les quatre commits apportés par la [PR #320](https://github.com/yannick-fontan-1981/sra-playground/pull/320) ont été intégrés par la fusion [ee25188f](https://github.com/yannick-fontan-1981/sra-playground/commit/ee25188fd76ad129dad35f9a6eaae93462fd54e6), dans le sens main vers le lot 2. L’historique des deux branches est conservé. Trois fichiers de composition et le registre étaient communs aux deux séries de changements. Les signatures des 22 jeux sont identiques avant et après rapprochement. Les deux seules entrées modifiées par rapport au registre de fin de campagne concernent SS01 et SS05 (+29 signatures nettes). Le fichier commun passe de 19 728 à 19 757 signatures. Ce total porte sur les jeux ayant des entrées dans le fichier et ne mesure pas la couverture globale du site.

Les [298 gestes de COLM et CWSE](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644560653) ont été rejoués depuis L1 car ces deux jeux croisent la famille modifiée sur main. Aucun changement des commandes, faits, critères, preuves ou formulations. Les deux Why de CWSE A120 et A174 qui diffèrent du registre de fin de campagne 2 sont bien repris par les avis de la campagne 3. La comparaison isolée avec l’ancien registre ne décide pas de leur admission.

Le [contrôle de la branche synchronisée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644790579) sur [dfc9453d](https://github.com/yannick-fontan-1981/sra-playground/commit/dfc9453d1c973d88ac7532e786c061facee5f08d) retrouve les 22 mêmes bilans de partie et régénère le registre à l’octet près, avec zéro cas non résolu. L’empreinte SHA-256 est `4823aa1a44cf4540058098675f8d60e4872415e0811176a17ddda0cae844722e`. Le contrôle de types, les **397 tests et contre-épreuves**, la continuité sur 26 témoins et le [contrôle Chromium](PLAYGROUND.md) réussissent. Les 31 signatures de SS01 et SS05 sont retrouvées après composition. Les témoins de CASC et SC25 restent hors des nouvelles conditions de contact.

La [vérification des décisions historiques](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645183304) a nécessité d’actualiser les empreintes de six fichiers de source dans leurs reçus. Le fichier historique servi au navigateur reste identique. Le contrôle couvre les 942 champs de FT09, SPOR et ESCT et les 15 champs de cinq récupérations. La [construction finale de Playground](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646083838) les vérifie de nouveau et réussit les trois tests du [module d’import](campaign-3/common-integration/README.md), dont les refus de preuves périmées, absentes ou permutées. Les 2 876 adresses distinctes et les 1 918 références de retour sont prêtes pour la prochaine projection commune.

Le lot 2 n’a pas été fusionné vers main. La campagne des 109 jeux et la publication restent réservées à l’intégration coordonnée des cinq lots.

## Ce qui est plus facile à suivre

* **SS07**. Le geste immédiat peut libérer un but pour le partenaire. À A446, le maintien de la pièce verte conditionne la poussée de l’orange. À A498, la libération change ce que SIC doit vérifier.
* **BP35 et M0R0**. Les déplacements du terrain et de la pièce sont séparés. À M0R0 A198, l’ouverture arrive maintenant. La traversée dix gestes plus tard est encore une projection.
* **RE86 et SK48**. Le lecteur peut distinguer ce qui s’est passé comme prévu de ce qui invalide une partie de la route. À RE86 A419, la dimension est correcte mais la couleur contredit le plan. À SK48, la mesure de A12 sert à choisir A13.
* **R11L et SEQN**. R11L A52 distingue neuf marques modifiées, quatre marques couvertes par une projection et une position finale inconnue. SEQN A3 explique le report de la direction opposée et le choix de la direction la moins testée.

## Les 22 jeux

Les colonnes Why, Check et Observed donnent le nombre de champs **blancs / orange**. La [lecture par jeu](campaign-3/lecture.md) compare trois formulations d’un même geste et motive les notes. La moyenne simple passe de 3,70 à 4,06 sur 5. Les notes sont des estimations éditoriales ciblées et provisoires, sans modification du barème publié sur le site. La couverture complète de quatre jeux ne suffit pas à leur attribuer 5/5.

| Jeu | Note sur 5 | Why | Check | Observed | Nouveaux blancs | Blancs reformulés | Actions entièrement blanches | Reçu |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [SS07](campaign-3/reviews/SS07.json) | 2,5 → 3,3 | 92 / 457 | 462 / 87 | 327 / 222 | +539 | 0 | 20 / 549 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16452492956) |
| [BP35](campaign-3/reviews/BP35.json) | 3,3 → 3,8 | 162 / 235 | 336 / 61 | 274 / 123 | +348 | 0 | 41 / 397 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16450184376) |
| [M0R0](campaign-3/reviews/M0R0.json) | 2,6 → 3,3 | 16 / 194 | 52 / 158 | 103 / 107 | +121 | 0 | 13 / 210 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451980242) |
| [RE86](campaign-3/reviews/RE86.json) | 4,4 → 4,5 | 561 / 0 | 561 / 0 | 147 / 414 | +125 | 0 | 147 / 561 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451580747) |
| [SK48](campaign-3/reviews/SK48.json) | 4,0 → 4,2 | 332 / 16 | 338 / 10 | 162 / 186 | +161 | 0 | 148 / 348 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453675695) |
| [CWSE](campaign-3/reviews/CWSE.json) | 3,9 → 4,3 | 180 / 15 | 193 / 2 | 176 / 19 | +231 | 2 | 169 / 195 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16451794644) |
| [AR25](campaign-3/reviews/AR25.json) | 4,3 → 4,5 | 255 / 0 | 255 / 0 | 131 / 124 | +129 | 0 | 131 / 255 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451580747) |
| [CGWL](campaign-3/reviews/CGWL.json) | 3,6 → 3,8 | 107 / 60 | 149 / 18 | 38 / 129 | +38 | 0 | 36 / 167 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453675695) |
| [CATR](campaign-3/reviews/CATR.json) | 3,6 → 3,7 | 47 / 74 | 116 / 5 | 46 / 75 | +17 | 0 | 41 / 121 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451980242) |
| [SNAR](campaign-3/reviews/SNAR.json) | 4,2 → 4,5 | 163 / 0 | 163 / 0 | 147 / 16 | +139 | 0 | 147 / 163 | [6766a502](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48638017193/artifacts/16453532025) |
| [COLM](campaign-3/reviews/COLM.json) | 3,6 → 3,8 | 67 / 36 | 96 / 7 | 35 / 68 | +37 | 0 | 20 / 103 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272) |
| [SELE](campaign-3/reviews/SELE.json) | 3,8 → 4,1 | 88 / 29 | 93 / 24 | 111 / 6 | +84 | 0 | 85 / 117 | [5ac1cee0](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639498092/artifacts/16451449081) |
| [DNOI](campaign-3/reviews/DNOI.json) | 2,8 → 4,1 | 57 / 2 | 59 / 0 | 59 / 0 | +111 | 0 | 57 / 59 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451980242) |
| [CONN](campaign-3/reviews/CONN.json) | 3,3 → 3,7 | 7 / 59 | 66 / 0 | 44 / 22 | +32 | 5 | 7 / 66 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451770647) |
| [RECR](campaign-3/reviews/RECR.json) | 3,7 → 4,0 | 107 / 27 | 121 / 13 | 99 / 35 | +38 | 7 | 94 / 134 | [5ac1cee0](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639498092/artifacts/16451449081) |
| [COMB](campaign-3/reviews/COMB.json) | 3,7 → 4,1 | 86 / 4 | 86 / 4 | 82 / 8 | +77 | 0 | 80 / 90 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272) |
| [CATL](campaign-3/reviews/CATL.json) | 3,9 → 4,1 | 48 / 0 | 48 / 0 | 0 / 48 | +16 | 0 | 0 / 48 | [07a60099](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48630514247/artifacts/16448086377) |
| [MEMO](campaign-3/reviews/MEMO.json) | 4,0 → 4,3 | 60 / 0 | 60 / 0 | 60 / 0 | +60 | 0 | 60 / 60 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451073699) |
| [UPST](campaign-3/reviews/UPST.json) | 3,5 → 3,8 | 53 / 19 | 62 / 10 | 57 / 15 | +10 | 0 | 51 / 72 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272) |
| [LOGI](campaign-3/reviews/LOGI.json) | 4,0 → 4,3 | 30 / 0 | 30 / 0 | 30 / 0 | +30 | 0 | 30 / 30 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451073699) |
| [SEQN](campaign-3/reviews/SEQN.json) | 4,4 → 4,6 | 46 / 0 | 46 / 0 | 46 / 0 | +12 | 0 | 46 / 46 | [530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272) |
| [R11L](campaign-3/reviews/R11L.json) | 4,2 → 4,5 | 97 / 0 | 97 / 0 | 97 / 0 | +7 | 5 | 97 / 97 | [01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451073699) |

## Priorités de la campagne 4

1. **SS07** conserve 766 champs orange. Commencer par les 337 Why du suivi de route, la sélection après transfert, les réflexions à A221 et la condition qui autorise la sortie d’un appui. Un seul champ nouveau peut compléter une action. Il faut vérifier le lien causal avec l’action suivante.
2. **M0R0 et BP35** conservent 459 et 419 champs orange. M0R0 compte 178 champs de suivi de route et 129 pour les déplacements d’obstacle. BP35 a 109 Why de propagation locale à rattacher au prochain arrêt. Mettre en évidence la raison de préférer cet arrêt et ce qui réfuterait ce choix.
3. **RE86, SK48 et CGWL**. Pour RE86, les 414 champs encore orange sont des Observed, dont 137 sur le placement assigné. Pour les deux autres jeux, prouver l’ordre des contacts et la séparation entre proximité et transport effectif.
4. **Finitions ciblées**. DNOI A2–3 manque de justification concise du départage. CATL garde ses 48 Observed orange. UPST demande une justification plus précise du moment où il faut attendre ou ouvrir. Sur les jeux déjà blancs, commencer par alléger les répétitions de coordonnées et de mesures.

Les [3 243 emplacements restants](campaign-3/remaining.json) sont rangés par jeu, critère, champ et plages d’actions. Les intervalles servent à relire les cas, jamais à commander le jeu.

## Source et validations avant synchronisation

Le [registre 8e8e62bf](https://github.com/yannick-fontan-1981/sra-playground/commit/8e8e62bfe27d3a11ce58c4e096d0c4fb77dd167c) a été recalculé sur le [contrôle 48642399265](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265). Les [rapports détaillés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265/artifacts/16453634552) et [l’index par jeu](campaign-3/review-index.json) donnent les SHA, les exécutions et les preuves. L’étape de comparaison exige l’identité octet pour octet du fichier JSON régénéré. Le registre porte l’empreinte SHA-256 `3bd1fd257be39b36d3f3747bd685093f85433e5656d517d6498b2be3313c4d6d`.

Les parties sélectionnées ont été rejouées depuis L1 sur cinq sources successives. Le registre assemblé est contrôlé sur ces reçus. Les 143 niveaux conservent les commandes, les retours publics, les animations, les préfixes, les séries et les budgets. Les [temps par niveau](campaign-3/account.json) restent sous les limites initiales. Le rapport le plus élevé entre coût natif et plafond est celui de RE86 L7, 21 791 ms sur 29 000 ms. Les 22 exécutions retenues cumulent 1 248,948 secondes. Le pic mesuré est de trois groupes de rejeu simultanés. Entre le premier départ retenu et le dernier contrôle de rendu, 1 h 06 min 33 s se sont écoulées, attente et travail éditorial inclus. Les [horodatages](campaign-3/native-timing.json) distinguent le travail des machines et l’attente.

Le contrôle de types, les 357 tests et contre-épreuves et `npm run test:sic-continuity` sur les 26 archives témoins ont réussi. Les [essais intermédiaires](campaign-3/README.md) restent documentés. Aucune perte de champ blanc ni régression de parcours n’a été observée dans le lot. Les autres jeux n’ont pas été rejoués pour cette campagne.

Le [contrôle Playground](PLAYGROUND.md) associe une partie R11L en direct et la relecture des 3888 actions des 22 jeux dans le composant de production. Le rendu concorde sur 11664 champs, 11656 comparaisons de pixels et 435 activations de liens. Les clics sur les preuves sont ciblés. [Synthèse du navigateur](campaign-3/browser.json).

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

## Lecture par jeu

Les notes avant sont celles des premières revues sur leurs SHA respectifs. Les notes après évaluent la clarté des passages relus, avec une attention particulière aux refus, aux changements de plan et aux effets différés. Ce sont des estimations éditoriales ciblées. Les colonnes de champs indiquent **blanc / orange** après admission. Le lien de chaque jeu détaille les exemples et les réserves. Les états provisoires figurant dans les notes par jeu restent attachés à leur date de revue.

| Jeu | Note /5 avant → après | Why | Check | Observed | Gain | Reçu |
|---|---:|---:|---:|---:|---:|---|
| [R11L](campaign-2/centres.md) | 3,5 → 4,2 | 96 / 1 | 97 / 0 | 91 / 6 | +85 | [`ad9a5958`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48605177814/artifacts/16434320397) |
| [UPST](campaign-2/upst.md) | 3,0 → 3,5 | 53 / 19 | 62 / 10 | 47 / 25 | +38 | [`b0f70823`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601497854/artifacts/16430039607) |
| [CATR](campaign-2/catr.md) | 3,3 → 3,6 | 47 / 74 | 107 / 14 | 38 / 83 | +12 | [`b0f70823`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601497854/artifacts/16430039607) |
| [AR25](campaign-2/physical.md) | 4,2 → 4,3 | 255 / 0 | 255 / 0 | 2 / 253 | +2 | [`b0598931`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603492783/artifacts/16431154637) |
| [BP35](campaign-2/next-1.md) | 3,3 → 3,3 | 162 / 235 | 262 / 135 | 0 / 397 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16418232746) |
| [CATL](campaign-2/next-1.md) | 3,9 → 3,9 | 32 / 16 | 48 / 0 | 0 / 48 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419573776) |
| [CGWL](campaign-2/next-1.md) | 3,6 → 3,6 | 107 / 60 | 149 / 18 | 0 / 167 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419626606) |
| [COLM](campaign-2/next-1.md) | 3,6 → 3,6 | 67 / 36 | 94 / 9 | 0 / 103 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420750406) |
| [COMB](campaign-2/next-1.md) | 3,7 → 3,7 | 86 / 4 | 86 / 4 | 5 / 85 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16418957702) |
| [CONN](campaign-2/next-1.md) | 3,3 → 3,3 | 7 / 59 | 66 / 0 | 12 / 54 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419751962) |
| [CWSE](campaign-2/next-1.md) | 3,9 → 3,9 | 177 / 18 | 141 / 54 | 0 / 195 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16418198733) |
| [DNOI](campaign-2/rewrite.md) | 1,6 → 2,8 | 5 / 54 | 59 / 0 | 0 / 59 | +64 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419626606) |
| [LOGI](campaign-2/restant.md) | 4,0 → 4,0 | 30 / 0 | 30 / 0 | 0 / 30 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420591458) |
| [M0R0](campaign-2/rewrite.md) | 1,6 → 2,6 | 6 / 204 | 44 / 166 | 0 / 210 | +50 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16418957702) |
| [MEMO](campaign-2/centres.md) | 3,8 → 4,0 | 60 / 0 | 60 / 0 | 0 / 60 | +60 | [`11e9a7be`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603060246/artifacts/16432706171) |
| [RE86](campaign-2/physical.md) | 4,4 → 4,4 | 561 / 0 | 561 / 0 | 22 / 539 | +22 | [`b0598931`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603492783/artifacts/16431154637) |
| [RECR](campaign-2/restant.md) | 3,7 → 3,7 | 107 / 27 | 121 / 13 | 61 / 73 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419626606) |
| [SELE](campaign-2/restant.md) | 3,8 → 3,8 | 88 / 29 | 93 / 24 | 27 / 90 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420245596) |
| [SEQN](campaign-2/seqn.md) | 3,9 → 4,4 | 42 / 4 | 42 / 4 | 42 / 4 | +42 | [`11e9a7be`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603060246/artifacts/16432706171) |
| [SK48](campaign-2/restant.md) | 4,0 → 4,0 | 332 / 16 | 338 / 10 | 1 / 347 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420600536) |
| [SNAR](campaign-2/physical.md) | 4,1 → 4,2 | 163 / 0 | 163 / 0 | 8 / 155 | +8 | [`bee68c12`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607372979/artifacts/16434771257) |
| [SS07](campaign-2/ss07.md) | 2,5 → 2,5 | 2 / 547 | 340 / 209 | 0 / 549 | +0 | [`fb3ba515`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420196465) |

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
