# U789g · Que signifie une condition du placement ?

[U789f](U789-roles.md) laisse trois explications en concurrence. Un passage peut devenir praticable après occupation de marques. Une ressource peut se transformer en sol franchissable. Le registre des sols ordinaires pourrait suffire à expliquer une partie du gain.

Même reprise de développement SS02 autorisée après deux crédits. Rejouer le même préfixe de K, imposer la concordance de toutes les décisions de H avant de lui donner les retours, repartir sans souvenir de sortie, ni plan, ni autre mémoire. Garder la relation de contact et la destination de placement dans les huit cas. Le niveau, les actions disponibles et les budgets restants sont inchangés.

| Effets conservés | Avec registre des sols | Sans registre des sols |
|---|---|---|
| Tous les effets observés | joint | uncovered |
| Passage après mise en place | closed | gatebare |
| Transformation en sol | surface | floorbare |
| Aucun des deux | neither | bare |

Mesurer la présence effective de chaque effet avant et après la coupure. Si aucun exemple d’un effet n’a été observé, son retrait doit laisser les mêmes décisions. Une interaction nulle dans ce cas ne dit rien d’une situation où les deux seraient disponibles. Référence positive attendue pour joint, gestes identiques à placement dans U789f. Référence négative pressentie pour neither, 3 niveaux comme sans restriction avec sortie. Comparer les questions, les premiers choix et les effets à l’effacement. Distinguer l’influence du sol appris de celle du sol obtenu par conversion.

Ce contrôle retire des informations après l’apprentissage de H. Il n’apporte aucune nouvelle observation au moteur et ne permet pas de conclure à une transmission par K.

```sh
node --test tests/unified/common-matched-dependencies.test.mjs tests/unified/common-matched-state.test.mjs
node scripts/unified/matched-dependencies.mjs ../u-lab/U789-links joint,closed,surface,neither,uncovered,gatebare,floorbare,bare 4
```