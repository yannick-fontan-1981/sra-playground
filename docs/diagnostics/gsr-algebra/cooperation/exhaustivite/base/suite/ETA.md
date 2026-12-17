# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Deux demandes sont documentées depuis B130. B131–B133 et B134–B136 ont chacune apporté des preuves de fragments. Aucune fiche intégrale n’a encore été fermée dans cet intervalle. Un taux de zéro ne permet aucune extrapolation finie. Il ne prouve pas que la recherche échouera.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Budgets hypothétiques pour la seule suffisance

À B136, `node eta.mjs` recalcule le tableau depuis B104 et le registre. Chaque ligne suppose une capacité constante de validation de contrats intégraux par prompt. La deuxième colonne autorise la combinaison de profils. La troisième consacre chaque demande à un seul profil et arrondit dans chacun des 69 profils.

| Débit supposé | Profils combinés | Un profil par demande |
|---|---:|---:|
| 1 | 396 | 396 |
| 3 | 132 | 161 |
| 6 | 66 | 106 |

Ce sont des scénarios de charge, sans probabilités. Ils n’incluent ni les autres obligations ni les échecs de recherche. Ces nombres ne sont pas un intervalle de confiance ou une date prévisionnelle. Une preuve uniforme applicable à une famille entière peut accélérer le travail.

## Protocole de calibration

Consacrer les **trois prochaines demandes** à des profils différents. La première doit figer le cadre B103 et vérifier si les sorties de I02, D03 et E16-10 correspondent vraiment aux contrats d’origine. La deuxième teste une famille interne de points fixes GI02, notamment E07, E09 et H01. La troisième teste des apports externes de GA01, notamment les unités de A08 et les grandeurs de G01. Ces trois demandes sont un premier point de mesure. Elles ne garantissent ni échantillon représentatif ni cadence positive.

Après chaque demande, ajouter une ligne à `suivi-prompts.json` avec un repère unique, un bilan, la table `closed` des identifiants vers les preuves relues, et `reopened` pour les retraits. Inscrire aussi les demandes à zéro. Une preuve collective doit justifier chaque correspondance. Les chemins sont relatifs à ce répertoire. Renseigner les quatre liens de preuve globaux dans `baseProofs` après revue. La présence d’un fichier ne certifie pas son contenu mathématique.

Le calcul affiche les fermetures nettes, la charge restante, les obligations générales et une projection linéaire brute seulement si le débit net est positif. Après calibration, comparer les cadences internes et externes, noter les écarts de budget et les blocages théoriques. Tant qu’une classe n’a pas de débit mesurable, garder son échéance indéterminée. Ne jamais annoncer la projection de suffisance comme ETA du minimum universel.
