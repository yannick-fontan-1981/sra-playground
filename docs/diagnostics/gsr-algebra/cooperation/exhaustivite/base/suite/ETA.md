# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Depuis B130, les dix-huit demandes suivies ont fermé successivement 0, 0, 3, 8, 7, 8, 10, 13, 8, 16, 17, 16, 11, 9, 3, 15, 19 et 15 contrats. Les travaux préparatoires des deux premières demandes entrent dans la moyenne. [B139](B139.md), [B142](B142.md), [B145](B145.md), [B148](B148.md), [B151](B151.md), [B154](B154.md), [B157](B157.md), [B160](B160.md), [B163](B163.md), [B166](B166.md), [B169](B169.md), [B172](B172.md), [B175](B175.md), [B178](B178.md), [B181](B181.md) et [B184](B184.md) fixent la portée exacte de ces résultats.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Quinze contrats GI01 fermés à B184

**25 prompts supplémentaires pour les 218 contrats ouverts** aux cadences observées, soit 4 h 10 à dix minutes par demande. Chaque quotient est arrondi au prompt supérieur.

| Périmètre | Prompts suivis | Fermetures nettes | Reste | Projection |
|---|---:|---:|---:|---:|
| Interne GI | 13 | 132 | 31 | ⌈31 × 13 / 132⌉ = 4 |
| Apports GA | 5 | 46 | 187 | ⌈187 × 5 / 46⌉ = 21 |

Les quinze décisions réduisent la projection segmentée de 26 à 25. Les 31 contrats internes restants appartiennent tous à GI01. Le rythme des 21 prompts GA n’a pas été remesuré depuis B157. Il représente la principale incertitude de cette projection.

La cadence globale donne ⌈218 × 18 / 178⌉ = 23 prompts. Extrapoler uniquement la dernière demande donnerait ⌈218 / 15⌉ = 15 prompts. Ces scénarios alternatifs ne s’additionnent pas. Les deux prochaines séries internes proposées de 16 puis 15 fiches constituent un regroupement de travail, sans assurance de clôture en deux demandes.

GA04 et GI02 à GI16 sont fermés dans le cadre déclaré. 15 groupes sur 31 et 48 profils sur 69 gardent des questions ouvertes.

**ETA du minimum universel encore inconnue.** Aucune cadence ne mesure la révision des 47 traductions ni le travail sur le cadre commun et les bornes globales. Même avec un compteur de contrats à zéro, ces obligations restent à vérifier.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. Les quatre champs de preuves globales restent ouverts tant que les justifications sont locales.
