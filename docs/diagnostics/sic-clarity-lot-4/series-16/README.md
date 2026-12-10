# Série 16 — distinguer deux pièces qui se chevauchent

Source `ff6c10c2c608c22e34ee54207ff3cfa46998e1a8`. [Run 48559430935](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559430935/job/149201928986), [ZIP 16413227824](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559430935/artifacts/16413227824), empreinte vérifiée `sha256:b22f0a83ad62c5ae0144b22519724a070dcac04c140a2f7fbdfab0e672d36150`. Les journaux restent dans le ZIP. [Reçu](receipt.json) avec les comparaisons, les bornes de niveau et les préfixes.

Compilation et 18 tests réussis. Rejeux indépendants depuis le niveau 1 avec un seul processus. Commandes, effets, préfixes et budgets identiques à F sur chaque jeu.

| Jeu | Niveaux | Actions | Présence aux moments repérés |
|---|---:|---:|---:|
| CN04 | 6 | 240 | 36/40 |

La présence mesure le contenu disponible. Les verdicts de lecture portent séparément sur Why, Check et Observed. Aucun registre commun activé.

[CN04 avant](CN04-full-1bdb9353.md) · [CN04 après](CN04-full-ff6c10c2.md). 240 gestes et 720 champs, 176 Why et 149 Check modifiés. Les 395 autres champs sont identiques. 3,7/5 contre 3,2/5 sur la même portée. 215 Why, 222 Check et aucun Observed proposés en blanc.

L3 A92 puis A93, rangs 31 et 32. Le repère de la colonne 16 était partagé. « Find the piece containing the solid cell at row 4, column 17. » Le coin se déplace de la colonne 15 à la colonne 16 sur la même ligne. La cellule qui permet de trouver la pièce et le point servant à mesurer le déplacement sont distincts.

Les tests de CN04 et PORT ont désormais deux noms distincts. Les douze contrôles historiques de CN04 sont rétablis, trois contrôles ajoutés et les trois de PORT conservés. Aucune modification du producteur PORT dans ce passage.

Prochaine action commune — vérifier le témoin de rotation de L5 A168 par la référence exacte de A153 et le distinguer des mesures au retour de A167. Garder les 18 Check absents et les 240 Observed en orange.
