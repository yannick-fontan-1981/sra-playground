# SIC · lot 4 · quatrième campagne terminée

[**Bilan**](../pass-4/README.md) · [21 notes et prochaines étapes](../pass-4/review.md) · [99 exemples](../pass-4/examples.md) · [Rendu du panneau](../pass-4/playground.md) · [Intégration commune](../common-integration.md) · [Historique de la passe](../history-pass-4.md)

Sur `codex/sic-clarity-lot-4`, les [neuf groupes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941) valident la source [`f0c2ff2bd74787ec316ee23b91af7d8ab214163e`](https://github.com/yannick-fontan-1981/sra-playground/commit/f0c2ff2bd74787ec316ee23b91af7d8ab214163e). Aucun changement de `src` ni de `scripts` depuis ce gel. Les 21 jeux conservent les 136 niveaux et les 3 882 commandes, effets physiques, états, préfixes et budgets. La [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132918) retrouve les 175 lignes protégées, les 8 551 gestes et les 4 945 poursuites. Les 30 tâches réussissent après relance de SS02 et de l’agrégation, à la suite d’un délai de téléchargement dépassé avant toute commande.

## Ce que le lecteur voit

Les trois champs dynamiques existent sur les 11 646 emplacements. La [revue](../pass-4/decisions.json) propose 2 839 Why, 3 684 Check et 2 953 Observed, soit **9 476 propositions et 2 170 réserves**. Les 35 Check de SS02 sont proposés. Les 905 moments décisifs ont un texte et une preuve pour les trois champs. Les [21 matrices](../pass-4/verify.py) se reconstruisent à partir de la troisième campagne et de ses corrections après fusion.

Le [panneau Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48656850666) affiche **3 045 blancs et 8 601 orange**, contre 3 674 et 7 972 sur la source précédente. Aucune modification des 4 727 signatures du lot. Il reste 629 correspondances à réexaminer avant publication, dont 323 textes inchangés. La [liste exhaustive](../pass-4/recheck.json) localise les cas. Les 6 431 propositions encore orange nécessitent la qualification commune. Aucune fusion vers main ni publication.

## Références vérifiées

Le lot part de `511876cc726bd03807c99f30cf3fd466e884e31b`. Après tous les rejeux, GitHub confirme [main](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Il est intégralement inclus dans le lot. Au 2026-12-10 22:13:45 UTC, la [dernière tête avant ce bilan](https://github.com/yannick-fontan-1981/sra-playground/commit/a376ef0e98cf8334e45108270875626a609d1055) est `a376ef0e98cf8334e45108270875626a609d1055`, avec 63 commits d’avance et zéro de retard. La remise documentaire ajoute un commit, sans fusion artificielle. Le [contrôle de cette remise](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass4.yml?query=branch%3Acodex%2Fsic-clarity-lot-4) indique son SHA exact dans le résumé. [Dernier commit de progress.md](https://github.com/yannick-fontan-1981/sra-playground/commits/codex/sic-clarity-lot-4/docs/diagnostics/sic-clarity-lot-4/progress.md).

## Prochaine action exacte

Commencer par AS66 L1 A1–4. Retrouver la pièce qui répond, son point de départ et son arrêt sans inférer de trajet à partir du nombre de pixels. Reprendre ensuite AS66 A91, A95, A99, A103, A110, A126–127 et A147–153 comme contre-épreuves. Pour ouvrir ces comparaisons, exécuter `python3 docs/diagnostics/sic-clarity-lot-4/pass-4/verify.py AS66 1 2 3 4 91 127 153`. Puis distinguer visuellement les deux associations essayées à GABA A346–347 et raccourcir les exclusions de ZIPP A69. Pour une reprise d’intégration, commencer au contraire par les 237 champs de WA30 et les 200 de ZIPP dans [recheck.json](../pass-4/recheck.json).

[Passage précédent](../pass-3/README.md) · [Intégration de la PR #320](../pass-3/merged/README.md)
