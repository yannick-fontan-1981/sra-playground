# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les quatre demandes suivies ont fermé successivement 0, 0, 3 et 8 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md) et [B142](B142.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Lire les scénarios sans les additionner

Chaque ligne estime **les mêmes 385 contrats ouverts** à un débit différent. Les durées utilisent l’hypothèse de Yannick de dix minutes par demande, sans mesure de temps machine. Les arrondis se font au prompt supérieur.

| Hypothèse de débit constant | Prompts restants | Durée correspondante |
|---|---:|---:|
| Moyenne depuis B130, 11 ÷ 4 = 2,75 | 140 | 23 h 20 |
| Dernière demande, 8 grâce aux preuves partagées | 49 | 8 h 10 |

Ces deux extrapolations de suffisance supposent que les familles futures se comportent comme les deux familles déjà travaillées. Elles ne constituent ni des bornes ni un intervalle de confiance. Les anciens chiffres 393, 131 et 66 étaient également des alternatives. Le calculateur conserve des scénarios de sensibilité à 1, 3 et 6 fermetures par prompt. Chacun occupe à lui seul la totalité du périmètre considéré.

## Cadence par périmètre

Sur les 443 capacités, 47 traductions historiques et 11 fermetures récentes laissent 385 contrats ouverts. GI02 passe de 24 à 16 et GI03 reste à 17. Les 69 profils ont encore des questions ouvertes.

| Périmètre | Demandes suivies | Fermetures | Reste | Projection au débit de ce périmètre |
|---|---:|---:|---:|---:|
| Interne GI | 4 | 11 | 152 | 56 prompts, soit 9 h 20 |
| Apports GA | 0 | 0 | 233 | Indéterminée |

Les 152 questions internes sont déjà incluses dans les 385. Aucune cadence n’a été observée sur les 233 autres. Le temps de la démonstration de minimalité globale reste aussi inconnu. Le prochain point de mesure concerne GA01, avec A08 et G01. La présence d’une première mesure ne suffira pas à elle seule à établir sa représentativité.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
