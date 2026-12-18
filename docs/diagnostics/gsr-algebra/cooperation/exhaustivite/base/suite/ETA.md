# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les sept demandes suivies ont fermé successivement 0, 0, 3, 8, 7, 8 et 10 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md), [B142](B142.md), [B145](B145.md), [B148](B148.md) et [B151](B151.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Troisième mesure des apports à B151

**81 prompts pour les 360 contrats ouverts** si les cadences se maintiennent, soit 13 h 30 sous l’hypothèse de dix minutes par demande. Les populations sont disjointes. On arrondit chaque quotient au prompt supérieur.

| Périmètre | Prompts suivis | Fermetures nettes | Reste | Projection |
|---|---:|---:|---:|---:|
| Interne GI | 4 | 11 | 152 | ⌈152 × 4 / 11⌉ = 56 |
| Apports GA | 3 | 25 | 208 | ⌈208 × 3 / 25⌉ = 25 |

La projection segmentée précédente était 86. La moyenne globale sur les sept demandes donne ⌈360 × 7 / 36⌉ = 70 prompts, soit 11 h 40. La cadence de la seule dernière demande donne 36 prompts. Ces trois projections portent sur les mêmes contrats. Ne pas les additionner. Les durées sont hypothétiques.

L’écart s’explique par les 152 contrats internes, évalués sur quatre demandes dont deux préparatoires. Les trois demandes GA ont bénéficié de preuves communes sur des domaines finis. Un prochain prompt GA sans fermeture porterait la projection segmentée à 56 + ⌈208 × 4 / 25⌉ = 90. Tester GA04 sur le langage et revoir la cadence GI lors du prochain retour aux contrats internes.

**ETA du minimum universel encore inconnue.** Aucune cadence ne mesure la révision des 47 traductions ni le travail sur le cadre commun et les bornes globales. Même avec un compteur de contrats à zéro, ces obligations restent à vérifier.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
