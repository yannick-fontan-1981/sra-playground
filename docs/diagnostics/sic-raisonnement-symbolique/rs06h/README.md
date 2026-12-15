# RS-06H · Choisir le premier essai à partir des marques visibles

[Protocole](PROTOCOLE.md) · [Mesures](results.json) · [Contrôles](verify.mjs) · [Calcul partagé](../../../../src/sic/spatial-priority.ts) · [Tests de justification](../../../../tests/sic-choice-slot-step.test.ts)

## LP85 depuis L1

Le moteur gagne les huit crédits en **109 gestes** sur le plateau d’origine et sur son reflet horizontal. G en demandait 119 et F 154 sur l’original. Le moteur H et le pilote indépendant qui somme les distances au carré donnent exactement les mêmes commandes et les mêmes empreintes sur le parcours original. Une seule exécution chronologique par configuration, un travailleur, même budget et autorité contrôlée pour les 109 gestes.

| Niveau | G | H | H miroir | Budget |
|---|---:|---:|---:|---:|
| 1 | 5 | 5 | 5 | 10 |
| 2 | 20 | 10 | 10 | 25 |
| 3 | 18 | 22 | 22 | 23 |
| 4 | 13 | 14 | 14 | 18 |
| 5 | 18 | 18 | 18 | 23 |
| 6 | 20 | 20 | 20 | 25 |
| 7 | 13 | 9 | 9 | 18 |
| 8 | 12 | 11 | 11 | 99 |

Le niveau 3 ne garde qu’un geste de marge. Le reflet intégral a servi après fixation du critère. Sur 109 clics, 50 seulement sont les reflets exacts au pixel près. La parité de coût ne démontre ni identité de stratégie ni découverte d’un axe par C03.

## Pourquoi modifier P01

Dans le laboratoire à deux stratégies de [G](../rs06g/README.md), la quatrième commande du second niveau déplace deux éléments sur la vue miroir. Aucun modèle ne rend compte de ce déplacement. La priorité tombe. Au total, 46 essais d’une stratégie concurrente ne changent aucun pixel final. Inverser la lecture horizontale échange réussite et échec. L’ordre de lecture est donc une cause mesurable de fragilité.

| Ordre d’essai | Miroir recoloré L7 puis L8 | Décalage recoloré L7 puis L8 |
|---|---|---|
| Colonne croissante | 9 puis arrêt après 54 | 13 puis 12 |
| Colonne décroissante | 13 puis 12 | 9 puis arrêt après 54 |
| Proximité des marques | 9 puis 11 | 9 puis 11 |

Un alignement encore inconnu garde la priorité. Entre essais admissibles, le [lecteur](../../../../src/sic/slot-permutation.ts) privilégie maintenant la commande la plus proche du centre moyen des marques visibles, y compris les marques déjà satisfaites. Seules les égalités de distance conservent l’ordre par colonne puis ligne. Le [raisonnement de choix](../../../../src/sic/choice-slot-step.ts) vérifie les coordonnées, reconstruit le classement et distingue les égalités. Les libellés de secours restent préécrits. Les 366 tests ciblés et le typage passent.

La proximité est une heuristique géométrique. La comparaison de deux mondes ayant les mêmes positions mais des commandes utiles opposées donne un avantage à chaque ordre dans un cas. Dans l’archive P, seul LP85 exécute cette stratégie. Ce gain ne démontre aucune nouvelle activation de cohérence, ni un transfert entre jeux. Le problème de la perte de priorité après un échec local reste ouvert.

## Reproduction avec Node 24

Les sondes [order.mjs](order.mjs) et [distance.mjs](distance.mjs) opèrent sur le moteur G du commit `536e733a7`. Les charger avec `--import` avant [observe.mjs](observe.mjs), en donnant à ce dernier le fichier de sortie. Les trois noms sur G sont `full.json` sans sonde, `reverse.json` pour l’ordre inverse et `distance.json` pour le pilote. Le moteur H fournit `integrated.json` sans sonde. Les fichiers de commandes et d’observations sont écrits à côté.

Pour les essais continus, définir `SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json`. Charger [native.mjs](../rs06g/native.mjs) dans NODE_OPTIONS avec `--import`, puis la sonde de distance sur G, aucune autre sonde sur H ou [mirror.mjs](mirror.mjs) sur H pour le reflet. Exécuter `node scripts/check-sic-chronological.mjs LP85 auto <sortie> 1 sic active` depuis la racine. Les sorties attendues sont `distance.jsonl`, `integrated.jsonl` et `mirror.jsonl`. Passer leur dossier commun à [verify.mjs](verify.mjs).
