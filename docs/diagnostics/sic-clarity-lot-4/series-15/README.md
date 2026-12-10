# Série 15 — bras visibles, attentes et demandes

Source `e09ef02afc05fd5d1d4b2817136d5da0c77a8ef0`. [Run 48559107195](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559107195/job/149196295083), [ZIP 16411527801](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559107195/artifacts/16411527801), empreinte vérifiée `sha256:f5f44b56188f50e3a6366435901f0855909ff7407b35f55cf1310e2635793f2a`. Les journaux restent dans le ZIP. [Reçu](receipt.json) avec les comparaisons, les bornes de niveau et les préfixes.

Compilation et 112 tests réussis. Rejeux indépendants depuis le niveau 1 avec un seul processus. Commandes, effets, préfixes et budgets identiques à F sur chaque jeu.

| Jeu | Niveaux | Actions | Présence aux moments repérés |
|---|---:|---:|---:|
| S5I5 | 8 | 252 | 55/55 |
| WA30 | 9 | 613 | 109/113 |
| FOGW | 6 | 173 | 40/40 |

La présence mesure le contenu disponible. Les verdicts de lecture portent séparément sur Why, Check et Observed. Aucun registre commun activé.

Le [premier essai](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48558635527) au SHA `f304b755e6915636d358b07d5baf6ad636a49b73` a passé 110 tests, puis le type de la liste des demandes a empêché le rejeu. Les résultats ci-dessus sont ceux du gel corrigé uniquement.

- S5I5 A219. Le centre jaune symétrique ne suffit pas à voir la rotation. Le bras bleu repéré à (49, 30) passe à (46, 33). Le Check et le Why situent à présent un élément mobile.
- FOGW A24–25. Le Check attribuait au pas futur la couleur relevée au départ en A19. Les coins deviennent blancs. La position prévue reste contrôlable sans supposer la persistance du cyan. À A138, la demande validée à A135 est redevenue sombre sur la septième image du retour A137.
- WA30 A379–380. « 2 waiting turns are at most 2 allowed turns » devient un dernier tour d’attente avec la position de l’autre porteur et la case de contact à surveiller. A403 conserve comme témoin de transport la première prise déplacée à A387. La prise actuelle reste à vérifier.

Prochaine action — terminer les matrices pour les trois jeux. Dans WA30, ouvrir le changement de famille A70→81 et les 121 Check qui exigent des positions projetées sans encore les nommer. Vérifier le nouveau reçu depuis L1.

## Revues intégrales

- [S5I5 sur e09ef02a](S5I5-native-review-e09ef02a.md), [base historique complète](../series-12/S5I5-native-review-b525faab.md) et [passage précédent](../series-14/S5I5-native-review-39bb2c62.md). 252 gestes, dix Why ajustés depuis 14 et 746 champs identiques. 4,1/5, 252 Why, 252 Check et 3 Observed proposés.
- [FOGW sur e09ef02a](FOGW-full-e09ef02a.md), [comparaison d2bb9230](FOGW-full-d2bb9230.md). Sur 173 gestes, 123 Why et 51 Check changent. Les 114 panneaux des 38 images de contrôle concordent avec les trois vues natives par échantillonnage au centre de chaque pixel logique. 4,2/5, 167 Why et 167 Check proposés. Tous les Observed gardent l’orange.
- WA30 sur e09ef02a. 178 Why et 39 Check modifiés depuis 14. Le contrôle des 597 positions du porteur et des 511 poses prédites sur les trames ne révèle pas d’écart. A81 conserve une pièce non adjacente dans le modèle. A612 et A613 conservent une position externe ancienne. Ces trois réserves sont distinctes de la position du porteur.
