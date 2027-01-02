# U909b · Quand une mesure supplémentaire sert-elle au prochain problème ?

[Protocole](U909-protocole.md) · [Calcul de la règle](../../src/gsa/knowledge/common/future-relevance.mjs) · [Vérification intégrale](../../scripts/unified/relational/relevance-replay.mjs) · [Comptage](../../scripts/unified/relational/relevance-report.mjs) · [Rapport](evidence/U909b-report.json.gz) · [Comparaisons dédupliquées](evidence/U909b-contrasts.json.gz)

**À travail expérimental global égal, 19 680 réponses sur 24 576 en faisant suivre deux historiques de la demande qui correspond à chacun, 17 280 en les inversant.** L'écart de 2 400 réponses se réduit à **6 sur 32 comparaisons distinctes** après retrait du poids des répétitions. Parmi ces 32, 20 réussissent dans les deux cas, 6 restent indécises dans les deux et aucune ne se dégrade sous le sens attendu de la comparaison. Si le futur contredit l'habitude, le signe s'inverse. Aucun jeu ni niveau nouveau. Expérience C entièrement construite.

## N3 · L’objet du raisonnement est un autre raisonnement

Le lecteur sait déjà répondre au premier problème. Deux explications disent encore des choses différentes sur la continuité d'un service. Faut-il payer la mesure qui les séparerait ? La question change de sens selon les conséquences de cette distinction pour la suite. K apprend à conserver ou à abandonner **l'occasion de mesurer**. Les observations sur lesquelles il s'appuie sont ses propres projections de réponses successives. Il n'apprend ni les lois du monde ni la correspondance de départ avec les accès de [SS18](distillation/SS18.md).

Les trois possibilités fournies sont une relève libre, une relève par chevauchement et une relève qu'autorise une transmission dirigée. Les deux dernières peuvent par exemple toutes deux exclure un passage alors que la première l'autorise. Sur la demande suivante, retourner le sens de la transmission rend la troisième possible, les deux autres verdicts restent inchangés. Connaître l'issue du premier problème ne suffit donc plus. L'inverse est possible quand le sens courant est celui de la suite. Un autre cas laisse toujours une présence commune. Il fait réussir toutes les comparaisons, même après abandon de l'enquête.

**Fourni** — le vocabulaire d'hypothèses, le rapprochement des versions du maintien, la construction des demandes et des successions, l'appareil d'essai appris en U905 tenu fixe, un horizon de deux demandes et le seuil de deux occurrences sans utilité. Les exercices à neuf participants, les situations à dix et les demandes à sept sont disjoints, dans un domaine que le développeur a construit et observé.

**Reconstruit** — la projection des conclusions sous les alternatives vivantes, les dimensions qui séparent les couples encore confondus, le resserrement sur la relève, les compteurs d'utilité et la décision de transmettre ou de suspendre la mesure suivante. L'élève reçoit les demandes successivement, sans renseignement sur la bonne règle ni sur la demande du futur test. Après redémarrage, le premier historique dissymétrique donne deux usages distinctifs sur deux pour la comparaison entre relève déléguée et libre, zéro sur deux pour la comparaison entre délégation et chevauchement. Le second donne l'inverse. Aucune entrée historique brute n'est remise à l'élève testé.

## Effet sur la décision et coût

Les 13 conditions réalisent chacune 12 288 applications. Elles croisent 16 consommations, 96 installations et huit demandes, avec répétitions. Toutes résolvent la demande présente, sans changement de la première mesure. Les 2 400 différences possibles interviennent ensuite. Les colonnes suivantes comptent les réponses obtenues sur 12 288 présentations pour chaque direction ultérieure. Les absences de réponse sont des abstentions, aucune réponse erronée n'a été observée.

| Historique ou contrôle | Mesures exécutées | Distinctions reconnues sur 2 400 | Loi unique conservée | Sens direct | Sens inverse |
|---|---:|---:|---:|---:|---:|
| Sans mémoire | 16 608 | 0 | 7 392 | 9 840 | 9 840 |
| Arrêt après réponse | 14 208 | 0 | 4 992 | 8 592 | 8 688 |
| Régularité stable apprise | 14 208 | 2 400 | 4 992 | 8 592 | 8 688 |
| Changement appris | 16 608 | 2 400 | 7 392 | 9 840 | 9 840 |
| Premier historique | 15 360 | 2 400 | 6 144 | 8 592 | 9 840 |
| Second historique | 15 456 | 2 400 | 6 240 | 9 840 | 8 688 |
| Égalité exacte du contexte stable | 15 808 | 800 | 6 592 | 9 424 | 9 456 |
| Comptage marginal | 16 608 | 2 400 | 7 392 | 9 840 | 9 840 |
| Consultation passive | 16 608 | 2 400 | 7 392 | 9 840 | 9 840 |
| Premier historique en balayage direct | 15 360 | 2 400 | 6 144 | 8 592 | 9 840 |
| Stable puis changement | 16 608 | 2 400 | 7 392 | 9 840 | 9 840 |
| Changement puis stable | 14 208 | 2 400 | 4 992 | 8 592 | 8 688 |
| Même reprise avec besoin ancien irrévocable | 16 608 | 2 400 | 7 392 | 9 840 | 9 840 |

