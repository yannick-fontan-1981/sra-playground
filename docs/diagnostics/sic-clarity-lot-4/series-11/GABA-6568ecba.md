# GABA — du point de rotation au dépôt

**3,9/5 sur 447 actions, six niveaux et 1 341 champs** au SHA `6568ecba126890753873a2e692d428cbcb946483`. [Reçu et ZIP](README.md) • [Matrice des comparaisons](GABA-6568ecba.json.gz) • SHA-256 `8c5dbb3208180ac9a6f56db6c66f9b568709d6f4ec9f1dd1d6c943efdd238783`.

La [matrice précédente](../series-10/GABA-a60842f2.json.gz) porte sur les mêmes gestes. Pour chaque geste, comparer l'hérité et le composé, le texte précédent en cas de changement, puis les projections, les preuves et le retour. Les positions dans les faits sont des couples colonne, ligne à partir de zéro. Le texte anglais nomme la ligne puis la colonne à partir de un. La référence de l'action précédente est liée au retour capturé, jamais déduite d'un numéro de révision.

| Source | Clarté | Fidélité | Enchaînement | Preuves | Couverture | Note | Blanc proposé Why / Check / Observed |
|---|---:|---:|---:|---:|---:|---:|---:|
| a60842f2 | 3,5 | 4 | 3 | 3,5 | 5 (47/47) | 3,8 | 201 / 428 / 2 |
| 6568ecba | 3,5 | 4 | 3,5 | 3,5 | 5 (54/54) | 3,9 | 219 / 447 / 2 |

La portée initiale A1–14 à 3,5/5 reste historique. Lecture dans l'ordre des phases, regroupement des formulations répétées par variante et vérification de chaque instance avec ses valeurs. Les actions décisives ont été confrontées à leurs textes développés. Les contrôles de pixels sur tout le parcours complètent les inspections visuelles ciblées. Ce travail ne certifie pas le viewer. Les listes et les retours génériques pèsent sur la clarté et la continuité. La fidélité bénéficie des témoins antérieurs, de la distinction entre test et connaissance et de la conservation des égalités. Aucune activation dans le registre.

## Lecture chronologique

| Niveau et actions globales | Ce qui fait avancer ou interrompt la lecture |
|---|---|
| L1 A1–47 | Premier test d'accroche. Le pion atteint le pivot en A8. A9 change la colonne de trois tuiles en ligne. A14 libère. Suivre ensuite la tuile unique en A23–30, son déplacement avec le pion en A31–38 et sa libération en A39. A44–47 ne demandent aucune rotation. |
| L2 A48–84 | Le départ Right prend trois mouvements contre cinq pour Up. Deux tuiles isolées sont déposées en A58 puis A64. Le groupe qui suit requiert le pivot A78 avant A84. |
| L3 A85–151 | A89 produit une colonne provisoire. A97 rétablit une ligne pour A106. A108 montre la case bloquée du pion. À A135, c'est la tuile au-dessus de lui qui ne peut remonter. Le détour par la colonne 8 prépare la remontée. |
| L4 A152–239 | Down et Left coûtent sept mouvements. A166 puis A174 ne permettent pas encore le dépôt. A175 conserve le décalage à droite jusqu'à A180. Le groupe coudé A186–191 exige trois points distincts. A214–215 distinguent une case bloquée puis une case occupée. |
| L5 A240–345 | Trois rotations successives A249–251. Plus tard, A281 a déjà la forme demandée. Le groupe s'étend à droite du pion, à l'opposé du dépôt voulu. A284–285 le basculent à gauche avant A289. Même distinction A319→322→323→325. |
| L6 A346–447 | Deux vérifications Up sans déplacement. A348 revient au transport. A356 réfute la prise de quatre cases. Après le dépôt A366, les trois cases séparées restent sur place jusqu'à A383. A409 prépare la libération A417. A430 et A437 préparent la dernière livraison A447. |

