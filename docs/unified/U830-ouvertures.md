# U830 · Premier niveau perdu face à la coexistence

[U828](U828-synthese.md) · [Lectures avant décision et contrôles](evidence/U830-losses.json.gz) · [Examinateur](../../scripts/unified/missing-opening.mjs)

Groupe de développement A, cinq comparaisons déjà exposées. Le modèle commun K10 est comparé au relais R de U723b. On cherche où naît une possibilité absente. Le témoin intact H et les spécialistes de F restent disponibles sur leurs propres voies. Le juge et les autres ouvertures restent fermés.

## Replacer l'écart au bon moment

Le premier désaccord depuis le début du jeu survient sur un niveau gagné de part et d'autre dans trois cas. On repart pour l'analyse de la première image du premier niveau effectivement manqué par K. Les deux parcours ont commencé au premier niveau. Leurs empreintes publiques à cette entrée coïncident, même si les historiques peuvent différer. On vérifie ensuite la réponse à chaque commande commune jusqu'à la divergence. Les durées indiquées couvrent ce seul niveau, jusqu'à l'arrêt de K ou au crédit de R.

| Départ | Niveau | Gestes communs | Premier choix K | Premier choix R différent | Gestes K / R | Ressource épuisée par K |
|---|---:|---:|---|---|---:|---|
| SS06 | 2 | 0 | 5 | sélectionner (9,24) | 11 / 38 | arêtes |
| SS08 | 4 | 0 | 4 | sélectionner (27,24) | 58 / 57 | recherches de chemin |
| SS09 | 2 | 0 | aucune proposition | sélectionner (21,33) | 0 / 26 | arêtes |
| SS10 | 1 | 0 | 2 | sélectionner (12,45) | 5 / 65 | recherches de chemin |
| SS18 | 1 | 1 | 4 | sélectionner (18,36) | 4 / 41 | arêtes |

Dans les cinq cas la commande du relais est absente des offres de K au point de séparation. Ce constat ne permet ni de lui attribuer les 18 niveaux d'écart ni d'en faire une règle en faveur du clic. Le défaut arrive avant la comparaison des propositions. Une divergence d'allocation de calcul reste possible. Le coût terminal masque deux situations différentes. SS08 et SS10 gardent respectivement 123 109 et 66 350 arêtes, mais plus aucun essai de recherche de chemin. Les trois autres ont encore des recherches et aucune arête disponible.

## Deux interprétations vérifiables d'un même signe

Sur SS08 et SS10, K détecte une marque sans destinataire connu. Sa demande envisage une modification à distance, un effet caché, une absence de changement ou une perte. Elle engage une marche vers cette marque. Il manque à sa représentation une autre famille d'explications. L'élément lui-même pourrait agir. Si sa fonction change le nombre ou l'identité des participants, toutes les prévisions d'accès qui emploient ce groupe deviennent révisables.

* **SS08.** La proposition de R confronte le site 148 au site 143. Le premier clic laisse le contrôle en 141. Deux des quatre hypothèses de participation restent possibles. La sélection du site 143 au troisième geste de ce niveau les réduit à une. Le refus initial a de la valeur, même sans mouvement.
* **SS10.** La même ambiguïté porte sur 283 et 203. Le premier choix transfère effectivement le contrôle en 283. Il devient un troisième participant provisoire. La sélection suivante laisse le contrôle en 283 et retire 203 de la liste. La cardinalité finale revient à deux avec des membres différents. L'ajout systématique d'un acteur serait donc une mauvaise conclusion.

Les autres divergences ne répondent pas à cette description. SS06 présente une préparation par effet intermédiaire, SS09 un essai d'étendue d'action à partir d'une condition non satisfaite, SS18 une répartition de lois sur trois porteurs et la poursuite d'un programme déjà amorcé. Ce sont des pistes à tester, sans identification causale à ce stade.

## Prochaine expérience

Repartir de la signature visible, des contraintes de participation et des commandes disponibles. Autoriser une question sur la composition du groupe lorsque deux lectures concurrentes changent une prémisse du projet. Faire prévoir le transfert ou le maintien du contrôle avant la décision. Conserver les deux hypothèses en l'absence de mesure. Réviser la composition, les obligations et les prévisions à partir des effets observés. Séparer le test d'un candidat du déclassement d'un ancien porteur. Un refus seul ne justifie aucune substitution.

Comparer l'ancien modèle, le capteur seul, le retrait de la révision, le retrait de la contre-épreuve, une préférence simple et le direct à calculs égaux. Aucun lecteur élu, ordre, geste de référence, identifiant ou objectif externe ne peut entrer dans K. Rejouer depuis le début sur les cinq cas, puis contrôler les autres ouvertures A+B avant toute conclusion de préservation.

## Reproduction

Le script contrôle les sources publiées [R](https://github.com/yannick-fontan-1981/sra-playground/commit/01f7ad728b3d38d60441ba07d4028e32c9e83f10) et [K](https://github.com/yannick-fontan-1981/sra-playground/commit/c81825f98f5c71af931704bd69d1bc519c5d25d5), les empreintes de U828, les 1 377 gestes natifs et les reçus de R avant choix, à l'engagement et après retour. Les observations de K sont celles de l'archive contrôlée par empreinte. Aucun nouvel acteur ne joue pour K. Deux passages identiques, dix tests. Empreinte `cf693300c399e35d416bebf2cfbf4332f99d11bd731ab7d1c0a34b835cc98a32`.

```sh
node --max-old-space-size=4096 scripts/unified/missing-opening.mjs
node --test --test-concurrency=2 tests/unified/missing-opening.test.mjs tests/unified/integrated-reference.test.mjs tests/unified/decision-account.test.mjs
```