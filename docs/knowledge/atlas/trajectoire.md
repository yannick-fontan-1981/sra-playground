# Projet courant avant exécution

L’option `createLearner({...policy,exportPlan:true})` ajoute uniquement `proof.trajectory` à une proposition de `consider`. Le projet est une hypothèse, sans promesse de poursuite après le retour. L’option est désactivée par défaut. Elle ne déclenche aucune projection supplémentaire. La copie renvoyée ne donne aucun accès à la mémoire du lecteur.

| Champ | Référence locale à cet instant |
|---|---|
| `ops` | Opérations restantes dans l’ordre. Le geste proposé est inclus. Les valeurs positives de 1 à 5 sont les commandes de ce numéro. La valeur `-1-i` demande de sélectionner le participant d’indice `i`. |
| `agents` | Indice de la cellule actuelle de chaque participant dans l’ordre local |
| `centers` | Centre en pixels publics `[x,y]` de chaque cellule. Pour une première sélection, la commande publique est `{d:6,p:centers[agents[i]]}`. Pour une sélection future, le destinataire doit être projeté jusque-là. |
| `turn` | Indice du participant actuellement supposé actif |
| `lawDomains` | Indices des hypothèses de déplacement encore vivantes par participant. Les lois sont explicitées dans `proof.world.mechanisms` lors de la construction. |
| `pending` | Conditions dont le changement reste à éprouver dans leur sens actuel |
| `goal` | Rôle et lieux de satisfaction supposés. Les interprétations alternatives figurent dans `proof.goals`. |

L’intention, les suppositions d’une recherche et les tests attendus demeurent dans `proof.project`. Un projet d’enquête peut ne viser qu’une étape intermédiaire. La première opération doit être comparée avec la commande effectivement retenue. Une sélection ne se rejoue jamais automatiquement à la position initiale d’un acteur mobile. Les indices sont locaux et ne permettent aucun rapprochement par identité entre instances, crédits ou restaurations.