## Trois champs indépendants

- **Why A30**. L'hérité s'arrêtait à « The planned placement is at row 3, column 2. » Le composé ajoute « The same offset should align the tile with the receiving cell at row 3, column 2 when the controlled piece reaches row 3, column 3. » Les deux positions projetées montrent le même décalage à gauche, sans autre rotation. Si une autre rotation intervient, seul le prochain pivot est annoncé. La construction pour A281 et A319 utilise séparément la pose du groupe et les deux rotations encore inscrites dans `turnPath`.
- **Check A187**. L'hérité demandait un déplacement sans changement d'orientation. La formulation intermédiaire reliait trois sites par deux « and ». Le composé énumère « row 9, column 3, row 9, column 2, and row 8, column 2 » et situe le pion et les autres groupes. Dix-neuf attentes de groupes coudés ont changé. Un groupe rectiligne conserve les deux extrémités. A356 attend bien quatre changements avant d'observer le résultat.
- **Observed A356**. L'hérité distingue une tuile attachée sur quatre, trois immobiles et le plan recalculé. « 24 pixels changed. The return contradicted the prediction after Space. » perd ces faits et reste orange. Seuls les deux constats A346–347 améliorent la localisation de la pièce immobile et l'invalidation de l'indicateur. L'unique trame de chaque retour est identique à l'entrée et `observationFacts.peers` vaut zéro. Le Check évite donc l'allusion héritée à d'autres pièces. Les Why de ces deux actions restent orange.

## Pourquoi partir sur le côté en A357

Le retour de A356 réfute le groupe mais permet d'apprendre sa séparation. Le signal `matched` de la garde autorise cette mesure. Le verdict expérimental reste `refuted`. Le contour de la tuile en (ligne 2, colonne 2) passe de l'encre 7 à 6. Les trois cases suivantes restent à 7. La comparaison des deux références dans `recentSplit` n'est valable que pour la première action du nouveau plan.

L'hérité demandait de livrer le groupe. Le nouveau Why dit « Action 356 showed that 1 of 4 tiles changed color, so SIC revised the plan. The held tile at row 2, column 2 cannot enter the occupied cell at row 3, column 2 with Down. » L'appel à `cargoClearance` réutilise le plateau libre et les autres groupes du planificateur. Le virage provient du trajet retenu avant A357. La route complète de 91 commandes et l'approche de neuf mouvements ont des horizons distincts. Les deux départs latéraux sont à égalité.

Parmi les 21 Why de détour modifiés depuis a608, **18** localisent la case qui empêche le changement de direction immédiat. En A292–293 et A329 le virage est localisé, mais Down est libre à court terme. Conserver l'orange tant qu'aucune comparaison retenue n'explique pourquoi différer ce geste. Même réserve pour les listes de sites plus lourdes qu'une plage héritée et les longues énumérations A133 et A256.

## Contrôles et demande commune

Les 447 empreintes de ligne, 2 682 empreintes de textes, 894 observations publiques et 446 jonctions sont vérifiées. Les commandes, les états et l'hérité restent identiques à `745d9eb4`. Pour les 445 gestes de transport, contrôler le centre et le contour des pièces aux points de la grille, la translation ou la rotation et les positions au dépôt. Les six sorties sont visibles sur `publicAfter.frames[0]` en A47, A84, A151, A239, A345 et A447. Les traces brutes sont dans les ZIP.

À l'intégration, tester A346–347 avec zéro puis un homologue, A356 avec la séparation puis sans changement de couleur, A447 avec et sans témoin visuel. Préserver le verdict de séparation, la pose tenue et les groupes immobiles. Une animation de fin ou une quantité de pixels ne prouvent pas à elles seules la pose. Pour les listes, proposer au rendu commun une plage pour trois points colinéaires contigus, puis vérifier que le coude A187 et une ligne trouée ne sont pas réduits à deux extrémités.
