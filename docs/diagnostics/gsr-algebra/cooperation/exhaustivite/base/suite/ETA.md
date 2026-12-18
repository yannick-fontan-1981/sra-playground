# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les neuf demandes suivies ont fermé successivement 0, 0, 3, 8, 7, 8, 10, 13 et 8 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md), [B142](B142.md), [B145](B145.md), [B148](B148.md), [B151](B151.md), [B154](B154.md) et [B157](B157.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Première fermeture de groupe à B157

**77 prompts pour les 339 contrats ouverts** si les cadences se maintiennent, soit 12 h 50 sous l’hypothèse de dix minutes par demande. Les populations sont disjointes. Chaque quotient est arrondi au prompt supérieur.

| Périmètre | Prompts suivis | Fermetures nettes | Reste | Projection |
|---|---:|---:|---:|---:|
| Interne GI | 4 | 11 | 152 | ⌈152 × 4 / 11⌉ = 56 |
| Apports GA | 5 | 46 | 187 | ⌈187 × 5 / 46⌉ = 21 |

La projection segmentée reste à 77. Côté GA, il reste huit contrats de moins et la moyenne est passée de 9,5 à 9,2 fermetures par demande. Avant et après ce lot, le quotient arrondi donne 21. La projection globale sur les mêmes fiches donne 54 prompts (339 × 9 / 57). Avec uniquement la dernière cadence, elle donne 43. Ces scénarios sont alternatifs. Les durées sont hypothétiques.

GA04 est le premier des 31 groupes historiques entièrement couvert. 30 groupes et 63 profils gardent des questions. La cadence GI comprend deux demandes préparatoires et n’a pas été réévaluée depuis B142. Elle représente 56 des 77 prompts extrapolés. Priorité à une nouvelle mesure sur GI02. Si le prochain prompt GI fermait cinq contrats, la projection passerait à 21 + ⌈147 × 5 / 16⌉ = 67. Avec zéro fermeture, elle passerait à 21 + ⌈152 × 5 / 11⌉ = 91.

**ETA du minimum universel encore inconnue.** Aucune cadence ne mesure la révision des 47 traductions ni le travail sur le cadre commun et les bornes globales. Même avec un compteur de contrats à zéro, ces obligations restent à vérifier.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
