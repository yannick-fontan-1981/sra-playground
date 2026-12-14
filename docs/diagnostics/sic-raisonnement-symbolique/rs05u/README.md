# RS-05U · Réutiliser le réglage en fin d’étape

Le [calcul](../../../../src/sic/retained-setting.ts) compare les réglages possibles en fin d’étape. Il regroupe les opérations indépendantes et conserve les priorités habituelles à coût égal. Le [pilote](native.mjs) garde la sélection active quand elle permet déjà une opération. La validité du calcul dépend de l’indépendance des opérations et de la persistance du réglage.

| Parcours HOLE depuis L1 | L1 | L2 | L3 | L4 | L5 | L6 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| P | 5 | 6 | 10 | 9 | 21 | 27 | 78 |
| S puis T | 5 | 6 | 10 | 9 | 19 | 27 | 76 |
| [U commun](active.json) | 5 | 6 | 10 | 9 | 19 | 26 | 75 |
| [Direct avec les deux étapes](direct.json) | 5 | 6 | 10 | 9 | 19 | 26 | 75 |

L’ordre commun change les gestes 57 et 59 par rapport à la préférence immédiate, qui voudrait sélectionner la couleur 14. Les couleurs 6 puis 9 sont traitées avant la 14 afin de la réutiliser dans la seconde phase. Une seule sélection est économisée. Les deux [prévisions composées](read.mjs) décrivent la même économie à des instants différents. Les cinq premiers préfixes restent identiques à S.

Le témoin indépendant [direct.mjs](direct.mjs) prend d’abord les couleurs sans application ultérieure. Il diverge au geste 51, avec un coût prévu identique. Son [contrôle actif](compare.mjs) donne aussi 75 commandes. La coordination entre stratégies apporte deux gestes, l’anticipation en apporte un. Aucun avantage exclusif de la BCA et d’Inner Voice face à cette règle informée n’est établi sur HOLE.

Dans [11 172 scénarios générés](transfer.json), le calcul commun fait mieux que le témoin informé dans 0 cas sur 196 à deux étapes, 34 sur 1 372 à trois et 428 sur 9 604 à quatre. Aucun surcoût mesuré. Ce sont des ensembles de symboles en ordre fixe, pas des niveaux supplémentaires. Les [tests](../../../../tests/sic-retained-setting.test.ts) comparent également 2 048 petits cas et des répétitions à une énumération des ordres de consommation. Une validation indépendante sur un jeu avec au moins trois étapes ordonnées reste ouverte.

Les scripts `read.mjs`, `compare.mjs` et `transfer.mjs` fonctionnent sans arguments avec les données de ce dossier. La [suite V](../rs05v/PROTOCOLE.md) repart des premiers obstacles visibles sur les parcours continus.
