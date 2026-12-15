# RS-06W · Interactions et retour

[Protocole](PROTOCOLE.md) · [Conditions communes](../../../../src/sic/interaction-questions.ts) · [Contrôles](../../../../tests/sic-interaction-questions.test.ts) · [Résultats par geste](resultats.jsonl)

## Quand la relation suffit à poser la question

**C05 · Continuité.** Le lecteur des rails convertit chaque segment en deux extrémités sur une ligne. Une extrémité finale et un début compatibles ouvrent une possibilité de franchissement. Les jonctions de C05 remplacent l’ancien contrôle de présence de chaque case dans le calcul des mouvements, y compris pour les projections du planificateur. Le graphe est construit une fois par observation. Les collisions et les ambiguïtés restent contrôlées séparément.

Sur GARE les deux calculs admettent les mêmes 1 060 options cumulées sur 40 observations. Retirer toutes les jonctions suspend le calcul des mouvements du lecteur à ces 40 étapes. Les 37 arrivées lisibles correspondent aux positions prévues. Trois passages de niveau n’offrent pas de lecture comparable. Le retrait ne mesure pas le choix de secours de l’arbitre global.

**C16 · Réciprocité.** Après une perte et une réception de même forme sur un bras orienté, si le destinataire peut se déplacer, envisager un transfert en sens inverse entre ces porteurs. Sur GARE, 20 observations ouvrent cette question. Sept gestes sollicitent le destinataire. Ils confrontent huit attentes, dont deux concurrentes au geste 54. Trois transferts en sens réciproque, quatre absences de transfert en retour sur le geste et une mesure indéterminée. Deux des trois transferts concernent une forme différente. Une forme identique ne prouve pas l’identité de l’objet. La sollicitation ne garantit pas que toutes les conditions physiques d’un retour étaient réunies.

**C17 · Réversibilité.** Le moteur conserve la transition vérifiée, ses deux observations et l’entrée exécutée. Les deux stratégies de transport peuvent se transmettre cette preuve si la référence courante et les positions concordent. Une commande opposée disponible suggère une restauration. Sur SKBN, 103 questions. Les trois inversions réellement jouées aux gestes 24, 73 et 89 ramènent l’acteur à sa position initiale. Dans les trois cas, les caisses restent déplacées. Le moteur enregistre séparément ces deux résultats. Aucune annulation complète ni restauration du temps n’est inférée.

Au geste 89, le changement de stratégie perdait la transition du geste 88. La seconde exécution de SKBN avec transmission récupère cette seule question supplémentaire et garde exactement la même trace. Le [vérificateur](verify.mjs) compare également les dispositions des deux exécutions.

**C22 · Propagation.** Une commande disponible et un contact dans cette direction suffisent pour envisager la transmission ou un effet local. Le lecteur évalue les directions avant la recherche et confronte le contact au plan. Au sein d’une série, chaque geste relit ses prémisses. Sur SKBN, 84 observations suggèrent au moins une poussée. 43 gestes utilisent effectivement ce contact, avec 37 déplacements mesurés et six fins de niveau sans mesure locale. Sur SK48 au geste 52, le contact est envisagé et le geste s’en éloigne. Ce cas distingue l’ouverture d’une possibilité de son exécution.

## Parcours et limites

Les parcours complets GARE (6 niveaux, 56 gestes) et SKBN (6 niveaux, 109 gestes) reproduisent les empreintes et les effets de [M](../rs06m/jeux.csv). Sur SK48, la seule intervention de ces lecteurs dans M est le geste 52. Les deux premiers niveaux depuis L1 ont été contrôlés en 58 gestes avec les mêmes empreintes. Le reste du parcours n’a pas été rejoué. Ce contrôle précède le raccordement entre les deux stratégies de transport. Aucun gain de crédit attribué. La propagation sur plusieurs corps, les autres familles et l’effet isolé sur le choix global restent ouverts.

Le [chargeur](native.mjs) compare localement le calcul des rails à l’ancien sur chaque scène retenue et conserve les observations des mouvements. Les retraits de prémisses portent sur les preuves des hypothèses. Les résultats s’appliquent aux lecteurs concernés. Typage et 498 tests ciblés réussis.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs06w'
node "$dir/verify.mjs" .sic-iv08/06M/catalogue .sic-iv08/06W
```
