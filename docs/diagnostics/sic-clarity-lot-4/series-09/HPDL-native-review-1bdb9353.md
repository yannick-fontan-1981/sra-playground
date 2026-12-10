# HPDL · relecture complète du reçu 1bdb9353

La source [1bdb9353](https://github.com/yannick-fontan-1981/sra-playground/commit/1bdb93530c95b7e3d682f3fb0fdefb2969759214) atteint les six niveaux en 54 actions depuis L1. La [matrice des 162 verdicts](HPDL-native-review-1bdb9353.json.gz) compare l’anglais hérité à l’anglais composé sur la même action. Le blanc désigne une proposition éditoriale. Les registres et l’affichage restent inchangés.

| Champ | Blanc | Orange | Motif qui subsiste |
| --- | ---: | ---: | --- |
| Why | 25 | 29 | La sortie de recoloration, certaines nuances et le rôle du lancement restent difficiles à identifier. |
| Check | 33 | 21 | Une attente peut indiquer le bon point sans distinguer les deux couleurs ou le rôle de sortie. |
| Observed | 0 | 54 | Le compte de pixels ou la progression officielle masque le résultat mesuré. |

**Note de 3,4/5 pour A1–54.** La [grille du dépôt](../../sic-choice-rationale-109/explainability-rubric.md) donne le même poids aux cinq axes.

| Axe | /5 | Motif |
| --- | ---: | --- |
| Clarté | 2,5 | Les deux points du récepteur et du champ se confondent parfois dans la même phrase. « Color » perd le rôle de sortie à A10. Comparer un arrangement avec lui-même allonge les 54 Why. |
| Fidélité | 3 | Les cycles, les coûts et les nombres d’opérations viennent du choix préalable. « Light gray » et les deux « cyan » brouillent des identités visibles, notamment A29, A39 et A44. |
| Enchaînement | 3 | Le reste du cycle motive A11→12→13. Le résultat ne dit pas quelle valeur justifie le prochain clic. Le lancement perd son rôle de test explicite. |
| Utilité des preuves | 3,5 | Les contrôles et les attentes retrouvent leur preuve sur le plateau. Les retours composés laissent de côté les mesures du champ et de la bande. |
| Couverture décisive | 5 | Les 15 moments du reçu contiennent les trois textes et leurs faits préalables. Cette présence mécanique ne qualifie aucun texte. |

La [revue précédente](../series-04/review-1bdb9353.md) reste historique sur 18 actions. Les 36 ajouts sont A4–23 et A35–50. Les 18 lignes déjà relues conservent exactement leurs textes, faits, références, empreintes publiques et contrôles. La confrontation à la palette fait revenir en orange **sept** de leurs 54 verdicts, les Why A29, A30, A52 et A53 et les Check A30, A52 et A53. Le Check A29 porte uniquement sur le passage au jaune. Il reste proposé blanc. La note de 3,6 de cette revue partielle employait une appréciation éditoriale du cinquième axe. La présente note suit la formule mécanique du dépôt sur les six niveaux.

## Où regarder dans Playground

A désigne l’action globale. La colonne locale repart de un à chaque niveau. Les coordonnées sont les pixels bruts (x, y) de SIC. R1 désigne le premier récepteur, soit l’indice 0 dans `edit.receiver`.

| Niveau | Globales | Locales | Ce que la succession montre |
| --- | --- | --- | --- |
| 1 | A1–3 | 1–3 | R1 gagne une place, R2 change de filtre, puis le lancement teste la couverture de quatre pièces. |
| 2 | A5–9 | 2–6 | R2 passe d’une à trois places en deux clics. R3 doit passer par le jaune avant le rouge. |
| 3 | A10–16 | 1–7 | R1 change sa sortie à droite. Au point (34, 22), R2 atteint successivement deux, trois et quatre places. Les deux filtres suivants précèdent le test. |
| 4 | A17–23 | 1–7 | R1 passe de la capacité au filtre, puis R2 fait de même. Le fait `linked` atteste le modèle de rail lié. Il ne désigne aucun partenaire ou instant précis dans le certificat. |
| 5 | A24–34 | 1–11 | R1 change sa sortie, R2 sa capacité puis son filtre, R4 son filtre et R5 sa capacité. Les deux derniers réglages portent sur la sortie de R6. |
| 6 | A35–54 | 1–20 | R1 règle sa sortie. R2 et R3 règlent chacun capacité et filtre. R4 révèle les deux « cyan ». Suivent R5, la sortie de R6 et les filtres R7 et R8 avant le dernier lancement. |

**L3 A11–13, locales 2–4.** À A11 l’héritage annonce « It needs receiver 2 to use capacity 4. » Le composé ajoute « The planned setting requires 2 remaining changes after Click. » Les trois contrôles à (34, 22) donnent 1→2→3→4. Les valeurs de `remainingAfter` passent de 2 à 1 puis 0. Why et Check sont proposés blancs. La confirmation générique de l’effet reste orange.

**L5 A32–34, locales 9–11.** À A32 l’héritage annonce « It needs receiver 6 to use output color light gray. » Le composé dit « Click should change the color at pixel (59, 29) from the cyan color to the red color. » La cible et le rouge intermédiaire sont mieux séparés. Le mot « color » ne distingue plus la sortie du filtre. R6 occupe [46, 27, 62, 34]. Sa sortie de droite suit le domaine [9, 8, 14] avec 8 attendu à A32 et 14 attendu à A33. Le coût passe de trois à deux commandes, lancement compris. À A34, le modèle compte quatre captures et deux recolorations pour treize pièces. Les opérations prévues ne donnent pas le nombre de pièces recolorées. Le Why de lancement perd « Launch tests that prediction. »

**L6 A39–40 et A44–45, locales 5–6 et 10–11.** R2 suit [10, 11, 9] à (25, 13). Le départ et le but deviennent tous deux « cyan ». À A39 le Check vise le passage du cyan visible 10 au jaune 11, indépendamment de la cible 9. R4 suit [15, 9, 10] à (9, 29). À A45 « The color filter should change from cyan to cyan. » devient « Check whether the filter of the selected receiver at pixel (14, 30) at pixel (9, 29) changes from the cyan color to the cyan color. » Les douze pixels modifiés passent bien de 9 à 10. Le point précis ne résout pas cette confusion. Les deux versions échouent sur l’identité de couleur.

## Preuves et limites

Le [rejeu 48479980776](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479980776/job/148925528423) passe TypeScript et les tests ciblés. Traces, effets, préfixes et budgets concordent avec F. Le ZIP de l’artefact `16370501522` contient 26 679 452 octets. Son SHA-256 recalculé est `0adc71de7fcee063b7ba2ecdb0f97367deda4f5ff288506804f0b7a4698c85bd`.

Les 54 lignes d’audit sont retrouvées par fichier, position, longueur et empreinte. Les 324 empreintes des textes et les 108 empreintes publiques ont été recalculées. Sur les 53 jonctions, le retour public complet et sa référence correspondent au départ suivant. La relecture utilise les observations archivées, sans nouveau rejeu.

Les six planches de contrôle montrent chacune le niveau au départ, avant le lancement et à la première image où le remplissage est mesuré. Les 48 paires avant/après sont recadrées selon `receiverBox`, sans interpolation, dans la palette publique. La mesure `measure(frame, true)` contrôle le point, la valeur, le domaine cyclique, le reste du cycle, la suite et tous les autres champs. Pour une capacité, le point désigne la commande. Le nombre de places se lit sur la rangée inférieure. Les six lancements retrouvent après une étape intermédiaire la séquence entièrement marquée et la bande pleine via `record` et `measureLaunch` sur les images du reçu.

| Action | A3 | A9 | A16 | A23 | A34 | A54 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Index du témoin à partir de 0 | 52 | 124 | 128 | 132 | 164 | 236 |
| Images dans le retour | 78 | 150 | 154 | 158 | 190 | 262 |

## Intégration commune et suite

- **Couleur** — `colorName` dans `src/sic/contact-discoveries.ts` confond 9 (`#68ACEB`) et 10 (`#76DBD8`). Les distinguer dans les deux formes grammaticales à A39–40 et A44–45. Vérifier aussi que 14 (`#88CEA3`, vert clair sur le plateau) se distingue du gris des emplacements à A29–30 et A52–53. Avec une seule nuance bleutée disponible sur le contrôle, le mot « cyan » reste identifiable grâce au point.
- **Observed** — Rendre le champ et sa valeur à partir du retour vérifié, sans remplacer le pas immédiat par le but. À A32, exiger le rouge de R6 et la préservation des autres réglages. Refuser une confirmation si un autre champ change. À A54, retirer le témoin de remplissage et contrôler que seule la progression officielle reste annoncée.
- **Prochaine action** — Comparer les 162 champs au rejeu depuis L1 de la correction privée. Dans `choice-window-coverage-rationale.ts`, rendre le rôle de sortie, séparer les deux points, supprimer la comparaison sans concurrent et nommer le lancement avec Space. Les tests de `tests/sic-window-coverage-clarity.test.ts` opposent sortie et filtre à faits identiques, puis cible et attente immédiate. Cette note ne crédite aucune modification postérieure au reçu.
