# CN04 · Distinguer la pièce, le coin et la destination

**3,7/5 sur les 240 actions** de la [source ff6c10c2](https://github.com/yannick-fontan-1981/sra-playground/tree/ff6c10c2c608c22e34ee54207ff3cfa46998e1a8). [Rejeu depuis le niveau 1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559430935/job/149201928986) · [Archive native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559430935/artifacts/16413227824) · [Matrice des 720 champs](CN04-full-ff6c10c2.json.gz) · [Référence de même portée](CN04-full-1bdb9353.md) · [Barème](../../sic-choice-rationale-109/explainability-rubric.md)

Les six niveaux sont terminés en 18, 43, 32, 43, 55 et 49 actions. Trace, effets, préfixes et budgets concordent avec F. Le contrôle TypeScript et les 18 tests de la série passent. Empreinte SHA-256 de l’archive `b22f0a83ad62c5ae0144b22519724a070dcac04c140a2f7fbdfab0e672d36150`.

## Bilan par champ

| Champ | Blanc proposé | Orange conservé | Ce qui reste à résoudre |
|---|---:|---:|---|
| Why | 215 | 25 | Les 18 essais partagés et les 7 rotations dont le témoin n’est pas numéroté |
| Check | 222 | 18 | Les essais partagés sans attente composée |
| Observed | 0 | 240 | L’objet suivi, son changement exact ou la preuve d’assemblage disparaissent du retour générique |

Aucune admission dans le registre. Clarté 3,5, fidélité 4, enchaînement 3, preuves 3,5 et présence décisive 4,5. Le calcul de présence trouve 36 moments complets sur 40, pour 32 formes de choix. Les quatre moments incomplets sont A29, A31, A62 et A94, privés de Check composé.

Les 176 Why et 149 Check modifiés ont été relus dans l’ordre par variante et repère individuel face au même héritage. Les 395 autres jugements ont été reconduits après contrôle d’identité des textes et de leurs preuves utiles. Pour les 240 gestes, les commandes, les références de décision, les listes de preuves citées et les contrôles natifs concordent avec la référence. Les 480 observations publiques sont identiques. Les vues de la revue précédente sont réutilisées après cette comparaison. Les seuls changements des faits de choix concernent les cellules de comparaison des huit essais sans pièce active identifiée (A1, A19, A30, A32, A66, A98, A146 et A192) et le repère de la pièce en A93. Les mesures et le choix de chaque trajet sont conservés.

Le producteur privé `choice-port-pairing.ts` réutilise le vocabulaire existant et les minima du modèle retenu après rotation. Les tests CN04 sous `sic-port-pairing-clarity.test.ts` sont restaurés et complétés. Les tests PORT sont conservés séparément sous `sic-paired-passage-clarity.test.ts`.

## Actions à ouvrir dans Playground

Les numéros A sont globaux. Les coordonnées ci-dessous sont en ordre ligne, colonne, depuis 1.

**L1 A1→2 et A5→7, mêmes numéros locaux.** Le Check A1 hérité « Compare each piece’s position and orientation after the command. » devient « Identify the pieces at row 4, column 4 and row 10, column 14. Compare the position of each piece and the orientation of each piece. » Chaque repère provient d’une cellule solide distincte du modèle de départ. Le résultat de A1 peut ensuite servir à A2. A5 fournit la mesure du quart de tour horaire. Il reste deux pressions à partir de A6, puis une en A7. Le Why A7 reste orange tant que le lecteur doit deviner que « the earlier action » est A5.

**L2 A28→32 et A39→40, locales 10→14 et 21→22.** La fin du premier trajet ne termine pas le niveau. Les essais A29 puis A31 et le retour ambigu de A30 doivent demeurer distincts. A39 sélectionne la pièce en L sur une cellule réelle en (11, 13). Le coin de la boîte en (5, 13) est vide. L’ancien composé « The origin of the footprint of this piece needs to reach row 13, column 9. » devient « The top row of this piece and its leftmost column must meet at row 13, column 9. » Le but final reste conditionné au déplacement d’autres pièces. En A40 le coin doit d’abord atteindre (6, 13).

**L3 A80→83 puis A92→93, locales 19→22 puis 31→32.** A80–82 approchent le chevauchement. A83–92 le mettent à l’épreuve. A93 replace la pièce sans recouvrement des matières solides. Au départ de ce dernier geste, l’ancien repère (4, 16) appartient aussi au connecteur d’une autre pièce. Les empreintes obtenues par `placedPorts` identifient (4, 17) comme cellule propre à la pièce à déplacer.

- Hérité A93 « Check that the top-left corner of the piece moves from row 4, column 15 to row 4, column 16 on the grid while the other pieces stay in place. »
- Composé A93 « Find the piece containing the solid cell at row 4, column 17. Its top row and its leftmost column meet at row 4, column 15. Check that this point moves to row 4, column 16 and the other pieces keep their positions. »

**L4 A117→121, locales 24→28. L5 A153→155 et A167→170, locales 17→19 et 31→34.** Les pressions sont décomptées pour une orientation précise. A167 sélectionne une autre pièce, celle qui tourne en A168. Le témoin de commande reste A153. Les trois pressions restantes s’appliquent à cette nouvelle pièce.

**L6 A202→203, A212 et A234→240, locales 11→12, 21 et 43→49.** La cellule blanche se déplace de (11, 8) à (11, 10). Son origine historique ne prouve pas la position actuelle. En A212 le point suivi part de (15, 10), doit atteindre (14, 10) au prochain retour puis (12, 6) au bout des sept mouvements. Après la sélection A234, le trajet final compte six gestes, jusqu’à A240. Les deux premières images confirment les poses et les huit paires. « SIC completed level 6. » ne les restitue pas.

## Reprise commune

Commencer par résoudre le témoin de rotation à partir du retour exactement cité, A7→5, A55→53, A120→118 et A155, A168–170→153. Ne jamais prendre la dernière observation par défaut. Reprendre les 18 essais partagés (A29, A31, A62–65, A94–97, A142–145 et A197–200) puis les résultats de position, de transformation, de chevauchement et d’assemblage. Les [contre-épreuves de la référence](CN04-full-1bdb9353.md#reprise-commune-et-contre-épreuves) restent applicables. Après l’intégration, rejouer depuis le niveau 1 et confirmer les six préfixes avant toute admission.
