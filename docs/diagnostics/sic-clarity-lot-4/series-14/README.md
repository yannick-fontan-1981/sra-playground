# Série 14 — repères visibles et reprises de livraison

Source `39bb2c629a198fc8a1d2b2d4c1c1e800e1d3c96b`. [Run 48556879253](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48556879253/job/149188414504), [ZIP 16409464813](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48556879253/artifacts/16409464813), empreinte vérifiée `sha256:91814974c724f59c211c8ae665d6fafe5ecb9d70e8117e3e150b70c0c273f4e7`. Les journaux restent dans le ZIP. [Reçu](receipt.json) avec les comparaisons, les bornes de niveau et les préfixes.

Compilation et 70 tests réussis. Rejeux indépendants depuis le niveau 1 avec un seul processus. Commandes, effets, préfixes et budgets identiques à F sur chaque jeu.

| Jeu | Niveaux | Actions | Présence aux moments repérés |
|---|---:|---:|---:|
| S5I5 | 8 | 252 | 52/52 |
| WA30 | 9 | 613 | 102/106 |

La présence mesure le contenu disponible. Les verdicts de lecture portent séparément sur Why, Check et Observed. Aucun registre commun activé.

[S5I5](S5I5-native-review-39bb2c62.md) L7 A214. Le Check remplace (13, −5) par (13, 1), premier pixel de la partie visible de la barre (3 × 8). À A249 le modèle a 32 barres mais seules 27 sont visibles. [Comparaison sur 12](../series-12/S5I5-native-review-0cbd3acd.md). 245 Why, 252 Check et 3 Observed proposés sur 252 actions, 4,0/5. Le carré symétrique garde une ambiguïté à A219.

WA30 L8 A452. L’explication générique d’une position contredite est remplacée par les coordonnées de la prévision (ligne 14, colonne 11) et de l’autre porteur observé après A451 (ligne 12, colonne 11). À A570 les deux encres sont identiques. Le seul fait établi est l’absence de confirmation du repos sur la case testée. Les 613 paires d’images avant/après et les 612 jonctions ont été rapprochées du journal avec les empreintes des textes. Le jugement éditorial complet attend le dernier passage.

Prochaine action — contrôler le bras réellement déplacé de S5I5 A219 et les attentes WA30 A379–380. La version de ce reçu ne situe pas encore le départ de l’autre porteur pendant ces deux attentes.
