# Combien de prompts pour la base génératrice ?

[Calcul](eta.mjs) · [Registre](suivi-prompts.json) · [Critère de preuve](B103.md) · [Reprise](REPRISE-GSA.md)

## Ce qu’on cherche à dater

Un prompt désigne une demande de travail menée à son bilan, quelle que soit la quantité de lots, de fichiers ou de tests. Trois demandes sont suivies depuis B130. B131–B133 et B134–B136 ont préparé les preuves, B137–B139 ferme I02, D03 et E16-10 dans [le cadre annoncé](B137.md). Cela donne un contrat net par demande sur cet intervalle. Trois fermetures en un prompt de calibration ont bénéficié des deux prompts précédents.

Pour parler de **minimum**, fixer la représentation, les sorties, les conditions d’arrêt et le prix d’une primitive avant la comparaison. Sans restriction de vocabulaire, plusieurs opérations peuvent être réunies sous une unique instruction prenant un paramètre de sélection. Le nombre d’instructions perd alors son sens comme mesure de la complexité. B134 fournit un exemple concret. Exiger le fait Unknown change la borne alors que les observations sont identiques.

Il faut suivre séparément cinq obligations.

1. Un cadre commun déclarant les entrées et les apports du monde, sans calcul décisif dans leur codage.
2. La portée des 47 traductions historiques réévaluée dans ce cadre.
3. La suffisance sur chaque contrat encore ouvert, avec construction uniforme, correction, complétude et terminaison exigée par ce contrat.
4. Des témoins de nécessité à conventions constantes pour les générateurs conservés.
5. L’exclusion des bases plus petites dans la classe retenue. Un test de retrait établit seulement l’irréductibilité si d’autres primitives sont admissibles.

Les 396 fiches restantes de B104 comprennent 163 contrats internes et 233 avec apports à spécifier. Les 69 profils regroupent des dépendances, ils ne sont pas 69 preuves suffisantes. Un contre-exemple à une représentation déclenche une révision et ne compte pas comme une traduction.

## Budgets hypothétiques pour la seule suffisance

À B139, `node eta.mjs` recalcule le tableau depuis B104 et le registre. Chaque ligne suppose une capacité constante de validation de contrats intégraux par prompt. La deuxième colonne autorise la combinaison de profils. La troisième consacre chaque demande à un seul profil et arrondit dans chacun des 69 profils.

| Débit supposé | Profils combinés | Un profil par demande |
|---|---:|---:|
| 1 | 393 | 393 |
| 3 | 131 | 160 |
| 6 | 66 | 105 |

Ce sont des scénarios de charge, sans probabilités. Ils n’incluent ni les autres obligations ni les échecs de recherche. Ces nombres ne sont pas un intervalle de confiance ou une date prévisionnelle. Une preuve uniforme applicable à une famille entière peut accélérer le travail.

## Protocole de calibration

La première calibration porte sur une seule famille. GI03 passe de 20 à 17. Il reste 160 contrats internes et 233 avec apports. Les 69 profils sont toujours représentés. La projection mécanique de 393 prompts au débit historique ou de 131 au débit du dernier prompt concerne seulement la suffisance. Aucun débit de fermeture n’a été observé pour les apports externes. L’échéance de la preuve de minimum reste indéterminée.

Deux demandes de calibration restent prévues. Tester GI02 sur E07, E09 et H01, puis GA01 sur les unités de A08 et les grandeurs de G01. Mesurer notamment si une preuve commune réduit le coût marginal de la fermeture suivante. Un échec de calibration est à inclure dans le dénominateur.

Après chaque demande, ajouter une ligne à `suivi-prompts.json` avec un repère unique, un bilan, la table `closed` des identifiants vers les preuves relues, et `reopened` pour les retraits. Inscrire aussi les demandes à zéro. Une preuve collective doit justifier chaque correspondance. Les chemins sont relatifs à ce répertoire. Renseigner les quatre liens de preuve globaux dans `baseProofs` après revue. La présence d’un fichier ne certifie pas son contenu mathématique.

Le calcul affiche les fermetures nettes, la charge restante, les obligations générales et une projection linéaire brute seulement si le débit net est positif. Après calibration, comparer les cadences internes et externes, noter les écarts de budget et les blocages théoriques. Tant qu’une classe n’a pas de débit mesurable, garder son échéance indéterminée. Ne jamais annoncer la projection de suffisance comme ETA du minimum universel.