Les 30 816 mesures des deux historiques dissymétriques restent exactement les mêmes lors de l'inversion des suites. Les opérations préparatoires et les réservations aussi. Sur les deux paires adaptées, l'élève égale les 19 680 réponses de l'enquête complète avec 2 400 mesures en moins. L'arrêt systématique donne 17 280 réponses. La mémoire ne produit donc pas un gain de réponse face à la stratégie qui mesure tout. Elle autorise une économie sous une condition vérifiable. Appliquer le premier historique au sens direct sacrifie 1 248 réponses par rapport à l'enquête complète. Appliquer le second au sens inverse en sacrifie 1 152. Ces pertes justifient de conserver un mécanisme de réouverture.

Deux enseignements avec les mêmes énoncés présentés dans un autre ordre mènent aux deux extrêmes. En présence de stabilité, l'enquête cesse 2 400 fois sans perte sur la suite de même classe. Si la classe change systématiquement, la mémoire rouvre l'enquête et retrouve 7 392 réponses contre 4 992 avec arrêt. Dans l'autre sens, deux occurrences sans besoin rendent de nouveau les mesures facultatives. Ce réapprentissage vient de nouvelles paires d'étude en processus neuf. L'application ne reçoit aucun retour des réponses finales. Aucune détection en ligne d'un renversement imprévisible n'est établie.

- L'apprentissage du premier historique débite 56 développements, 6 988 arêtes et 92 tests pour huit entrées. Au plus neuf branches. L'application conserve 16 608 réservations de mesures dans chaque condition, même en cas d'abandon. Le plafond observé reste de 28 branches sur 32. Les 1 248 mesures évitées réduisent les développements de 209 088 à 202 848 et les arêtes de 42 453 176 à 41 212 216. Même décision en recherche directe, 2 400 arêtes de plus. Ces totaux couvrent les 12 288 applications, sans hausse des plafonds par épisode.
- Sur ce passage, les temps des processus d'application sont de 9,705 s à froid et 9,209 s pour le premier historique. Les écarts de temps ne sont pas qualifiés. Les compteurs et les durées des autres essais sont conservés dans le rapport.
- Le dernier lecteur reçoit les seules hypothèses survivantes, la nouvelle situation et les limites. Il ne reçoit aucune identité, source d'apprentissage, consigne de sens ou réponse. Sur 479 232 présentations pondérées des trois demandes, il y a 30 entrées distinctes par condition. Elles sont calculées une fois dans chaque condition. Pour chaque condition, 384 entrées supplémentaires repassent sans cache dans un autre processus. Les 4 992 répliques reproduisent toutes les sorties. La déduplication du contraste garde comme clé le couple ordonné des entrées complètes au lecteur final pour le cas adapté et le cas inversé. Ni le verdict ni l'identité de la source n'entrent dans cette clé. Les six contrastes favorables apparaissent respectivement 416, 416, 416, 384, 384 et 384 fois.

## Registre de fécondité et suites

| Source et opération | Ce qui a circulé | Effet et limite |
|---|---|---|
| U908 vers N3 en C | Le maintien d'un accès devient maintien d'une occasion intellectuelle | Analogie humaine. L'effet causal porte sur le choix de continuer l'enquête. Aucune découverte autonome de l'analogie. |
| Classification de conséquences vers apprentissage des suites | Oublier les attributs communs aux deux explications | 2 400 distinctions retrouvées contre 800 avec identité de contexte. Une généralisation erronée risque la perte chiffrée ci-dessus. |
| E, M et filiation | Séparer ce que concluent les hypothèses de ce qu'elles pourraient permettre ensuite | Nouveau contenu relationnel rechargé après redémarrage, seuil et mode de comparaison fournis. Aucun nouvel archétype inscrit dans le registre natif. |
| G et R | Décider si la mesure déjà engendrée reste utile et rouvrir après contradiction | La même demande finale peut exiger une mesure que le premier verdict rendait superflue. Les futurs sont construits par l'examinateur. |

L'inversion réemploie les deux bras tels quels. Un choix en ligne devrait encore découvrir quand croire l'historique ou lui résister avec une observation disponible avant la mesure. La comparaison ne justifie aucune promotion. C reste isolé.

## Reproduction

Les [trois](evidence/U909b-study.json.gz) [archives](evidence/U909b-apply.json.gz) [brutes](evidence/U909b-transfer.json.gz) proviennent de `f7d5aad3eac2b2537a85285b52783320b6e8cce7`. Le contrôle complet reconstruit l'apprentissage, rejoue sans partage des préfixes les 159 744 applications, compare les mesures et les mémoires aux deux extrêmes U907, vérifie les limites et refait les calculs des lecteurs finaux. Les 32 tests ciblés incluent le coût d'un arrêt et un renversement défavorable.

```sh
node --max-old-space-size=4096 scripts/unified/relational/relevance-replay.mjs
node --max-old-space-size=4096 scripts/unified/relational/relevance-report.mjs
node --test --test-concurrency=1 tests/unified/consequence-classes.test.mjs tests/unified/remaining-evidence.test.mjs tests/unified/facility-report.test.mjs tests/unified/aftermath.test.mjs tests/unified/aftermath-report.test.mjs tests/unified/future-relevance.test.mjs tests/unified/relevance-report.test.mjs
```
