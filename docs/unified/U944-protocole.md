# U944a · Quelle sorte de mouvement faut-il reconnaître à nouveau ?

[Attribution U942b](U942-resultats.md) · [Articulation PC8](U931-proprioception.md) · [Programme de développement](../../scripts/unified/readiness/motion-selection.mjs) · [Série](../../scripts/unified/readiness/motion-series.mjs)

## Préalable

SS18 a servi à formuler l'hypothèse. Son premier trajet gagnant donne lieu à une confirmation d'échange absente du parcours conditionnel. On connaît l'effet du retrait de l'ensemble des mouvements transmis sur cette ouverture. On ignore encore si l'échange est nécessaire ou suffisant parmi ces mouvements. L'expérience de besoin immédiat sur SS08 permet une contre-prévision. Les 38 autres départs ont déjà servi en développement. Aucun crédit ne pourra être qualifié d'indépendant ici.

## Comparaison avant le premier essai

Sur les quarante départs de U938, même version prudente et même production des connaissances. Conserver les rapprochements, la consultation et la vérification, puis autoriser l'application selon la sémantique de l'hypothèse retrouvée. La partition est disjointe. Une loi de permutation appartient au groupe échange, une translation sans permutation au groupe déplacement et toute autre loi au complément.

| Condition | Autres lois | Échanges | Déplacements |
|---|---|---|---|
| none | non | non | non |
| other | oui | non | non |
| exchange | oui | oui | non |
| translation | oui | non | oui |
| all | oui | oui | oui |

Contrôler le retrait du droit jusqu'à la première utilisation, la découverte hors source, le premier changement de coût et de geste, les deux scores et les pertes par jeu. Calculer par ouverture l'interaction all − exchange − translation + other. Le changement à l'intérieur d'un niveau antérieur peut modifier les épisodes ultérieurs. L'empreinte de tous les parcours all doit reproduire le bras prudent de U938b.

* SS18. Attente forte, le retrait d'échange seul fait échouer le niveau 2. Attente plus incertaine, son retour sans les déplacements suffit à le réparer.
* SS08. La récupération de la fin du quatrième niveau devrait résister aux cinq conditions.
* Autres départs. Conserver les effets négatifs, les cas sans changement et les différences de coût à score constant. Une absence d'écart ne prouve aucune absence de consultation.

200 sessions à ordre tournant, deux travailleurs, même chambre expérimentale dans toutes les conditions, 32 branches, budgets conservés. Aucune entrée de H, aucune donnée de C, aucun accès nouveau, D et confirmations fermés. La sélection des catégories à retirer appartient à l'examinateur, aucune association par code de jeu ne figure dans K.

~~~sh
node scripts/unified/readiness/motion-series.mjs
~~~
