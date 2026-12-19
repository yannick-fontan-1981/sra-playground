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

## B259 · GT01 terminé, 47 validations sur 47

[Calcul GT01](eta-gt01.mjs) · [Registre GT01](suivi-gt01.json) · [Bilan et preuves des cinq séries](B259.md) · [Inventaire initial](historique-b244.json)

**0 prompt restant pour GT01.** Les cinq demandes ont validé 6, 11, 11, 11 et 8 traductions, sans réouverture. Le débit de ces relectures est distinct du débit des 38 demandes B104. Les 443 fiches sont couvertes dans leurs domaines documentés. Le contrôle de correspondance exacte conditionne désormais la reconnaissance de historicalScopeRechecked dans le bilan global. Toute réouverture doit être inscrite dans le registre GT01, avec son motif et son bilan.

## B262 · Représentation commune validée

La [notation officielle](NOTATION-GSA.md) désigne la candidate **𝓖 = {D̥, G̥, N̥}**. Les identifiants respectifs E07, S et C restent ceux des preuves enregistrées.

[Contrat](B260.md) · [443 affectations](INDEX-B261.md) · [Preuve](B262.md) · [Suivi](eta.mjs)

| Obligation | État | Prochain critère |
| --- | --- | --- |
| Portée historique | Acquise à B259 | Correspondance exacte et preuves sur 47 fiches. |
| Représentation commune | Acquise à B262 | Conservation des 443 contrats à apports et lectures inchangés. |
| Nécessité des générateurs | B263 à B265, prochaine demande | Prouver les retraits de E07, S et C dans la même convention. |
| Alternatives moins coûteuses | B266 à B268, demande suivante si les retraits tiennent | Délimiter la classe comparée et prouver une exclusion ou une réduction. |

**Deux demandes pour un premier bilan des deux obligations restantes**, soit environ 20 minutes à dix minutes par demande. La première étape du scénario B259 a pris une demande. Ce calendrier suppose qu’aucun retrait n’exige de modifier la convention. Le réviser après B265.

**La date de preuve du minimum universel demeure inconnue.** Un minimum parmi les sous-ensembles de B103 n’exclut pas des primitives concurrentes. Si leur définition et leur coût sont entièrement libres, empaqueter plusieurs opérations en une seule fausse la comparaison.

## Registre

Exécuter `node eta.mjs` et `node consolidation.mjs`. Pour B104 uniquement, ajouter une seule ligne par demande à `suivi-prompts.json`, même sans fermeture. Indiquer `scope` GI ou GA selon le périmètre. Pour une demande mixte, choisir mixed, sans double comptage. Dans ce cas le calcul suspend les extrapolations par périmètre faute de ventilation fiable. Chaque clôture doit citer sa preuve relue. Les réouvertures diminuent le débit net. Les chemins et les identifiants sont contrôlés par le script, la validité mathématique exige une revue. La relecture historique pointe vers B259 et la représentation vers B262. Les deux autres champs restent ouverts. Une modification des sources de B261 requiert une nouvelle revue.
