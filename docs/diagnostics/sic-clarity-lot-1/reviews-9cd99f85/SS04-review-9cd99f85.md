# SS04 — Une perte, une reprise et un accès à confirmer

[443 commandes et un reset](../native-9cd99f85/SS04-receipt.json) · [preuves](../native-9cd99f85/SS04-source-proof.json.gz) · [1 332 verdicts](SS04-editorial-9cd99f85.json) · [run 48573161532](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573161532) sur `9cd99f85155c81c634eeffa58b0069ca8324604b`. Sur les commandes, 29 Why et 58 Check blancs, aucun Observed. Le reset ajoute un blanc par canal. 1 242 champs orange. Le viewer indique comment comparer les pixels en base 1 avec les positions originales des cases en base 0.

- **L1 A1–51.** Les désaccords A6, A10 et A49 ne se comprennent pas à partir des différences globales. À A49 il faut conserver les deux positions immobiles. Les Checks manquent dès A6.
- **L2 A52–105.** A95 met l’acteur sur l’appui, A96 laisse la pièce à sa place. L’échange maintient l’ouverture. À A103 le passage en (24,36) reste accessible grâce au contrôle en (45,39). A105 rejoint la sortie.
- **L3 A106–119.** La variation du centre de la silhouette orientée ne suffit pas à prouver que la pièce entière s’est déplacée. À A108 huit pixels restent visibles, sept silhouettes voisines gardent leurs motifs et l’identification demeure incertaine. A114 utilise l’échange mesuré et A119 vise la sortie.

## L4 A120–166

| Rang et opération | Faits disponibles au choix | Retour immédiat et décision éditoriale |
| --- | --- | --- |
| 130 · A130 | Right a été moins testé que Down. La perte est encore inconnue. | GAME_OVER. « Ended level 4 » pourrait être lu comme un succès. Les trois champs restent orange. |
| 131 · reset après A130 | Perte constatée, 45 commandes restantes, Undo indisponible, reset possible. Le contrôle attendu est l’égalité avec le plateau d’entrée d’A120. | 23 pixels changent, toutes les cases correspondent au plateau d’entrée. NOT_FINISHED, niveau 4 et trois niveaux acquis. Les trois champs sont blancs. Seul Why possède un antécédent hérité. |
| 132 · A131 | La perte précédente motive un écart de quatre cases avec le danger le plus proche. | Down amène la pièce en (14,17) en base zéro. Le Why hérité situe aussi la sortie, le Check candidat reformule seulement la position et le compteur de dix pixels perd les pièces stables. Trois orange. |

Les deux raccords du reset sont vérifiés sur les états publics entiers. Les observations d’A131 ne servent pas à justifier la reprise. A142 échange les positions avec le danger. A166 atteint la sortie.

- **L5 A167–245, L6 A246–280, L7 A281–362.** A240 puis A243 séparent maintien et traversée. A269 laisse le poids sur le contrôle, A270–276 surveillent l’ouverture. À A314 il faut relier la fermeture à la formation de l’appui. A361 dépend de deux contrôles tenus. A362 rejoint la sortie.
- **L8 A363–443.** A363 approche le contrôle encore inconnu. À A364 seulement, Up le presse. Le Check doit rester ouvert sur le passage qui changera. Le centre du nouvel appui en position brute (47,29) passe de 9 à 10 durant les sept images du retour. Les 48 pixels du candidat ne permettent pas de le trouver. A365 utilise désormais un plateau modifié. Distinguer le contrôle requis du contrôle suffisant, notamment A369 et A419. A431 échange les positions avec le danger. À A438 deux contrôles expliquent la traversée. A442 franchit le passage en (51,45). À A443 Down atteint la sortie en (51,48). Le centre de cette case passe de 3 à 15 sur l’unique image du retour. La seule annonce de fin perd cette preuve.

[Note dynamique](../../sic-choice-rationale-109/explainability-rubric.md) **2,8/5**. Clarté 2,5 pour les doubles repères et les approches répétitives. Fidélité 3 pour les appuis, le reset et l’arrivée, avec les réserves sur les silhouettes. Enchaînement 1,5 car la formation du support et les changements d’accès se perdent. Preuves 3 pour les empreintes, les positions, les références antérieures et la cible exacte du reset. Couverture 4,1 avec [50/63 puis 62/75 moments](../cross-check-07-08/verified.json). 377 décisions recomposées depuis les faits, 66 commandes avec clause conservée et un reset avec résultat recalculé séparément. Prochaine correction commune, mesurer les appuis acquis et les passages restés ouverts en conservant les conditions multiples.
