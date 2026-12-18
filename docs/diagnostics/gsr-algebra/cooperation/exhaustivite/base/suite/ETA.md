# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les trente-six demandes suivies ont fermé successivement 0, 0, 3, 8, 7, 8, 10, 13, 8, 16, 17, 16, 11, 9, 3, 15, 19, 15, 16, 15, 13, 12, 11, 8, 9, 10, 11, 11, 11, 10, 10, 10, 10, 12, 10 et 10 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md), [B142](B142.md), [B145](B145.md), [B148](B148.md), [B151](B151.md), [B154](B154.md), [B157](B157.md), [B160](B160.md), [B163](B163.md), [B166](B166.md), [B169](B169.md), [B172](B172.md), [B175](B175.md), [B178](B178.md), [B181](B181.md), [B184](B184.md), [B187](B187.md), [B190](B190.md), [B193](B193.md), [B196](B196.md), [B199](B199.md), [B202](B202.md), [B205](B205.md), [B208](B208.md), [B211](B211.md), [B214](B214.md), [B217](B217.md), [B220](B220.md), [B223](B223.md), [B226](B226.md), [B229](B229.md), [B232](B232.md), [B235](B235.md) et [B238](B238.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Trente contrats fermés sur quarante-neuf dans GA03 à B238

**2 prompts pour les 19 contrats ouverts** à la cadence des vingt et une demandes avec apports. À dix minutes par demande, la projection représente environ 20 minutes.

| Périmètre | Demandes suivies | Fermetures nettes | Reste | Projection |
|---|---:|---:|---:|---:|
| Interne GI | 15 | 163 | 0 | 0 |
| Apports GA | 21 | 214 | 19 | ⌈19 × 21 / 214⌉ = 2 |

La cadence GA est de 10,19 fermetures par demande. La projection passe de 2,84 à 1,86 avant arrondi supérieur, donc de 3 à 2 demandes. Les cadences extrêmes observées en GA donnent 2 à 3 prompts. La moyenne des 36 demandes GI et GA donne ⌈19 × 36 / 377⌉ = 2 prompts et le dernier bilan seul donne ⌈19 / 10⌉ = 2 prompts.

Les trois demandes GA03 ont chacune fermé dix contrats. Ces scénarios supposent que les difficultés de preuve restent comparables. Les questions de logique, de modèles infinis et d’indécidabilité peuvent allonger la durée.

30 groupes fermés sur 31 et 3 profils actifs sur 69. Les 19 contrats ouverts appartiennent à GA03. La reprise propose dix fiches de géométrie, dynamique et structures mathématiques, avant les neuf de logique et décidabilité.

**ETA du minimum universel encore inconnue.** Aucune cadence ne mesure la révision des 47 traductions ni le travail sur le cadre commun et les bornes globales. Même avec un compteur de contrats à zéro, ces obligations restent à vérifier.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
