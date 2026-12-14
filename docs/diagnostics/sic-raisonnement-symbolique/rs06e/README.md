# RS-06E · Payer une vue supplémentaire ou essayer une cellule ?

**DICO conserve ses six crédits en 52 gestes** sur le [parcours natif](active.json) depuis L1. Le calcul P32 économise quatre gestes par rapport à D. LP85 garde ses huit crédits et ses 154 gestes, avec les mêmes commandes, séries, réponses et empreinte. Aucune comparaison de ce type n’est applicable sur LP85.

| Niveau | P | D | E | Premier changement face à D |
|---|---:|---:|---:|---:|
| L1 | 5 | 5 | 5 | — |
| L2 | 6 | 6 | 4 | 4 |
| L3 | 8 | 8 | 7 | 6 |
| L4 | 8 | 10 | 10 | 8 |
| L5 | 7 | 12 | 11 | 10 |
| L6 | 37 | 15 | 15 | — |
| Total | 71 | 56 | 52 | |

Le surcoût par rapport à P reste de deux gestes au L4 et quatre au L5. Les choix précédents ont changé avant ces deux niveaux. Les empreintes cumulées divergent à partir de L2. La réduction nette de 19 gestes inclut les 15 gestes de D.

## Ce qui change effectivement le geste

Au L1, le premier geste établit le changement de vue. Le quatrième écarte une cellule. Le cinquième termine le niveau après propagation depuis la cellule touchée. Au quatrième geste du L2, les trois retours sont disponibles. Les quatre candidats permettent une recherche directe en un à quatre gestes. Sur les quatre positions équipondérées, elle coûte dix gestes au total. Même dans un modèle favorable, changer de vue avant le test exige au moins treize gestes cumulés.

[Inner Voice](../../../../src/sic/inner-voice-information.ts) compare la couverture à chaque échéance. Avec six candidats, cinq gestes peuvent suffire à une préparation suivie de divisions idéales et d’une confirmation. Le parcours direct peut en demander six. Le jugement laisse donc la navigation disponible. Les hypothèses et la borne sont détaillées dans le [protocole](PROTOCOLE.md).

- [480 positions et 481 échéances](positions.json) sur douze tailles. Le [calcul indépendant](positions.mjs) énumère les partitions binaires et les essais individuels après préparation. Les bornes par échéance peuvent venir de plans différents. La somme est une borne optimiste. Les positions alternatives sont simulées.
- [22 comparaisons et 66 retraits](withdrawal.json). Sept propositions écartent la navigation. Chacune des trois suppressions rétablit le choix de navigation dans les sept cas. Les quinze autres propositions gardent leur commande. Les retraits portent sur le même état de décision. La règle directe informée « jusqu’à cinq candidats » donne le même choix ici. Un autre prix ou un autre nombre d’issues change la frontière.
- [Deux transformations](transfer.json) depuis L1, avec la famille native seule. Miroir et permutation des couleurs donnent deux crédits en treize gestes. Doublement des dimensions et autre permutation donnent deux crédits en neuf gestes. Les commandes inversées sont envoyées au jeu physique. Une observation ambiguë et une réaction sur un autre site suspendent la préférence dans chaque variante. Ce test ne couvre pas une autre famille de tâches.
- Les certificats associent les observations aux propositions avant exécution. Les phrases anglaises de ces certificats sont composées depuis les faits et contrôlées par capture grammaticale. La couverture du résumé sur le site n’a pas été mesurée.

## Reproduction

Depuis ce dossier, lancer avec Node 24 les scripts [positions](positions.mjs), [verify](verify.mjs) et [transfer](transfer.mjs) depuis la racine du dépôt avec leur chemin relatif. Pour les [reçus chronologiques](compare.mjs), reprendre la commande de D avec [l’observateur E](native.mjs), puis comparer les deux fichiers JSONL de D et E. Le contrôle de la propagation avant le changement de scène a été renforcé après la collecte. Les 52 décisions ont été revérifiées par la famille avec chaque empreinte physique et les mêmes sources sur cette dernière version. Le banc de 111 jeux reste celui de P.

Le coût de navigation intervient uniquement dans une famille. La suite doit faire porter le déclenchement de C13 par les hypothèses et leurs prédictions visibles, puis mesurer le transfert de ce calcul.
