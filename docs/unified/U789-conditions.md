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

## U789h · Interaction de cinq niveaux

[Archive des huit reprises](evidence/U789h-links.json.gz) · [Vérificateur](../../scripts/unified/matched-dependency-verdict.mjs) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/c0380666fcac045793d8248cef2b565a652046e2)

Les deux témoins existent avant intervention. Un passage modifié a été occupé, une transformation a été suivie d’une entrée et d’une sortie. Après retrait de la destination finale, les huit états de reprise sont distincts. Ils produisent deux suites de décisions.

| Conservation | Niveaux avec sols | Niveaux sans sols | Premier écart de commande avec l’effacement |
|---|---:|---:|---|
| Les deux | 8 | 8 | 96 |
| Passage seul | 3 | 3 | Aucun |
| Transformation seule | 3 | 3 | Aucun |
| Aucun effet | 3 | 3 | Aucun |

Sur chacun des deux fonds, l’interaction vaut 8 − 3 − 3 + 3 = **5 niveaux**. Aucun écart de décision pour la liste de sols. Le premier changement de question a lieu à l’ouverture du niveau 4 et la deuxième commande de ce niveau passe de 2 à 1. Les deux parcours complets ont chacun 444 gestes. Les six autres s’arrêtent après 190 gestes chacun.

Au quatrième départ on peut faire l’erreur de vouloir ouvrir une porte sans moyen de rejoindre ses commandes, ou de traverser un obstacle sans savoir comment traverser la porte. Le gain prouvé porte sur la disponibilité simultanée des deux relations dans [le calcul de H](../../src/gsa/factors/substances.mjs). Il ne prouve ni leur nécessité dans toute solution, ni l’attribution de chaque crédit suivant à un usage local des deux. Le niveau 4 conditionne aussi l’accès aux suivants.

**Remontée.** Préserver séparément le moyen de rendre un matériau praticable et l’obligation d’occuper les commandes d’une ouverture. Une disparition seule et une variation d’aspect seule restent des hypothèses. Vérifier l’usage ultérieur par le même acteur et la compatibilité des rôles.

**Retour.** Le lecteur H recevant les deux conserve les six derniers crédits après les deux de K. Tester ensuite l’apprentissage par le seul K et une remise bornée sans chemin, coordonnées, ordre de tâches ni décision de H. À confronter à des univers sans correspondance et à une loi temporaire. Développement uniquement.

Les huit rejeux contrôlent 2 028 gestes. Temps mural 143,44 s à quatre travailleurs. Pour les deux réussites, 21,37 et 16,84 s CPU dans l’hôte, 95,23 et 66,28 s dans le spécialiste. Pour les reprises courtes, 9,75 à 11,39 s et 30,84 à 32,34 s. Pic du spécialiste 1 575 520 Kio. Ces mesures isolées ne suffisent pas pour attribuer un gain de vitesse. Aucun changement du pilote actif.

```sh
node scripts/unified/matched-dependency-verdict.mjs
node --test tests/unified/common-matched-dependency-verdict.test.mjs
```