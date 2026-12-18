# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les vingt-neuf demandes suivies ont fermé successivement 0, 0, 3, 8, 7, 8, 10, 13, 8, 16, 17, 16, 11, 9, 3, 15, 19, 15, 16, 15, 13, 12, 11, 8, 9, 10, 11, 11 et 11 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md), [B142](B142.md), [B145](B145.md), [B148](B148.md), [B151](B151.md), [B154](B154.md), [B157](B157.md), [B160](B160.md), [B163](B163.md), [B166](B166.md), [B169](B169.md), [B172](B172.md), [B175](B175.md), [B178](B178.md), [B181](B181.md), [B184](B184.md), [B187](B187.md), [B190](B190.md), [B193](B193.md), [B196](B196.md), [B199](B199.md), [B202](B202.md), [B205](B205.md), [B208](B208.md), [B211](B211.md), [B214](B214.md) et [B217](B217.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Onze nouvelles fermetures GA01 à B217

**9 prompts pour les 91 contrats ouverts** à la cadence des quatorze demandes avec apports. À dix minutes par demande, cette projection correspond à 1 h 30.

| Périmètre | Demandes suivies | Fermetures nettes | Reste | Projection |
|---|---:|---:|---:|---:|
| Interne GI | 15 | 163 | 0 | 0 |
| Apports GA | 14 | 142 | 91 | ⌈91 × 14 / 142⌉ = 9 |

Les quatorze demandes GA ont fermé 7, 8, 10, 13, 8, 13, 12, 11, 8, 9, 10, 11, 11 et 11 contrats, soit environ 10,14 par demande. La projection passe de 11 à 9. En appliquant le débit précédent aux 91 contrats restants, on obtiendrait 10. Le nouvel arrondi passe de justesse sous ce seuil, avec 8,97 avant arrondi supérieur.

Les cadences extrêmes observées en GA donnent 7 et 13 prompts. La moyenne des 29 demandes GI et GA donne ⌈91 × 29 / 305⌉ = 9 prompts. La dernière demande seule donne ⌈91 / 11⌉ = 9 prompts. Ces scénarios sont alternatifs. Leur portée dépend de la difficulté des contrats restants.

28 groupes fermés sur 31 et 15 profils encore actifs sur 69. GA01 compte 10 contrats ouverts sur 60, GA02 en compte 42 et GA03 en compte 39. Le prochain regroupement proposé réunit les dix dernières fiches GA01 sur les décisions, les processus aléatoires et les interactions collectives.

**ETA du minimum universel encore inconnue.** Aucune cadence ne mesure la révision des 47 traductions ni le travail sur le cadre commun et les bornes globales. Même avec un compteur de contrats à zéro, ces obligations restent à vérifier.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
