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

## B256 · GT01, 39 validations sur 47

[Calcul GT01](eta-gt01.mjs) · [Registre GT01](suivi-gt01.json) · [Première série](B247.md) · [Deuxième série](B250.md) · [Troisième série](B253.md) · [Quatrième série](B256.md) · [Inventaire initial](historique-b244.json)

**Quatre demandes terminées, 6 puis trois fois 11 traductions validées, aucune réouverture, 8 fiches à examiner.** Exécuter `node eta-gt01.mjs`. Ajouter à son registre une entrée par demande, même sans progrès. Le bilan cité donne pour chaque changement une ligne de tableau avec identifiant, verdict Validé ou Réouvert et justification. Le contrôle vérifie la cohérence du registre. La relecture des preuves reste nécessaire.

| Scénario GT01 | Prompts restants | À 10 min par demande |
| --- | ---: | ---: |
| Dernier groupe de 8 fiches | 1 | 10 min |
| Cadence moyenne de 9,75 fiches par demande, plafond de 32/39 | 1 | 10 min |

Les deux estimations convergent vers une seule demande pour GT01. Une réouverture ou une difficulté de preuve dans la dernière série peut allonger la relecture. Le découpage par groupe est suspendu en cas de réouverture. Les durées sont des conversions hypothétiques.

**L’ETA du minimum universel reste inconnue.** B246 et B249 précisent le rôle des entrées, des sortes et du parcours du domaine. B252 et B255 ramènent huit contrats à un même schéma de division avec deux conventions de non-vacuité. Les bornes de retrait restent locales. Il faut encore unifier les conventions pour les 443, achever GT01, consolider la nécessité des générateurs dans ce cadre et exclure les bases de coût moindre. Le zéro de B104 porte uniquement sur les 396 contrats.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Pour B104 uniquement, ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
