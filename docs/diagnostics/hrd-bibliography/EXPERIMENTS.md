# Bancs proposés
P0001 piste rare nécessaire malgré score faible; comparer exploration exhaustive et priorisée. P0002 caisse verrouillée selon levier, apprendre garde. P0003 permuter couleur sans changer loi, puis changer loi. P0004 graphes isomorphes avec apparences différentes puis apparences identiques et causalité différente. P0005 générer variantes typées et brutes d'une règle, comparer taux de validité sur tests cachés, budget identique. Aucun banc exécuté.
## R02
P0006 objectif ambigu vs objectif explicite; ne pas inventer une contrainte. P0007 détour obligatoire qui augmente distance au but. P0008 porte fermée, clé derrière détour, variante cycle de préconditions sans ancrage. P0009 transitions dirigées irréversibles, comparer recherche avant/arrière sur graphe fourni. P0010 même état final avec violation intermédiaire, et observation manquante. Tests cachés, permutations, budgets identiques; aucun banc exécuté.

## R03
Comparer un exemple + règle, deux exemples + comparaison, deux exemples sans comparaison, à budget égal sur mondes cachés. Contrôler apparence, structure et loi causale indépendamment. Mesurer transfert au premier geste utile, faux transferts et coût. P0011 leurre structurel riche mais causalement faux; P0012 deux exemples partageant garde accidentelle; P0013 prédiction infirmée par intervention. Aucun banc exécuté.

## R04
Banc T01 proposé: m1={(a,u),(b,v)} valide si Req identique; m2={(a,u),(a,v)} invalide; m3={(a,u),(b,u)} invalide; m4={(a,u)} avec Req(b,v) invalide; m5 vide et Req vide valide structurellement mais potentiellement inutile. m6 mapping structurel valide et causalité opposée: T01 doit accepter structure, P0013 doit conserver hypothèse non confirmée. Comparer vérificateur indépendant et règles natives; non exécuté.
