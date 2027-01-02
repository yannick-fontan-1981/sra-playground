# U937b · Une suite récupérée après deux démentis

[Prévision avant essai](U937-protocole.md) · [Dossier SS08](distillation/SS08.md) · [Contrôle A+B](U938-resultats.md) · [36 parcours](evidence/U937b-reprojection.json.gz) · [Examinateur](../../scripts/unified/readiness/reproject-results.mjs)

**Un niveau gagné sur les quatre diagnostics de développement.** La version prudente de K seul passe de 15 à 16 niveaux sur 32, de 809 à 818 gestes et reste à zéro jeu terminé sur quatre. Même chambre, 71 clauses, 32 branches disponibles et plafonds par niveau que la référence. Le programme [b151672de](https://github.com/yannick-fontan-1981/sra-playground/commit/b151672dea4dbbd61c871970b9da3bd3237da283) ne reçoit ni plan de H, ni mémoire extérieure, ni repère du jeu ou du niveau. Le choix de cette expérience vient de l'étude des quatre échecs autorisés.

## Ce qui change au moment du choix

Sur SS08, les trois premiers niveaux se terminent aux gestes 23, 75, 114. Au quatrième, après le geste local 57, la deuxième des onze opérations restantes est déjà impossible dans le modèle révisé. K rejette la suite. Une recherche ordinaire produit un autre projet. Après le geste 59, les positions des deux participants (277 et 274) et de la charge (148) sont compatibles avec une prévision. L'observation de surface en 274 avec 146 et 188 remet en cause l'état attendu. K abandonne les anciens états futurs et conserve les seules opérations comme hypothèse, pour un tour.

Au choix 60 (174 depuis l'ouverture), il reste **zéro recherche de trajet**, 53 962 développements et 113 686 transitions. Les deux conditions règlent le même contrôle de neuf transitions, à budget identique avant le choix. Les neuf opérations conduisent chacune à un mouvement non ambigu et atteignent encore l'objectif après le recalcul. La condition sans autorité de reprise retente le calcul ordinaire, reste à 109 251 transitions et s'arrête. La prudente émet la commande 4 et conserve 113 233 transitions. Au choix 63, après un autre retour inattendu, elle reconstruit six opérations. Le niveau est franchi au geste 68, le 182ᵉ du parcours. Le niveau suivant consomme 43 576 développements, quatre recherches de trajet et 300 000 transitions sans produire de commande. Le retrait porte sur le droit de reprise dans l'ensemble du parcours. L'utilité séparée de chacune des deux reprises reste à isoler.

## Les neuf lectures du même problème

| Conditions dans le relevé | Niveaux sur 32 | Gestes par condition | Suites examinées | Valides | Réutilisées |
|---|---:|---:|---:|---:|---:|
| old | 15 | 809 | 0 | 0 | 0 |
| quiet, silent | 15 | 809 | 11 | 1 | 0 |
| conflict | 15 | 809 | 11 | 1 | 0 |
| careful, active, surprise, direct, restart | 16 | 818 | 12 | 2 | 2 |

Le calcul direct et la réinstanciation retrouvent les gestes et les preuves de la prudente sur les quatre cas. La surprise complète suffit ici. Le désaccord où une autre loi avait prévu l'effet ne suffit pas. La politique est enseignée, l'identification des positions, la projection et le but à réexaminer sont calculés en partie. Une nouvelle instance qui reproduit le calcul ne prouve aucun apprentissage persistant.

| Cas | Crédits | Première limite utile | Occasions payées |
|---|---:|---|---:|
| SS06 | 1/8 | Les cinq réexamens du niveau 2 admettent plusieurs mouvements distincts. Au dernier, la sixième opération sur 27 divise les prévisions. | 5 |
| SS08 | 4/8 | Ambiguïté au niveau 2, blocage et deux reprises au niveau 4. Le niveau 5 s'arrête avant son premier geste. | 4 |
| SS09 | 5/8 | La surface en 244 réduit six possibilités à une au geste 6 du niveau 6. Le mouvement 6 des 91 suivants est bloqué. | 3 |
| SS10 | 6/8 | Deux réponses réfutent l'hypothèse de décalage au niveau 7. Au choix 3 il manque une surface ancrée, aucune suite ne satisfait le préalable. | 0 |

Le trajet prudent consomme 308 712 développements, 56 recherches de trajet et 3 593 418 transitions contre 265 189, 52 et 3 289 992 à la référence. Maximum de 27 branches simultanées dans la condition prudente. Les 36 reçus couvrent 7 326 commandes rejouées. Le passage à 40 jeux est un essai distinct. Les scores ne s'additionnent pas.

~~~sh
node --test --test-concurrency=1 tests/unified/reproject-motion.test.mjs tests/unified/reproject-audit.test.mjs
node scripts/unified/readiness/reproject-results.mjs pilot
~~~

Les tests vérifient les refus, la dépense, l'ancrage, la version des données, un reçu altéré et l'appariement avant autorisation. Chronologie et coûts par occasion dans `report.details[code].runs[arm].checks`. Chaque geste est relié à sa prévision et à sa réception par `cases[i].result.events`.
