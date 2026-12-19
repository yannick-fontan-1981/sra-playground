# Bancs proposés
P0001 piste rare nécessaire malgré score faible; comparer exploration exhaustive et priorisée. P0002 caisse verrouillée selon levier, apprendre garde. P0003 permuter couleur sans changer loi, puis changer loi. P0004 graphes isomorphes avec apparences différentes puis apparences identiques et causalité différente. P0005 générer variantes typées et brutes d'une règle, comparer taux de validité sur tests cachés, budget identique. Aucun banc exécuté.
## R02
P0006 objectif ambigu vs objectif explicite; ne pas inventer une contrainte. P0007 détour obligatoire qui augmente distance au but. P0008 porte fermée, clé derrière détour, variante cycle de préconditions sans ancrage. P0009 transitions dirigées irréversibles, comparer recherche avant/arrière sur graphe fourni. P0010 même état final avec violation intermédiaire, et observation manquante. Tests cachés, permutations, budgets identiques; aucun banc exécuté.

## R03
Comparer un exemple + règle, deux exemples + comparaison, deux exemples sans comparaison, à budget égal sur mondes cachés. Contrôler apparence, structure et loi causale indépendamment. Mesurer transfert au premier geste utile, faux transferts et coût. P0011 leurre structurel riche mais causalement faux; P0012 deux exemples partageant garde accidentelle; P0013 prédiction infirmée par intervention. Aucun banc exécuté.

## R04
Banc T01 proposé: m1={(a,u),(b,v)} valide si Req identique; m2={(a,u),(a,v)} invalide; m3={(a,u),(b,u)} invalide; m4={(a,u)} avec Req(b,v) invalide; m5 vide et Req vide valide structurellement mais potentiellement inutile. m6 mapping structurel valide et causalité opposée: T01 doit accepter structure, P0013 doit conserver hypothèse non confirmée. Comparer vérificateur indépendant et règles natives; non exécuté.

## R05b
Banc T02: types multiples, types disjoints, objet sans type. Banc T03: chaîne de deux arêtes, cycle, étiquette incompatible, deux cibles concurrentes, deux graines dans contextes distincts. Vérifier fermeture par BFS indépendante. Contre-exemple: source a→b, cible x→y et x→z de même étiquette; graine (a,x) soutient (b,y) et (b,z), mais T01 rejette leur réunion. Aucun banc natif exécuté. Mesurer séparément nombre de paires, mappings globaux, coût et transfert.

## R06b
T04a: racine vide, deux enfants ajoutent A→X et A→Y, petit-enfant ajoute B→Z; vérifier héritage sans contamination latérale. T04b: k=2, base=3, codes racine 0, enfants 1,2, petits-enfants 4,5,7,8; B=5 exclut 7,8 et doit signaler couverture partielle. Comparer décodage indépendant et tables relationnelles; aucun banc natif exécuté. Tester permutation des chiffres: résultats modulo renommage, coût potentiellement différent.

## R08
Deux modèles X=U,Y=X et X=U,Y=U, U binaire. Observations identiques; intervention X=1 avec U=0 distingue Y=1 vs Y=0. Reprendre B26 E5-05. T05 doit signaler divergence si prédictions et permission fournies; ne pas conclure si prédiction manquante. Contrefactuel conserve U, ne pas confondre avec nouvel échantillon. Aucun banc natif.

## R09
Banc proposé: quatre hypothèses équiprobables, A sépare 2/2 coût 3, B sépare 1/3 coût 1, C même partition que A coût 4, risques égaux. C dominée; A et B non dominées. Variante A irréversible exclue par permission. Variante prédiction manquante: suspendre T06. Comparer confirmation, discrimination et arbitrage adaptatif à budget égal sur jeux cachés; mesurer erreurs, coût calcul/action, transfert, pertes irréversibles. Aucun banc natif exécuté.

## R10 — contrôle indépendant T06
Exécuté en JavaScript dans outil de calcul, 16 prédictions binaires par action sur 4 hypothèses, deux actions, coûts 1..3 chacun, risques égaux: 16*16*3*3=2304 cas, 0 divergence. Comparaison inclusion d'ensembles de paires ordonnées distinctes et cardinalité stricte vs témoins Missing/StrictGain et coût strict. Les deux chemins partagent la construction des paires, donc T05 non indépendamment validé; pas un interpréteur de règles ni banc natif. Reproductibilité: boucles a,b=0..15, ca,cb=1..3; D(x)={(i,j): i!=j, bit_i(x)!=bit_j(x)}; comparer D(a) subset D(b) && cb<=ca && (|D(b)|>|D(a)| || cb<ca) à !exists(D(a)\\D(b)) && cb<=ca && (exists(D(b)\\D(a)) || cb<ca). T07 tests proposés: obligation absente, trace incomplète (inconnu), aucune obligation, stratégie non déclarée.

## R11b — contrôles exécutés
T05: 81 vecteurs ternaires de quatre prédictions (0,1,manquante), 16 masques d'hypothèses actives, une action autorisée. 1296 cas, 0 divergence. Comparer boucle i<j sur hypothèses actives, deux valeurs connues différentes, à jointure sur o,q dans {0,1}, o!=q et i<j. Ne teste pas permission variable ni paires ordonnées inverses. T07: 32 masques Required et 32 Evidence sur cinq obligations, une stratégie déclarée et tables closes. 1024 cas, 0 divergence; comparer liste des obligations absentes vide à (Required & Evidence)==Required. Ne teste pas registre ouvert. JavaScript indépendant, pas interpréteur GSA. Cumul T05/T06/T07 4624 cas, 0 divergence; périmètres distincts. T08 non exécuté.

## R12
T09 banc proposé: f a deux preuves p1(a,b), p2(c); g seulement p1bis(a). Retirer a conserve f via c et perd support g. Retirer a,c perd support f,g. Registre incomplet: Lost ne signifie pas absence de toute preuve. Cycle sans fondement: certificat invalide. EBG: preuve utilisant couleur contingente vs loi relationnelle; tester transfert et contre-exemple à suppression de garde. Qualification native T05/T07/T08 à préparer avec strates.mjs sur copie en lecture seule; non exécutée.
