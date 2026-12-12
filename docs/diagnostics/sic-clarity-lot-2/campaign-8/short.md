# Série 4 · Les effets à vérifier et la suite du plan

Les 32 gestes relus ici correspondent à six reformulations blanches et 26 nouveaux constats. Les six textes raccourcis comptent ensemble 483 mots contre 1 105 en C7 et 299 dans les versions héritées, en séparant les mots aux espaces. Le détail des trois champs de chaque décision est dans le corpus de comparaison C8. Les [reçus](../campaign-4/sources.json) de `bdb3c184` fournissent les choix, les retours et les grilles. La [lecture avant commande](../../../../src/sic/concise-projection-en.ts) reconstitue les clauses d’origine avec leurs références et vérifie qu’elles correspondent au choix capturé. Aucun retour de la commande en cours ne peut en modifier le motif ou le contrôle.

## SK48 · Les pièces qui bougent et celles du modèle

Reçu 16460451199. En L6 A212 et en L7 A301, le Why hérité situe le support et deux arrivées, puis prépare le prochain contact. Les Why C7 de 200 et 199 mots répètent les coordonnées déjà visibles dans les Check. Chaque nouvelle formulation compte 77 mots. Elle reprend la confirmation de la commande précédente, le déplacement du support horizontal sur la liaison visible, les deux correspondances sur trois et la conséquence d’une omission dans la route retenue. Le calcul ne démontre pas que toutes les autres routes échoueraient.

Les Check de 124 et 123 mots restent précis mais longs. Les deux Observed conservés donnent chacun les deux arrivées et l’état partiel de l’ordre. Le prochain contact arrive après un geste à A213, avec une pièce en (26, 35). Après A301, il faut deux gestes. A302 raccourcit le support sans déplacer les pièces, puis A303 en amène une en (14, 41). La formulation doit conserver ce délai.

En L7 A286 et A293, les deux Why C7 de 74 mots restent intacts. Le Check hérité de 18 mots se limite à l’extrémité et à une pièce. Le Check C7 répète les deux axes sur 141 mots. Le nouveau contrôle de 76 mots situe les deux extrémités du support vertical puis donne chacune des quatre arrivées avec sa couleur. La vérification de l’ordre vertical porte sur trois pièces. L’autre axe garde deux correspondances sur trois.

À A286, la pièce bleue doit arriver en (26, 29), à côté des trois autres sur la colonne 32. À A293, les quatre arrivées sont sur la colonne 26. L’alignement ne suffit donc pas à identifier les trois membres de l’ordre. Les Observed conservés vérifient les quatre arrivées et l’ordre vertical. Les contacts A287 et A294 confirment respectivement les positions (20, 29) et (32, 41) annoncées par les Why.

## CWSE L5 · Une perte temporaire ouvre la suite

Reçu 16460240699. Les Why hérités de 57 et 44 mots situent la perte et les prochains gains. Les versions C7 de 222 et 202 mots ajoutent les déplacements et changements de couleur déjà détaillés dans les Check. Les versions de 95 et 82 mots conservent la justification par le retour précédent, les gains, le prochain objectif et la conséquence simulée du retrait de la commande.

À A113, Left doit faire passer la pièce verte au violet en ligne 4, colonne 13. Le modèle prévoit de perdre cette correspondance et d’en gagner une en ligne 8, colonne 10. Le total reste à quatre sur huit. Le Check localise les effets et la couleur à comparer. Le retour confirme les deux variations. Le plan prévoit encore de satisfaire les huit récepteurs.

À A114, le clic au pixel (50, 56) doit ajouter deux correspondances, en ligne 4, colonne 7 et ligne 8, colonne 9. En ligne 8, colonne 10, une pièce cyan en remplace une autre. Ce récepteur reste satisfait et ne compte pas comme troisième gain. Le Check maintient les vérifications du curseur, du faisceau et des positions. Le retour confirme six sur huit. Le geste suivant doit gagner la ligne 8, colonne 11, ce qu’A115 réalise.

Les Check de 124 et 102 mots restent blancs. Ils demandent encore un effort de lecture. Les deux Observed restent orange. Les relevés dynamiques en pixels omettent les gains et la perte que l’anglais hérité situe sur la grille. L’effet de chaque geste est plus facile à suivre dans les nouveaux Why, mais la preuve des transferts entre cases d’une même couleur reste limitée.

## COLM · Le réordonnancement précède la pose

Reçu 16459728108. En L5 A78, le Why C7 de 82 mots compare les deux prévisions minimales de 17 et 12 cases sur trois groupes. Le Check attend jaune, violet, rouge de haut en bas dans la colonne 4. L’anglais hérité constate le changement d’ordre et la stabilité des cellules posées. La composition C7 compte seulement 27 pixels modifiés. Le [constat proposé](../../../../src/sic/observed-reorder.ts) lit séparément les deux grilles et l’enveloppe active. Il vérifie que les autres cellules restent identiques, que les couleurs distinctes changent d’ordre dans la même colonne et qu’une seule règle testée reste compatible. Le jaune remonte devant le violet et le rouge. A79 s’appuie sur cette disposition pour un second changement avant le décalage vers la colonne 5. A78 ne prouve encore aucune suppression.

Pour chaque geste retenu, le Why situe la préparation et le Check nomme les couleurs dans l’ordre attendu. Ces deux textes sont conservés. Chaque mesure doit établir la colonne et l’ordre lu indépendamment de la commande suivante. Les contrastes chronologiques ont motivé les avis individuels suivants.

- L1 A11–12. Deux changements conduisent au rouge en tête avant le déplacement vers la gauche.
- L2 A18. Le vert en tête suffit avant la gauche. A22–23 préparent cette fois le jaune en tête. A28–29 préparent le vert avant la droite. A32–33 ramènent le rouge en tête avant la pose sur place.
- L3 A35 et A43. Le jaune passe devant le cyan et le rouge. Les colonnes actuelles sont 4 et 1. Les décalages suivants vont dans des directions opposées pour rejoindre la colonne 3.
- L4 A61–62 préparent le rouge en tête avant la droite. A65–66 amènent le jaune avant une pose directe. A74–75 préparent le vert avant la gauche.
- L5 A78–79, puis A82–83. Le rouge en tête précède la droite, le violet en tête précède la gauche. A86 prépare le rouge avant la pose dans la colonne actuelle.
- L6 A94 prépare le cyan avant la droite. A97 prépare le violet avant la pose. A101–102 préparent le cyan avant la pose.

À A32–33, A74–75 et A101–102, le texte hérité décrivait seulement une région de neuf pixels et deux autres régions. Dans les vingt autres cas, il signalait un changement d’ordre sans nommer les couleurs. Le constat retenu donne les deux séquences, la colonne et la limite de l’inférence aux règles testées. Aucun vote n’est produit par le lecteur. Les répétitions entre le Why et le Check et les explications de l’effacement après pose restent à étudier.

## Contrôles ciblés

Les [six tests](short.test.mjs) couvrent des supports synthétiques, le remplacement sur un récepteur déjà satisfait et les trois reçus réutilisés. Les vérifications refusent notamment une preuve absente, un futur retour, une arrivée dupliquée, une continuation contradictoire, une seconde image non analysée, une permutation ambiguë et la modification d’une cellule hors du groupe. Les lectures individuelles sont confrontées à `planReading` ou `measuredStep`. Les signatures antérieures restent du ressort du projecteur et de la conservation historique.
