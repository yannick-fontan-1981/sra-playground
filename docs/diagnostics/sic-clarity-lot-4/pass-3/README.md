# SIC · lot 4 · troisième campagne du 10 décembre 2026

[Lecture par jeu](review.md) · [104 exemples en anglais](examples.md) · [310 repères Playground](playground.md) · [Transport](transport.md) · [Index contrôlé](index.json) · [Ajouts par champ](delta.json) · [Séries](series.md) · [Remise commune](../common-integration.md) · [Reprise](../progress.md)

## Validation après la PR #320

**[Dernière source commune du lot 4 et de main](https://github.com/yannick-fontan-1981/sra-playground/commit/fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2)** · [21 jeux sur le même SHA](merged/README.md) · [Intégrité des matrices](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646471578) · [Continuité sur la fusion](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644056455).

La PR #320 a été intégrée dans main pendant la remise. Les [neuf groupes après synchronisation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644056113) retrouvent les 136 niveaux et 3 882 commandes sur `fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2`. Les six cent treize commandes de WA30 sont incluses. Seuls deux Why diffèrent des séries de travail, GABA L6 A346/1 et A347/2. Les deux restent orange. Les décomptes et les notes restent donc identiques. Le tableau par jeu décrit les étapes de la relecture. Les [reçus après fusion](merged/replays.json) sont prioritaires pour la dernière exécution.

**21 jeux, 136 niveaux et 3 882 commandes** rejoués depuis L1. Les 11 646 champs ont été comparés sur la même commande et dans l’ordre, avec le texte hérité et les images avant et après. La relecture éditoriale porte sur les variantes de formulation, leurs contre-exemples et les décisions clés. Les appréciations des passages inchangés s’appuient aussi sur la [revue précédente](../second-pass.md). Un contrôle automatique sur l’ensemble du parcours ne constitue pas une lecture individuelle en aveugle des 11 646 formulations.

## Du texte disponible au texte proposé

| Champ | Référence admise v382 | Proposition 2 | Proposition 3 | Gain | Orange 2 → 3 | Part proposée |
|---|---:|---:|---:|---:|---:|---:|
| Why | 2 126 | 2 236 | 2 736 | +500 | 1 646 → 1 146 | 70,48 % |
| Check | 2 578 | 2 752 | 3 642 | +890 | 1 130 → 240 | 93,82 % |
| Observed | 23 | 2 044 | 2 889 | +845 | 1 838 → 993 | 74,42 % |
| **Total** | **4 727** | **7 032** | **9 267** | **+2 235** | **4 614 → 2 379** | **79,57 %** |

La part proposée passe de 60,38 % à 79,57 %. Le décompte donne 2 235 ajouts et aucun retrait supplémentaire par rapport aux décisions de la deuxième passe. Les [retraits de la deuxième passe](../delta.json) font partie de la base. Les 3 571 changements de composition des séries individuelles, puis les deux Why de GABA sur la source commune, incluent aussi des reformulations sans changement de couleur. AS66, LS19 et SS02 concentrent 1 758 ajouts sur les 3 117 champs initialement orange, dont 1 359 restent à reprendre.

Sur les 937 Check initialement absents, 902 ont maintenant un texte composé. Les 35 exceptions sont L1 A6/6 à A40/40 de SS02. Tous les Why et Observed ont un texte. Parmi les 240 Check encore orange, 205 ont un candidat jugé insuffisant. L’orange garde l’hérité avec « Prewritten explanation ». Les victoires, les comptes de pixels et les accords techniques ne donnent aucun droit automatique au blanc.

**Production.** La référence de la version 382 comptait 4 727 champs admis sur 11 646, soit 40,59 %. Après la [PR #320](https://github.com/yannick-fontan-1981/sra-playground/pull/320), le [main intégré](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) ajoute 29 admissions à SS01 et SS05. Les signatures des 21 jeux du lot 4 restent strictement identiques. Le lot 4 n’a ajouté aucune admission. Ni la projection de production ni les propositions ne mesurent la couleur de chaque écran de la branche.

**Rendu constaté.** Sur les 310 actions distinctes du [contrôle Chromium](viewer.json), les fichiers de rendu donnent 100 Why, 122 Check et aucun Observed effectivement blancs, soit 222 sur 930, et 708 orange. La revue en propose 248, 285 et 251 sur ces mêmes gestes, soit 784 sur 930. Cet échantillon ciblé n’est pas représentatif du site. Les 318 visites sur les sources retenues incluent huit renvois. Avant synchronisation, les 342 visites des groupes individuels, y compris les répétitions SC25 et S5I5 et le témoin SK48, contrôlent 1 026 champs et 1 013 images présentes. Les fins de parcours n’ont pas toutes une image supplémentaire. Après synchronisation, 318 visites avec renvois ont permis de contrôler directement 954 champs et 943 images présentes sur le même SHA. Le visualiseur a été exercé dans les builds de branche, sans visite de la version privée en ligne.

## Résultats par jeu

Chaque triplet donne **Why / Check / Observed**. La matrice de chaque jeu est téléchargeable. Le SHA dans la dernière colonne ouvre le job natif. Chaque geste n’est compté que sur sa dernière source retenue.

| Jeu | Niv. | Cmd. | Proposés 2 | Proposés 3 | Orange 3 | Textes modifiés | Note 2 → 3 /5 | Repères | Source |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| [GRIL](GRIL.json.gz) | 6 | 74 | 55 / 60 / 57 | 55 / 69 / 57 | 41 | 13 | 4,2 → 4,2 | [27](playground.md#gril) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) |
| [GARE](GARE.json.gz) | 6 | 56 | 38 / 39 / 40 | 38 / 39 / 40 | 51 | 15 | 4,2 → 4,3 | [31](playground.md#gare) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005431) |
| [PIPE](PIPE.json.gz) | 6 | 84 | 12 / 83 / 83 | 83 / 83 / 83 | 3 | 77 | 4,1 → 4,4 | [10](playground.md#pipe) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) |
| [AS66](AS66.json.gz) | 9 | 161 | 0 / 0 / 0 | 13 / 58 / 15 | 397 | 383 | 1,5 → 3,3 | [12](playground.md#as66) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005404) |
| [CN04](CN04.json.gz) | 6 | 240 | 215 / 222 / 186 | 215 / 222 / 198 | 85 | 12 | 4,2 → 4,4 | [18](playground.md#cn04) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680716) |
| [CRAF](CRAF.json.gz) | 6 | 106 | 106 / 106 / 93 | 106 / 106 / 105 | 1 | 12 | 4,4 → 4,5 | [22](playground.md#craf) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) |
| [FOGW](FOGW.json.gz) | 6 | 173 | 167 / 167 / 99 | 167 / 167 / 99 | 86 | 0 | 4,5 → 4,5 | [8](playground.md#fogw) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) |
| [GABA](GABA.json.gz) | 6 | 447 | 219 / 447 / 310 | 219 / 447 / 441 | 234 | 150 | 4,2 → 4,4 | [25](playground.md#gaba) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005431) |
| [HANO](HANO.json.gz) | 4 | 60 | 60 / 60 / 60 | 60 / 60 / 60 | 0 | 86 | 4,6 → 4,6 | [18](playground.md#hano) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680797) |
| [HPDL](HPDL.json.gz) | 6 | 54 | 45 / 54 / 48 | 54 / 54 / 48 | 6 | 9 | 4,3 → 4,4 | [14](playground.md#hpdl) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) |
| [LS19](LS19.json.gz) | 8 | 332 | 0 / 0 / 0 | 28 / 313 / 280 | 375 | 960 | 1,9 → 3,9 | [9](playground.md#ls19) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005404) |
| [MIND](MIND.json.gz) | 6 | 93 | 93 / 93 / 93 | 93 / 93 / 93 | 0 | 17 | 4,5 → 4,5 | [20](playground.md#mind) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680797) |
| [PORT](PORT.json.gz) | 6 | 116 | 110 / 116 / 110 | 116 / 116 / 110 | 6 | 6 | 4,6 → 4,6 | [14](playground.md#port) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) |
| [S5I5](S5I5.json.gz) | 8 | 252 | 252 / 252 / 205 | 252 / 252 / 205 | 47 | 62 | 4,4 → 4,5 | [16](playground.md#s5i5) | [e80fcf39](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641289155/job/149491325906) |
| [SC25](SC25.json.gz) | 6 | 153 | 151 / 151 / 89 | 151 / 153 / 89 | 66 | 2 | 4,2 → 4,3 | [14](playground.md#sc25) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680716) |
| [SERI](SERI.json.gz) | 6 | 54 | 7 / 49 / 33 | 21 / 49 / 33 | 59 | 21 | 4,0 → 4,3 | [3](playground.md#seri) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) |
| [SKBN](SKBN.json.gz) | 6 | 109 | 39 / 107 / 101 | 108 / 109 / 102 | 8 | 75 | 3,9 → 4,3 | [9](playground.md#skbn) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005457) |
| [SS02](SS02.json.gz) | 8 | 546 | 0 / 0 / 0 | 282 / 506 / 263 | 587 | 1511 | 1,9 → 3,9 | [7](playground.md#ss02) | [59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005406) |
| [TICT](TICT.json.gz) | 6 | 58 | 51 / 54 / 49 | 55 / 54 / 49 | 16 | 4 | 4,3 → 4,4 | [10](playground.md#tict) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) |
| [WA30](WA30.json.gz) | 9 | 613 | 516 / 592 / 288 | 519 / 592 / 419 | 309 | 155 | 4,1 → 4,2 | [18](playground.md#wa30) | [097824bf](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636337796/job/149476376356) |
| [ZIPP](ZIPP.json.gz) | 6 | 101 | 100 / 100 / 100 | 101 / 100 / 100 | 2 | 1 | 4,5 → 4,5 | [5](playground.md#zipp) | [4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) |

## Portée des notes

Le [barème](../../sic-choice-rationale-109/explainability-rubric.md) donne le même poids aux cinq axes. Les quatre premières appréciations s’appuient sur les [cas de lecture](review.md) et leurs [comparaisons en anglais](examples.md). La couverture mesure la présence de trois champs avec preuves préalables aux moments repérés. Elle atteint 862 sur 871. Il manque les contrôles aux actions 6, 8, 9, 13, 15, 20, 23, 34 et 40 de SS02 parmi ces moments. La couverture n’évalue ni l’élégance ni la qualité d’une preuve par rapport à l’hérité.

Ces notes de travail concernent les formulations effectivement reprises et les familles relues. Elles ne remplacent pas la notation commune sur 109 jeux et ne constituent pas une étude auprès de joueurs. AS66, LS19 et SS02 partent des notes historiques de F. La deuxième campagne s’était limitée à leurs archives. WA30 passe d’une appréciation sur 334 champs à une appréciation sur **197 champs distincts** dans la revue actuelle. La différence de note ne mesure donc pas une progression à échantillon constant.

| Jeu | Clarté | Fidélité | Enchaînement | Preuves | Couverture | Moments complets |
|---|---:|---:|---:|---:|---:|---:|
| GRIL | 3,5 | 4,0 | 4,1 | 4,5 | 5,0 | 30 / 30 |
| GARE | 3,7 | 4,0 | 4,2 | 4,5 | 5,0 | 41 / 41 |
| PIPE | 3,7 | 4,5 | 4,1 | 4,7 | 5,0 | 44 / 44 |
| AS66 | 2,5 | 3,0 | 2,5 | 3,5 | 5,0 | 53 / 53 |
| CN04 | 4,0 | 4,5 | 4,1 | 4,4 | 5,0 | 43 / 43 |
| CRAF | 4,0 | 4,5 | 4,3 | 4,5 | 5,0 | 33 / 33 |
| FOGW | 4,0 | 4,5 | 4,5 | 4,5 | 5,0 | 40 / 40 |
| GABA | 4,3 | 4,0 | 4,0 | 4,5 | 5,0 | 54 / 54 |
| HANO | 4,1 | 5,0 | 4,5 | 4,5 | 5,0 | 44 / 44 |
| HPDL | 4,0 | 4,5 | 4,0 | 4,5 | 5,0 | 19 / 19 |
| LS19 | 3,5 | 3,5 | 3,5 | 4,0 | 5,0 | 48 / 48 |
| MIND | 4,0 | 4,5 | 4,5 | 4,5 | 5,0 | 40 / 40 |
| PORT | 4,5 | 4,5 | 4,5 | 4,6 | 5,0 | 20 / 20 |
| S5I5 | 4,2 | 4,5 | 4,2 | 4,4 | 5,0 | 55 / 55 |
| SC25 | 4,0 | 4,1 | 4,0 | 4,2 | 5,0 | 39 / 39 |
| SERI | 4,0 | 4,0 | 4,0 | 4,5 | 5,0 | 22 / 22 |
| SKBN | 4,0 | 4,5 | 4,0 | 4,0 | 5,0 | 17 / 17 |
| SS02 | 3,5 | 4,0 | 3,5 | 4,5 | 4,0 | 34 / 43 |
| TICT | 4,0 | 4,2 | 4,1 | 4,5 | 5,0 | 23 / 23 |
| WA30 | 3,5 | 4,0 | 4,0 | 4,5 | 5,0 | 118 / 118 |
| ZIPP | 4,0 | 4,5 | 4,5 | 4,5 | 5,0 | 45 / 45 |

## Reproduction

Lancer `python3 docs/diagnostics/sic-clarity-lot-4/pass-3/verify.py` depuis le dépôt. [Contrôle indépendant réussi](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642295843) sur [6b36d4bb](https://github.com/yannick-fontan-1981/sra-playground/commit/6b36d4bb86d86144e9d445bab7417cfd5c18aa80). Le script vérifie les empreintes décompressées, les commandes par niveau, les textes hérités, la composition des 3 571 variantes, les positions des preuves et les décomptes. Il compare les 150 intervalles de GABA, les 77 expériences de PIPE, les 62 reformulations de S5I5 et plusieurs cas de réfutation et d’ouverture. L’appréciation rédactionnelle reste celle de la revue.

Une ligne décompressée suit l’ordre du parcours. Son indice à partir de un donne l’action globale. Les colonnes indiquent le niveau, le rang local, le critère, les trois paires [hérité, composé], les indices des observations du choix (0 désigne l’état initial), l’empreinte du repère source et le verdict du contrôle natif. L’index contient les numéros globaux proposés séparément par champ, les références de chaque série, les SHA-256 des matrices et les préfixes par niveau. Les journaux détaillés et les images sont conservés dans les artefacts des exécutions liées.

Les [contrôles de continuité après fusion](merged/continuity.json) ont leur propre périmètre. Les témoins, les relances et les niveaux de continuité ne gonflent pas le total éditorial. Pour retrouver le déroulement de la campagne, consulter le [journal](../history-pass-3.md) et les [séries](series.md).
