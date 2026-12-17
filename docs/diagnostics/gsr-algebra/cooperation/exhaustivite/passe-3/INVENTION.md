# Qu’a-t-on réellement inventé ?

Deux constructions finies accompagnent les fiches E25-01 à E25-04 et E25-10. Le [script autonome](invention.mjs) se lance par `node invention.mjs --rapport`. L’expérimentateur fixe les espaces de recherche. Les résultats sont calculés par ce script documentaire. Aucun joueur ni code du moteur n’intervient.

## 1. Chercher une opération qui manque

**Donné.** Deux bits x et y, les deux projections, le droit de composer et de réutiliser un résultat. Pas de constante implicite. Les sorties d’une opération candidate se lisent dans l’ordre 00, 01, 10, 11. Il existe 16 tables. Le calcul ferme chaque bibliothèque en composant toutes les paires de fonctions déjà obtenues jusqu’à stabilisation.

**Premier problème.** Trouver une opération de neutre 0 telle que combiner une valeur avec elle-même donne 0. Les quatre sorties sont alors imposées. Une seule table, 0110, satisfait ces clauses. On reconnaît le ou exclusif. Avec les seules projections, toute expression reste une projection par induction. Avec cette nouvelle table, on atteint quatre fonctions, les deux projections, le zéro et le ou exclusif.

**Second problème.** Ajouter une seule opération aux projections pour pouvoir exprimer toutes les fonctions de deux entrées. Le balayage complet trouve exactement 1000 et 1110, le NON-OU et le NON-ET. Le calcul conserve une dérivation pour chaque table et la rejoue bit par bit. Les deux solutions retenues engendrent aussi chacune les 256 fonctions à trois entrées. Ce résultat à trois entrées est un contrôle supplémentaire, pas une généralisation par échantillonnage à toutes les arités.

Le premier contrat sélectionne une opération bien définie. Le second sélectionne une opération pour le **pouvoir expressif de toute la bibliothèque après ajout**. Le ou exclusif satisfait le premier et échoue au second.

## 2. Construire une table de raisonnement sans décoder les étiquettes

**Donné.** Pour trois objets A, B, C, le constructeur reçoit seulement les trois marques observées sur AB, BC et AC. La question « quelles marques AC sont possibles sachant AB et BC ? » est fournie. Le générateur de données connaît les objets et la relation. La fonction de construction reçoit uniquement des triplets de lettres. Elle conserve un témoin pour chaque conclusion.

**Appris sur les 27 triplets d’un ordre à trois objets.** La ligne indique AB et la colonne BC.

| AB puis BC | m | k | v |
|---|---|---|---|
| m | m | m | k, m, v |
| k | m | k | v |
| v | k, m, v | v | v |

Le générateur a utilisé m pour inférieur, k pour égal, v pour supérieur. La procédure n’a pas besoin de cette légende pour dériver la table. Elle infère sept règles à conclusion unique et deux cas où les trois réponses restent possibles. Sans hypothèse de couverture, l’absence d’une issue observée ne prouve pas son impossibilité.

| Évaluation | Triplets | Conclusion unique correcte | Plusieurs issues dont la bonne | Condition absente | Bonne issue exclue |
|---|---:|---:|---:|---:|---:|
| Apprentissage sur 2 objets puis test sur 3 | 27 | 21 | 0 | 2 | 4 |
| Apprentissage sur 3 puis ordres de 4, 5 et 6 objets | 405 | 207 | 198 | 0 | 0 |
| Même table appliquée à un cycle de 3 objets | 27 | 15 | 6 | 0 | 6 |
| Table du cycle appliquée à l’ordre de 3 objets | 27 | 21 | 0 | 0 | 6 |

Les triplets ne constituent pas des observations statistiquement indépendantes. Les 198 cas ambigus de la deuxième ligne ne départagent rien. La règle triviale « tout reste possible » ferait zéro exclusion incorrecte et zéro conclusion unique.

**Pourquoi trois objets suffisent dans un ordre total.** Tout triplet d’un ordre total utilise au plus trois valeurs distinctes. Remplacer ces valeurs par leur rang conserve les trois comparaisons. Chaque motif possible est donc présent sur trois objets. Deux objets ne permettent pas trois valeurs strictement croissantes. Ils manquent aussi certaines issues après un aller puis un retour. Cette preuve de couverture est apportée par l’auteur. Elle suppose un ordre total et des étiquettes stables.

**Pourquoi le transfert échoue sur le cycle.** Les trois marques sont les mêmes, mais m signifie désormais avancer d’un cran modulo 3. Deux m successifs donnent v. Comparer les ensembles de sorties des deux tables fait ressortir exactement deux conditions disjointes, (m,m) et (v,v). Une seule réponse à l’une des deux suffit à distinguer ces deux hypothèses si elles sont les seules admises, si la mesure est fiable et si le triplet est accessible.

## Limite de l’expérience

Le script produit des tables, des dérivations et des conditions discriminantes. Les opérateurs de recherche, les deux familles d’univers, le format des règles, les tests à exécuter et la preuve générale ont été fournis. Il reste à étudier comment un agent détecterait son impasse, choisirait ce langage, proposerait les hypothèses concurrentes, recueillerait le témoin, justifierait le domaine de validité et déciderait de conserver sa méthode. Les [fiches E25](E25.md) séparent ces obligations.
