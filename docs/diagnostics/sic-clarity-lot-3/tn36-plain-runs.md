# TN36 — Lancements sans pause ni obstacle

Variante isolée sur le producteur préparé pour la série 16. Le [patch](tn36-plain-runs.patch) adapte deux conditions dans `choice-code-route-step.ts` et ajoute deux tests. Il ne modifie ni le choix des actions ni le routage des résultats. Son SHA-256 est `63ea26145f11fc9b3563ccb8bf1737f8d433f4a58ea936060d7a1126ad5b517e`.

Un lancement peut être expliqué lorsque chaque instruction possède un déplacement unitaire mesuré. Le programme doit correspondre au plan, toutes les cases doivent être autorisées et le dernier pas doit atteindre la cible ou un relais reconnu. Dans ce dernier cas, le contrôle demande si la pièce et le programme restent disponibles pour le prochain départ.

## Contrôles sur copie isolée

Les 22 tests ciblés réussissent. Les contre-épreuves couvrent une référence absente, une case interdite, un programme différent, une rotation, un relais absent et un nombre de trajets incohérent. TypeScript a contrôlé les deux sources concernées.

La recomposition emploie les propositions et reçus de `TN36/native.jsonl.audit.jsonl` de la série 13, source `e3ecfceb95a5eed06def446f3023a67901b7178a`, run `48609832821`, artefact `16435549550`. Sur 134 décisions de programme, 129 certificats restent identiques à la préparation de 16. Cinq gagnent une prévision et permettent au producteur de résultats existant de situer le retour. Les quatre sélections de bouton relèvent d’un autre producteur.

| Geste | Trajet prévu | Preuve du retour, ligne et colonne à partir de 1 |
|---|---|---|
| A8 | Cinq pas vers le bas | Cible (35, 32) à l’image 6 |
| A19 | Quatre pas vers le haut | Cible (10, 47) à l’image 5 |
| A33 | Droite, haut, trois pas à droite, haut | Cible (14, 55) à l’image 7 |
| A85 | Quatre pas à droite, deux vers le haut | Relais (22, 51) et programme conservés |
| A97 | Deux pas à gauche, trois vers le haut, gauche | Cible (10, 39) à l’image 7 |

L’image d’arrivée seule ne démontre pas chaque pas intermédiaire. A1 reste une mesure initiale et A49 et A71 nécessitent des transformations. Cette variante reste hors du code de 16 et hors des décomptes. Avant qualification, rejouer depuis L1, vérifier la continuité, puis comparer séparément les trois champs à l’hérité.
