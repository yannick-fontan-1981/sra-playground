# U742 · Une suite compatible avec plusieurs lois

[Mandat](GSA-filiation-specialisation-apprentissage-continu.md) · [Fiches disponibles](U741-filiation.md) · [K strict renforcé](U740-continuations.md) · [Matrice intégrale](evidence/U742b-consultations.json.gz)

**Verdict F1 et F2, V1 dans cette expérience.** Le modèle constate que ses meilleures suites par hypothèse ne suffisent pas. Il consulte une compétence fournie, obtient les contraintes de dépense et reconstruit une autre suite. 32 réussites sur les 48 conditions exposées, 31 sans droit de s'en servir. Le calcul direct, un catalogue plat et la règle simple atteignent également 32. Le seul gain sur K concerne la situation de développement qui a motivé ce changement. Aucun nouvel univers résolu. Aucun descendant acquis ici.

## Ce qui change avant le premier geste

Dans l'épisode 34 (index d'examinateur depuis zéro, jamais transmis), le modèle a cinq obligations, trois unités, deux emplacements liés et sept gestes. Les projections individuelles permettent d'aboutir sous trois interprétations. Au mieux, les suites déjà construites permettent d'en maintenir deux à historique visible identique. Ce manque déclenche la demande de préservation, sans nom de fournisseur.

[Le calcul](../../src/gsa/knowledge/common/common-coverage.mjs) réemploie les coûts de U690e. Il ne voit ni pixels, ni coordonnées, ni projet élu. Le module de commande historique est absent du graphe scellé et la ligne de classement est supprimée. Pour une unité dépensée définitivement, renouvelée selon le lien, refusée sur les emplacements liés ou refusée sur les autres, les minima sont respectivement 7, 5, 7 et 8. Un lien peut sacrifier l'hypothèse à 7 gestes avec refus. Les trois sites sans lien restent disponibles sous les trois lois finançables.

[Le consommateur](../../src/gsa/knowledge/common/funding.mjs) lie ces contraintes aux observations courantes. Il faut au moins trois opérations rapides, car cinq opérations lentes coûteraient dix gestes. Le constructeur fourni essaie les sites communs en premier, puis complète les autres par paires de gestes. Il vérifie toutes les transitions sous les trois lois. Les choix de construction et d'ordre sont programmés. Ils restent une dépendance procédurale.

La première commande devient un clic en (11,10) au lieu de (32,10). Les clics (53,12) et (45,32) puis quatre commandes 5 terminent l'épisode. Le retrait du droit de choisir reproduit le refus initial et l'épuisement du budget, malgré les mêmes projets candidats, préférences préalables et coûts à la divergence. 29 branches, 376 développements, 14 630 arêtes ou contrôles et 201 tests. Quatre ouvertures changent de commande avec ce retrait. Les deux issues restent positives pour 28 et 31, négatives pour 46. Les trois paires indiscernables signalées dans U740 subsistent. Le modèle gagne trois cas et en perd trois face au spécialiste initial comme face au critère simple. Face au spécialiste symétrique, il diffère sur 43 trajectoires sans changer les issues.

## Matrice à limites communes

Chaque ligne utilise les mêmes quatre structures, douze couples image et budget et quatre lois par couple. Aucun souvenir entre présentations. La liaison de renouvellement antérieure provient du contraste sélectionné et déclaré dans [U739](U739-reserve.md). Les historiques U740 des quatre témoins stricts sont reproduits avant la comparaison.

| Condition | Réussites sur 48 | Gestes | Appels effectifs |
|---|---:|---:|---:|
| K de U739 | 22 | 196 | 0 |
| Réemploi des calculs seul | 27 | 203 | 0 |
| K renforcé sans réemploi | 23 | 228 | 0 |
| K renforcé | 31 | 240 | 0 |
| Modèle avec consultation | 32 | 240 | 19 |
| Direct KD, renommage ou catalogue plat, chacun | 32 | 240 | 19 |
| Sans mémoire de la liaison | 22 | 175 | 20 |
| Liaison mélangée | 24 | 196 | 0 |
| Sans réemploi des calculs | 24 | 228 | 19 |
| Lecture interdite, parent seul, lien coupé ou rôle manquant, chacun | 31 | 240 | 0 |
| Droit retiré, correspondance inversée ou observation seule, chacun | 31 | 240 | 16 |
| Garde supprimée ou appel imposé à l'écart, chacun | 32 | 240 | 19 |
| Consultation systématique | 32 | 234 | 100 |
| Premier projet, même consultation disponible | 28 | 249 | 46 |

