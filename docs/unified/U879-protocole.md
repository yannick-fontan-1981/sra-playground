# U879a — Qu’est-ce qui sert au bénéficiaire ?

Suite de [l’audit U878b](U878-audit.md) dans le [registre de fécondité](U878-fecondite.md). Le gel initial U876 reste intact. Ces quatre sources et bénéficiaires ont déjà servi à la mise au point. Le protocole confirme des effets locaux sur les ouvertures autorisées. Il ne mesure ni découverte libre d’un autre jeu, ni apport d’un historique d’apprentissage.

## Questions et témoins

- **CATL → HOLE.** Un enseignement humain fait rechercher un classement par propriété. L’élève ajuste une séparation aux exemples visibles. Retenir la catégorie après calcul et avant consommation. En complément, à lecture et coût de confrontation communs, donner soit cette classe, soit le résultat d’une recherche de copie exacte, soit celui du plus proche exemple sur la totalité des attributs, soit aucune classe. En cas de voisins ex æquo de classes différentes, s’abstenir. Comparer les diagnostics avant la sélection puis la première divergence réelle. Un calcul supplémentaire peut à lui seul franchir un plafond, à mesurer contre le chemin ordinaire.
- **HOLE → MIND.** Parmi les paires qui résolvent strictement plus de cas que la première question, mesurer en même temps les classements par préférence ordinaire, première admissible et plus faible augmentation positive. Retirer aussi la suite après calcul. Distinguer première préférence changée, réutilisation après lecture et geste changé. Comparer à une résolution sans engagement conditionnel.
- **MIND → THER.** L’élément commun candidat est le nombre de contributions à une contrainte. Isoler le sous-cas où **un même choix** contribue à plusieurs reprises à une même quantité. Former les termes entiers et leur support réduit avant de retenir l’un des deux. Comparer les modèles de solution, les résultats et les coûts de recherche, qui peuvent ensuite diverger. Conserver aussi les coefficients pendant le calcul puis interdire tardivement une proposition exigeant une répétition. Une interdiction seule ne démontre pas l’intérêt d’un décompte.
- **HOLE → THER.** Croiser le traitement des répétitions avec le classement informatif ou son retrait. Répéter l’inversion de préférence. Calculer les interactions en niveaux et en coût en distinguant les durées d’exposition. Signaler les cas où une règle utile ailleurs ferait perdre la solution.

La classification, la comparaison de pronostics et le calcul sur les multiplicités ont été programmés. Les réponses, lois survivantes, ordres et quantités sont à retrouver au départ depuis les données publiques. Le partage d’un calcul ne prouve pas à lui seul la direction historique d’une transmission. Ne retenir que les relations dont les deux emplois sont attestés. Les retraits ne donnent aucun nouveau moyen à K.

## Périmètre verrouillé

Le point de départ est K instruit U876b, mêmes 28 déclarations et mêmes plafonds. Les variantes n’utilisent aucun nom dans la décision, aucune trace du professeur, aucune mémoire entre départs. La matrice, les diagnostics et les solutions restent hors du processus. Les 22 variantes portent chacune sur les quatre mêmes départs, y compris les retraits attendus sans effet. Les cinq parcours appariés sont sur les seuls 40 départs de développement A+B. Exiger l’identité des trajectoires avec le témoin U876b, du rejeu et de la réinstanciation. D et confirmations restent fermés, C isolé, pilotes et site intacts.

Les essais exploratoires sur ces ouvertures ont déjà montré un risque de coût sur HOLE, une différence de résolution sur THER avec les contributions unitaires et sur MIND avec le classement faible. Le gel précède les contrôles conjoints complets. Ces observations ne sont donc pas des prédictions sur données nouvelles.

```sh
node --test --test-concurrency=1 tests/unified/conditional-supply.test.mjs tests/unified/sequence-coordination.test.mjs tests/unified/collective-extent.test.mjs tests/unified/trial-bindings.test.mjs tests/unified/staged-assignments.test.mjs tests/unified/prepared-contrast.test.mjs tests/unified/cross-contributions.test.mjs tests/unified/cross-readings.test.mjs tests/unified/discernment.test.mjs
node scripts/unified/transmission/contributions.mjs ../u-lab/U879-contrast baseline,category,classify,literal,near,decline,order,initial,weak,loss,pooled,seen,unit,late,unguided,unitplain,flip,flipunit,plain,direct,flat,recheck 3
node scripts/unified/transmission/contributions.mjs ../u-lab/U879-paired empty,active,passive,unlinked,restart 4
```

Exécuter sur deux copies propres du même commit, avec les prérequis du banc de développement. Les 58 tests passent avant gel, dont le rapprochement à l’énumération brute de 3 456 systèmes à trois choix binaires et deux quantités, avec les multiplicités, sans elles et après examen payant. Une coupure avant achèvement laisse l’essai ouvert.
