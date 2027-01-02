# U925 · Engagements successifs en C

[Protocole figé avant tirage](U925-protocole.md) · [Mandat](GSA-algebres-mandat.md)

## U925b · Classement avant simulation

À 17 h 48 min 43 s UTC le 2 janvier 2027, les dix traitements des 320 demandes ont été [scellés ensemble](evidence/U925b-proposals.json.gz). Le programme et le tirage proviennent de `192292eea62bb2dc5a1b04f068351da5567a5fe7`. L’empreinte des prédictions hors chronométrages est `a88c5c91f1ebefdbe9ad061cb8c76d6a4b63ccfd1d651dba481e5283d636b196`. Chaque réponse garde la liste des services, les candidats formés, les réserves, les exclusions et le solde. Les deux ordres fournis de l’extérieur sont réservés à des comparaisons séparées.

Les 320 entrées comprennent deux renommages par demande. La voie complète a proposé 140 couples, 96 opérations individuelles et huit décisions de conserver la situation telle quelle. Elle a renoncé 76 fois. Sur les choix proposés, 60 sont conditionnels. Le changement de droit de classement modifie 174 premières offres. Le classement direct à calcul équivalent fait les mêmes choix.

Les 728 rapprochements étudiés sont des hypothèses, plusieurs sur une même demande. Pour la première paire classée par demande, la prévision est positive 112 fois, nulle 112 fois, négative 8 fois et indéterminée 80 fois. Huit entrées n’ont pas de paire de tête. Le coût de la voie complète est de 159 174 arêtes et 3 008 tests, avec un maximum de 12 branches. La suite doit encore vérifier ces prévisions, y compris les abstentions.

~~~sh
node scripts/unified/relational/contract-forecast.mjs 192292eea62bb2dc5a1b04f068351da5567a5fe7
~~~