Réemploi des calculs × descendant sur le même K renforcé, 23, 31, 24, 32. Huit gains du réemploi, un du descendant et zéro perte. Interaction nulle, aucune réussite exigeant les deux. Le nombre d'appels après divergence dépend du chemin réellement parcouru.

Sur 256 décisions dont 16 arrêts, le modèle commande 240 fois. Il compare des commandes distinctes 168 fois. 217 commandes sans déficit de couverture, 23 demandes, quatre budgets protégés, 19 calculs, douze sans capacité commune suffisante, sept propositions vérifiées et retenues. Le catalogue plat examine 92 fiches au lieu de 69. Même trajectoire et aucun avantage établi en temps. 208 retours confirmés et 32 crédits sans image.

Trois places et une unité, intervention sur le budget seul. Avec cinq gestes, trois lois réussissent et le refus des emplacements liés échoue. Avec sept, les quatre réussissent. Le clic initial reste (32,10) quel que soit le monde et le budget. L'intervention modifie la possibilité de reprise. Elle ne démontre pas une adaptation du premier choix.

## Coûts observés et reproduction

Gel avant matrice `4d7a2489478e266c0cce10f27eceaa841e338433`. Node 24.22.1. 15 tests ciblés réussis et 1 392 épisodes rejoués, 6 858 commandes, dont 144 épisodes de diagnostic de marge et 192 historiques. La matrice conserve les coûts par bras, histoires publiques, empreintes et les preuves détaillées des bras centraux. Les temps incluent l'instrumentation du banc et l'ordre des passages n'est pas équilibré. Les pics de mémoire sont ceux du processus.

| Exécution | Gestes | Développements / recherches | Arêtes ou contrôles | CPU ms | Durée ms |
|---|---:|---:|---:|---:|---:|
| K renforcé | 240 | 12 412 / 57 | 466 905 | 1 734 | 1 531 |
| Modèle | 240 | 12 400 / 57 | 473 317 | 2 485 | 1 865 |
| Droit retiré | 240 | 12 412 / 57 | 469 597 | 1 812 | 1 696 |
| Plat | 240 | 12 400 / 57 | 473 340 | 1 641 | 1 573 |
| Systématique | 234 | 12 400 / 57 | 485 844 | 1 750 | 1 588 |

Modèle, 32 branches au plus, zéro coupure, 87 sondes et 10 021 tests. Temps interne médian 4,825 ms, p95 18,789 et maximum 41,284. Pic 359 948 Kio. Les 81 appels évités ne prouvent pas une accélération. La consultation systématique économise six gestes.

U690e, quatre historiques séparés avec leurs propres limites, maximum 32 branches et 256 unités de travail, empreinte de journal et commandes identiques aux archives. Tous atteignent 32. Respectivement protection, critère simple, direct et symétrique, 275, 281, 275 et 268 gestes, 891, 547, 562 et 500 ms CPU. Ces durées ne comparent pas des compteurs et instruments égaux.

Depuis le gel pour les exécutions, puis avec le vérificateur de U742b. Préfixe de sortie vierge requis.

```sh
node --test --test-concurrency=2 tests/unified/common-descendant.test.mjs tests/unified/common-lineage.test.mjs tests/unified/common-endowment.test.mjs tests/unified/common-renewal.test.mjs
node scripts/unified/lineage-comparison.mjs ../u-lab/U742a-c base
node scripts/unified/lineage-comparison.mjs ../u-lab/U742a-c candidate
node scripts/unified/lineage-comparison.mjs ../u-lab/U742a-c example
node scripts/unified/lineage-comparison.mjs ../u-lab/U742a-c history
node scripts/unified/lineage-verdict.mjs ../u-lab/U742-matrix.json.gz ../u-lab/U742a-c
node scripts/unified/lineage-verdict.mjs
```

Prochaine épreuve F3 à F5. Retirer la spécialisation préécrite, induire une dépendance depuis des retours contrastés, redémarrer puis changer structure et rôles. Aucun changement de pilote ni accès à D.
