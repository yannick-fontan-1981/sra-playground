# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les trente-huit demandes suivies ont fermé successivement 0, 0, 3, 8, 7, 8, 10, 13, 8, 16, 17, 16, 11, 9, 3, 15, 19, 15, 16, 15, 13, 12, 11, 8, 9, 10, 11, 11, 11, 10, 10, 10, 10, 12, 10, 10, 10 et 9 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md), [B142](B142.md), [B145](B145.md), [B148](B148.md), [B151](B151.md), [B154](B154.md), [B157](B157.md), [B160](B160.md), [B163](B163.md), [B166](B166.md), [B169](B169.md), [B172](B172.md), [B175](B175.md), [B178](B178.md), [B181](B181.md), [B184](B184.md), [B187](B187.md), [B190](B190.md), [B193](B193.md), [B196](B196.md), [B199](B199.md), [B202](B202.md), [B205](B205.md), [B208](B208.md), [B211](B211.md), [B214](B214.md), [B217](B217.md), [B220](B220.md), [B223](B223.md), [B226](B226.md), [B229](B229.md), [B232](B232.md), [B235](B235.md), [B238](B238.md), [B241](B241.md) et [B244](B244.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches initiales de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## B244 · Consolidation des 396 terminée

**0 prompt restant pour la consolidation B104.** Les neuf dernières fermetures soldent GA03 à 49 sur 49, les 31 groupes et les 69 profils. Les périmètres ci-dessous sont ceux de [B244](B244.md).

| Périmètre | Demandes suivies | Fermetures nettes | Reste |
|---|---:|---:|---:|
| Interne GI | 15 | 163 | 0 |
| Apports GA | 23 | 233 | 0 |
| Total B104 | 38 | 396 | 0 |

## Prochaine mesure · Réexamen des 47 traductions GT01

Le [contrôle de préparation](historique-b244.mjs) fournit un [inventaire indépendant](historique-b244.json). Aucune traduction n’est comptée comme réexaminée à ce stade. Le banc de traduction initial vérifie les résultats par rapport à des formules. La nouvelle étape devra vérifier la fidélité de ces formules aux capacités promises et les hypothèses nécessaires à leur réduction.

**Plan de charge initial de 5 prompts pour GT01**, à raison d’une demande par groupe de 6, 11, 11, 11 et 8 fiches. Le premier groupe concentre les six variantes de Défini. À dix minutes par demande, ce scénario représente 50 minutes. Aucun débit GT01 n’est encore mesuré. Recalculer après la première demande, en tenant compte des réouvertures et de la difficulté des preuves. Les 38 demandes de B104 ne sont pas un échantillon de ce travail.

**ETA du minimum universel inconnue.** Au-delà des 47 traductions, les autres obligations sont la représentation commune, la nécessité relative consolidée et l’exclusion des bases plus petites dans la classe annoncée. Leur éventuel recouvrement avec GT01 empêche d’additionner des durées. Le compteur zéro du script porte exclusivement sur B104.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Pour B104 uniquement, ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
