# ZIPP · les 101 gestes du reçu f12a6fb9

La [matrice des 303 verdicts](ZIPP-native-review-f12a6fb9.json.gz) couvre les six niveaux du [rejeu 48479074026](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479074026/job/148922689429). Les 42 gestes de la [revue précédente](../series-07/ZIPP-review-f12a6fb9.md) ont conservé leurs 126 jugements après comparaison des textes, faits, preuves et observations. Les 59 ajouts sont A9–23, A28–64 et A71–77.

| Champ | Blanc proposé | Orange | Limite |
| --- | ---: | ---: | --- |
| Why | 78 | 23 | Le lien imposé reste anonyme sur 22 clics. A24 réutilise un indice d’un autre niveau sans expliquer la continuité du tracé. |
| Check | 100 | 1 | Seul A24 décrit une pièce qui se déplace sans montrer le segment recherché. |
| Observed | 0 | 101 | Le texte perd le segment, ses deux bornes ou sa contribution à la victoire. |

**Note de 3,5/5 sur les 101 actions** selon la [grille du dépôt](../../sic-choice-rationale-109/explainability-rubric.md). La clarté vaut 3. Les coordonnées aident à retrouver les options, mais les longues raisons répètent la règle. La fidélité vaut 3,5. Le texte distingue le test de couverture d’une règle acquise et garde les voisins possibles à A68. L’enchaînement vaut 3. Les 80 continuations citent le retour précédent, tandis que le lien entre A24 et A25 reste implicite. L’utilité des preuves vaut 3. Les vingt-deux exclusions disposent d’une preuve précise qui ne parvient pas au lecteur. La couverture vaut 5 pour les 42 moments mécaniques complets sur 42. Aucune admission n’est activée.

## Lecture dans Playground

A désigne la séquence globale. Les actions locales commencent à un à chaque niveau. Dans les coordonnées des cases, la ligne précède la colonne. Les coordonnées brutes des tableaux de preuves utilisent (x, y) à partir de zéro.

| Niveau | Globales | Locales | Fil de lecture |
| --- | --- | --- | --- |
| 1 | A1–8 | 1–8 | Le départ autorise un lien supplémentaire. La fin est différée à A4 et le choix d’A5 préserve une entrée et une sortie. |
| 2 | A9–23 | 1–15 | À A9, deux voisins restent possibles. À A10, la restriction touche le voisin écarté. À A13, les deux liens concernent la tête actuelle. |
| 3 | A24–38 | 1–15 | Un témoin de A9 oriente le premier clic. A25 part du bout du tracé ainsi étendu. A36 laisse encore deux cases à parcourir avant l’arrivée. |
| 4 | A39–53 | 1–15 | À A40, le premier trajet complet n’exclut pas les autres voisins. A47 évite l’arrivée prématurée. A48 préserve les deux liens de la case centrale visée. |
| 5 | A54–77 | 1–24 | À A54 et A68, la première branche examinée ne fournit pas le premier trajet complet. A69 identifie une même case fragilisée par deux choix. |
| 6 | A78–101 | 1–24 | A78 retient un trajet parmi des possibilités. A79–82 révèlent la lacune des liens imposés. A83 diffère l’arrivée et A101 ferme le tracé. |

**A1, L1 locale 1.** « The current passage model rules out the other neighboring clicks. » devient « The step of the other neighbor at row 2, column 1 would conflict with the required connection of the current model. » Le lecteur trouve le clic écarté mais doit deviner le lien à préserver. Le calcul impose au tour 0 la liaison de la première case vers sa voisine de droite (`e:0`). La case de départ ne reçoit qu’un lien dans ce calcul. Au tour 1, la descente (`e:1`) est donc retirée. L’exclusion ne se déduit pas du tracé gagnant.

**A10 et A13, L2 locales 2 et 5.** A10 ne passe pas par (3, 2). Ses deux liens vers (2, 2) et (4, 2) sont déjà requis. À A13 ces mêmes liens concernent la case occupée, dans un calcul lancé à A11. Cette fois le lien d’entrée fait partie des deux. Il serait faux de parler de deux sorties restant à tracer.

**A24 et A25, L3 locales 1 et 2.** Le témoin antérieur est A9, L2 locale 1, clic brut (14, 34). L’héritage d’A24 attribue à cet ancien témoin le clic présent, brut (26, 10). Le composé évite cette confusion mais n’explique pas la tête du tracé. La mesure indépendante retrouve le nouveau segment au pixel brut (20, 10). Le contrôle natif `measure_prepared_return` reste à `matched: null`. L’intégration commune doit vérifier que le témoin conserve sa commande propre et que l’arrivée à A24 devient l’origine d’A25.

**A68 et A69, L5 locales 15 et 16.** À A68, les deux voisins ont respectivement deux et trois liaisons disponibles. Le premier trajet complet passe par le second. Aucun motif détaillé d’échec de la première branche n’est conservé. À A69, les clics en (2, 2) et (3, 1) laisseraient à (3, 3) une seule liaison. La case intermédiaire exige une entrée et une sortie. Le Check précise les deux bornes, de (3, 2) à (3, 3). Le retour confirme cette liaison au pixel brut (27, 28). Le compteur de 88 pixels ne la décrit pas.

## Contrôles et suite

Le ZIP de l’artefact `16369212927`, source `f12a6fb95fee7a6fc53da59ca81f8b7ea83c6def`, contient 13 367 077 octets. Son SHA-256 recalculé est `9e75291629c1d07678c3f44688113864d01ce09158bcc5d981db7502e93fcf7f`. TypeScript et tests ciblés passent. Traces, effets, préfixes et budgets concordent avec F. Les 101 lignes natives, 606 empreintes de textes, 202 empreintes publiques et 100 jonctions sont vérifiées.

Les six plateaux de départ et les 101 retours ont été examinés dans la palette publique. Les 95 extensions ordinaires conservent le tracé antérieur. Les six dernières liaisons sont présentes à l’index 0 de chaque animation de fin. Pour le rendu commun, tester la perte d’une ancienne liaison à A69 et l’absence de l’image décisive à A101. Le progrès officiel seul ne suffit pas à confirmer le dernier segment.

Dans `v6-trace-field-mechanics.ts`, un lien est retiré lorsqu’une de ses bornes possède tous ses liens requis. `reduction_witnesses` situe le retrait et les tours strictement antérieurs. `degree_requirements` donne le nombre imposé. `allowedEdges` donne les coordonnées. Ces faits privés sont disponibles sur les 22 cas et permettent de corriger le classement initial en défaut commun. Prochaine action, contrôler les 22 Why du correctif privé sur le nouveau rejeu depuis L1 et comparer l’identité des 281 autres champs.
