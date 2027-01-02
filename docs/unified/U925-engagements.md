# U925 · Engagements successifs en C

[Protocole figé avant tirage](U925-protocole.md) · [Mandat](GSA-algebres-mandat.md)

## U925b · Classement avant simulation

À 17 h 48 min 43 s UTC le 2 janvier 2027, les dix traitements des 320 demandes ont été [scellés ensemble](evidence/U925b-proposals.json.gz). Le programme et le tirage proviennent de `192292eea62bb2dc5a1b04f068351da5567a5fe7`. L’empreinte des prédictions hors chronométrages est `a88c5c91f1ebefdbe9ad061cb8c76d6a4b63ccfd1d651dba481e5283d636b196`. Chaque réponse garde la liste des services, les candidats formés, les réserves, les exclusions et le solde. Les deux ordres fournis de l’extérieur sont réservés à des comparaisons séparées.

Les 320 entrées comprennent deux renommages par demande. La voie complète a proposé 140 couples, 96 opérations individuelles et huit décisions de conserver la situation telle quelle. Elle a renoncé 76 fois. Sur les choix proposés, 60 sont conditionnels. Le changement de droit de classement modifie 174 premières offres. Le classement direct à calcul équivalent fait les mêmes choix.

Les 728 rapprochements étudiés sont des hypothèses, plusieurs sur une même demande. Pour la première paire classée par demande, la prévision est positive 112 fois, nulle 112 fois, négative 8 fois et indéterminée 80 fois. Huit entrées n’ont pas de paire de tête. Le coût de la voie complète est de 159 174 arêtes et 3 008 tests, avec un maximum de 12 branches. La suite doit encore vérifier ces prévisions, y compris les abstentions.

~~~sh
node scripts/unified/relational/contract-forecast.mjs 192292eea62bb2dc5a1b04f068351da5567a5fe7
~~~

## U925c · Choix après paiement de la simulation

À 17 h 49 min 31 s UTC le 2 janvier 2027, les [20 conditions projetées](evidence/U925c-decisions.json.gz) ont été scellées avec l’empreinte `10564082742f0aa7f4d4ac84f5117d44331d3e17248b407b4b60b32bde271b07`, après publication du [classement](https://github.com/yannick-fontan-1981/sra-playground/commit/f527cc6675444737332319fe7306b12d136b62b2). Les décisions restent conditionnées par la validité des enveloppes. La réception effective est encore à contrôler.

| Droit | Couvertes sur 320 | Partielles | Sans émission couverte ni partielle | Recherches | Développements | Arêtes ajoutées par T1 |
|---|---:|---:|---:|---:|---:|---:|
| Prévision utilisable | 184 | 48 | 88 | 244 | 438 | 11 853 |
| Avis calculé puis écarté | 147 | 43 | 130 | 320 | 583 | 13 763 |
| Types sans prévision, huit recherches possibles | 184 | 4 | 132 | 1 280 | 2 190 | 43 079 |
| Prévision et service supplémentaire sur lacune | 192 | 48 | 80 | 244 | 462 | 12 345 |

Après vérification, le premier appel change dans 50 entrées entre prévision utilisable et écartée, en incluant les arrêts. Le bras principal réserve 2 004 arêtes au total pour les réceptions. Il a engagé au plus 20 branches de T0 à T1. Les huit recherches par types ont atteint le plafond de 32 branches, avec 62 coupures de capacité. Le retrait de la réparation éventuelle laisse 184 décisions couvertes et 48 partielles dans la voie principale. Aucun gain de repli n’est déduit de ces totaux.

~~~sh
node scripts/unified/relational/contract-decision.mjs a88c5c91f1ebefdbe9ad061cb8c76d6a4b63ccfd1d651dba481e5283d636b196
~~~
