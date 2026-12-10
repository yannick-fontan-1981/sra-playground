# Lot 2 · Quatrième campagne

## Point de départ vérifié

Le 10 décembre 2026, `59d8700bc3d945bf59907c57efd8cf6580f050d9` incluait `main` à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` (37 commits d’avance, aucun retard). Le blob `33c7f1e4cc2c70ee06975b90c0ac1dcf2ca985e9` inclut SS01 et SS05.

Les douze archives du [manifeste précédent](../campaign-3/sources.json) concordent avec leurs empreintes SHA-256. Le recomptage du registre par jeu et par position retrouve 143 niveaux, 3 888 gestes, 2 661 Why, 3 489 Check et 2 271 Observed signés. Sur 11 664 champs, 8 421 sont blancs et 3 243 orange, avec 1 520 gestes entièrement blancs. Les 22 notes donnent 4,0591/5.

La première série examine d’abord les 337 motifs de parcours encore hérités de SS07. Les gestes de sélection, les transferts et les conditions de maintien exigent des preuves distinctes. Une projection de fin de plan ne prouve aucune position au retour du geste.

## Code et contrôles avant admission

Le premier changement [bbcff6c1](https://github.com/yannick-fontan-1981/sra-playground/commit/bbcff6c1b4548924d31b2d3d88d73ca156235b2b) relie le déplacement à l’acteur prévu et le retour au bon geste. Le [rejeu des 22 jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696) est lancé sur [bdb3c184](https://github.com/yannick-fontan-1981/sra-playground/commit/bdb3c184bbfdb9cd1a26e931571075f5c1c4da31). Les [dix groupes](batches.json) reprennent les durées précédentes, avec une exécution séquentielle depuis le début de chaque jeu. La référence et la nouvelle composition sont calculées par deux versions séparées de la grammaire. Les 8 421 signatures initiales ont été vérifiées avant comparaison.

Les [contre-épreuves](common-integration/) couvrent entre autres l’identité du destinataire, les deux bras du réflecteur, le maintien d’une pièce, les arrêts et les changements de commande. Ces tests ne valent pas admission. Le contrôle final vérifie séparément le registre et les champs que Chromium affiche dans Resolution Summary.

## Relectures à partir des premiers rejeux

* [CATR, CONN et SEQN](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696/artifacts/16458204205) ont conservé leurs traces. Les 61 retours de CATR concordent avec les 532 centres de pièces et les 287 cadres examinés. Les 44 textes déjà admis qui changent concernent CONN et SEQN.
* [SNAR, COMB et COLM](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696/artifacts/16459728108) ont les mêmes traces. La lecture retient les 16 observations restantes de SNAR et 12 des 16 champs de COMB. Pour COLM, 27 choix explicitent la préférence entre les colonnes.

Les premiers décomptes concernent les propositions relues. La signature puis le contrôle indépendant du rendu restent à faire.
