# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les dix demandes suivies ont fermé successivement 0, 0, 3, 8, 7, 8, 10, 13, 8 et 16 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md), [B142](B142.md), [B145](B145.md), [B148](B148.md), [B151](B151.md), [B154](B154.md), [B157](B157.md) et [B160](B160.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Deuxième groupe fermé à B160

**47 prompts supplémentaires pour les 323 contrats ouverts** si les cadences se maintiennent, soit 7 h 50 à dix minutes par demande. Chaque quotient est arrondi au prompt supérieur.

| Périmètre | Prompts suivis | Fermetures nettes | Reste | Projection |
|---|---:|---:|---:|---:|
| Interne GI | 5 | 27 | 136 | ⌈136 × 5 / 27⌉ = 26 |
| Apports GA | 5 | 46 | 187 | ⌈187 × 5 / 46⌉ = 21 |

La projection segmentée passe de 77 à 47. Un calcul commun de points fixes a permis de traiter 16 contrats ensemble. Le débit GI mesuré sur seulement cinq demandes, dont deux préparatoires, passe de 2,75 à 5,4 fermetures par demande. Cette estimation est sensible à la composition des groupes. Si la prochaine demande GI ne ferme rien, la projection repassera à 21 + ⌈136 × 6 / 27⌉ = 52.

En regroupant les deux populations, le débit historique donne 45 prompts (⌈323 × 10 / 73⌉). Reproduire uniquement la dernière cadence donnerait 21 prompts (⌈323 / 16⌉). Ces scénarios sont alternatifs. Ils ne donnent ni bornes ni intervalle de confiance.

GA04 et GI02 sont fermés dans le cadre déclaré. 29 groupes sur 31 et 62 profils sur 69 gardent des questions ouvertes.

**ETA du minimum universel encore inconnue.** Aucune cadence ne mesure la révision des 47 traductions ni le travail sur le cadre commun et les bornes globales. Même avec un compteur de contrats à zéro, ces obligations restent à vérifier.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
