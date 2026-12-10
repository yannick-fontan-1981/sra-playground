# PORT · Pourquoi retraverser la même paire

**4,0/5 sur les 116 actions** relues à la [source 0cbd3acd](https://github.com/yannick-fontan-1981/sra-playground/tree/0cbd3acde3adbd5c27c9aea7407f348d7f6c3b32). [Matrice complète](PORT-review-0cbd3acd.json.gz) · [Référence b525faab et tests communs](PORT-review-b525faab.md) · [Tests et rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48555376899/job/149183062863) · [Artefact natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48555376899/artifacts/16410667475)

Le rejeu depuis le niveau 1 gagne les six niveaux en 16, 18, 26, 19, 19 et 18 gestes. Les 26 tests de la série passent. Trace, effets, préfixes et budgets concordent avec F. L’archive a pour SHA-256 `15616ed76bc466c2f13c812c8627a6e37f1ab16758c0e0fa6d62252e10f7d36d`.

## Les 348 décisions éditoriales

| Champ | Blanc proposé | Orange conservé | Motif |
|---|---:|---:|---|
| Why | 110 | 6 | Le passage inverse et le choix de l’interrupteur sont expliqués. Les six essais préparés perdent encore la commande du témoin antérieur. |
| Check | 116 | 0 | La pièce et sa destination sont identifiées. A27 et A111 vérifient le maintien des indicateurs. Les six arrivées distinguent l’animation de la progression officielle. |
| Observed | 0 | 116 | Le retour générique oublie selon le cas le départ, la paire, une animation ou la preuve du contact. Les coordonnées privées du retour restent décalées d’un pixel par rapport au Check. |

Aucune admission d’exécution. Les 60 Why modifiés ont été relus dans l’ordre avec le même héritage, soit 49 approches ordinaires, 9 décisions d’interrupteur et 2 retours. Les 288 autres jugements sont reconduits après identité des textes et des faits pertinents. Pour chaque action, identité des commandes, des références de décision, des 232 publics avant et après, des preuves citées, des attentes et des contrôles natifs avec b525faab. Les vues déjà inspectées sont donc réutilisées. Les ajouts aux faits sont limités à `pairProof` et à `switch.start`, `switch.unpaired`. Les empreintes des lignes du journal et des textes de chaque champ ont été vérifiées.

Clarté 4, fidélité 4, enchaînement 3,5, preuves 3,5 et présence décisive 5 selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Les 23 moments sur 23 ont des textes, des faits et une preuve liée. Les nouvelles formes distinguent A101 et A104 du niveau 4. Le changement de dénominateur depuis 21/21 n’ajoute aucun point.

## Actions à ouvrir dans Playground

Les numéros A sont globaux. Les positions du Why et du Check commencent à 1.

**L2 A26→29, locales 10→13.** À A27, le Why hérité est « An earlier crossing verified this pair. Reusing it gives access to the remaining route. » Le début composé devient « Action 26 confirmed the connection between the opening at pixel (40, 32) and the opening at pixel (24, 20). The planned landing at pixel (20, 20) would allow the square to reach the opening at pixel (24, 16). » Le départ et le retour attestés par `choice.facts.pairProof` portent sur la traversée A26. Le trajet inverse et l’ouverture suivante viennent de `route[0]` et `route[2]`. Le retour A27 confirme ensuite la position et l’absence de changement des indicateurs. Le blanc proposé porte sur Why et Check.

**L4 A63→68 puis A71, locales 3→8 puis 11.** La recherche échoue avec les paires actuelles. La tuile magenta est retenue depuis (12, 8). L’hérité A65 conserve la distance résiduelle de trois gestes. Le composé ajoute « The marked tile required 5 moves and the other site required 9 moves. 3 moves remain to reach the marked tile through the opening at pixel (24, 16). » C’est la distinction entre `switchDistances` de la décision initiale et la longueur du préfixe restant. A67 compare depuis (20, 16) un geste contre cinq. Son retour nomme dans les faits la paire utilisée en A71. A68 emprunte la paire complémentaire.

**L6 A101→107, locales 3→9.** Le précédent composé A104 disait « The search did not find the complete route through the current pairing. » Il devient « The openings at pixel (32, 36), pixel (44, 36), pixel (32, 40), and pixel (44, 40) have no matching opening. » Ces quatre points de `scene.unpaired` empêchent la recherche complète avant le choix de l’interrupteur. La comparaison des deux sites passe de 4 contre 12 en A101 à 1 contre 9 en A104. Le retour de contact en A104 réassocie (20, 16) à (32, 20), paire utilisée en A107.

**L6 A110→113 et A116, locales 12→15 et 18.** A110 confirme la connexion, A111 projette le retour en (28, 36) vers l’ouverture (32, 40), A113 effectue la prochaine traversée. A116 montre la sortie occupée à l’image 2. « SIC completed level 6. » ne conserve que le verdict officiel.

## Reprise commune

Reprendre les [quatre groupes de tests](PORT-review-b525faab.md#tests-à-lintégration-commune) sur cette source. Commencer par A67→68→71 et A104→105→107. Rattacher `sic.paired-passage-return.v1` aux bonnes références, rendre les deux extrémités de la nouvelle paire et distinguer la confirmation sans changement (A27 et A111). Les 65 étapes privées sans ce schéma doivent garder l’héritage tant qu’une mesure liée fait défaut. Vérifier les six Why préparés A61–62, A80–81, A99–100 et les six arrivées animées. Relire les 348 champs après raccordement commun.
