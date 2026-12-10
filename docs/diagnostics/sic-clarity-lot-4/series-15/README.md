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
