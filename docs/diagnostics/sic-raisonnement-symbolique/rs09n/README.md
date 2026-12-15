# RS-09N · Répondre à qui, après quel geste ?

Le [protocole](PROTOCOLE.md) sépare la réciprocité présupposée **C16**, le contraste de deux prévisions **C13** et l’anticipation d’une réaction **P23**. Une relation orientée A vers B, suivie de la possibilité de solliciter B, suffit pour envisager B vers A. Elle ne suffit pour garantir ni le retour ni un avantage à rechercher ce retour.

## GARE depuis L1

Moteur `dbfb5de97818c5f1f1600738ab56d4990bb4295d`. Un seul passage SIC actif, sans remise à zéro ni reprise. Les niveaux prennent 7, 9, 2, 16, 16 et 6 gestes. [Les 56 commandes, les effets publics et les six empreintes](parcours.json) sont conservés par rapport à 06M. Les questions de 07P se retrouvent sur les mêmes observations. Les compteurs du registre central retiennent seulement les trois interventions émises, là où l’observateur récupère aussi les hypothèses que le plan écarte.

| Étape | Nombre | Ce qui est vérifié |
| --- | ---: | --- |
| C16 envisageable | 21 | Vingt observations dont deux destinataires au geste 54 |
| C16 testable | 4 | Neuf commandes pourraient transférer vers l’émetteur initial |
| C16 testée | 3 | L6, gestes locaux 4 à 6. Les trois transferts observés correspondent au destinataire prévu |
| Attentes sans verdict | 18 | Dix-sept sans commande pertinente et une écartée au L5 |
| Choix modifié | 0 | Une seule proposition conservée à ce coût et dans cette classe de progrès lors de chaque comparaison |

Au geste 37, [le contrôle de distance au prochain effet](horizons.json) trouve deux gestes avec le choix retenu et cinq en renvoyant la charge. Au geste 54, le transfert de 2 vers 3 laisse la question de 2 vers 1 ouverte. Les retours suivants portent sur 3 vers 2 puis 2 vers 3. Les trois sont compatibles avec la prévision conditionnelle et contredisent la projection indépendante. Celle-ci simule l’action des bras sans déplacement du porteur. Ce contrôle virtuel ne remplace pas une intervention indépendante exécutée.

## Effet du raisonnement à coût égal

[Le test de transfert](transferts.mjs) varie les formes, l’échelle, l’orientation, les positions et les commandes. Il conserve les mêmes bénéfices, le même effort et les mêmes perturbations des deux côtés de la comparaison. Les [trois scènes construites](transferts.json) changent de destinataire après retrait de C16 ou de C13. Ce résultat concerne l’arbitrage à égalité de coût dans le modèle. Aucun niveau gagné ni geste économisé ne lui est attribué sur GARE.

Les faits de choix fournissent à la grammaire les nombres de transferts, le déplacement et les deux participants. La phrase affichée dans le test porte sur ces cas construits. La composition du reste du Resolution Summary n’est pas établie par ce contrôle. P23 demeure ouvert tant que cette comparaison n’est pas éprouvée sur une seconde famille.

## Contrôles

Depuis ce dossier, exécuter `node verifier.mjs` et `node transferts.mjs`. Le premier contrôle relie les présuppositions au sens de la réponse, à la commande, aux preuves, à la clôture et au coût. Le second recalcule les choix et les retraits. [L’observateur](observer.mjs) est chargé par `node --import` pendant le passage natif, [l’archivage](archive.mjs) contrôle les traces antérieures. Le fichier de 07P sert à [la recherche en largeur](horizons.mjs).

Typage, 433 tests ciblés et contrôle de continuité de 188 niveaux sur tickets conservés. Aucun second passage des 111 jeux.
