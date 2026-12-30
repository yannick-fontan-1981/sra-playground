# HT13 · Ce que SRA Agent reprend de Sokoban

**Deux questions guident les trois transferts.** Si je consomme cette place, que reste-t-il aux autres obligations ? Si je défais un progrès, à quelles conditions pourrai-je le retrouver ?

Le solveur TypeScript de PicoKosmos sert de professeur. La revue HID décrit ses gestes, leurs conséquences et les choix concurrents. Codex a formulé les hypothèses et extrait les mécanismes communs. Les pilotes de jeu utilisent les rôles qu’ils reconnaissent dans leurs observations. Ils ne reçoivent ni le nom du jeu, ni les trajectoires du professeur, ni ce commentaire. Il s’agit d’un transfert programmé et contrôlé. L’acquisition autonome de ces abstractions reste à établir.

## Une seule place pour deux demandes

**PicoKosmos, niveau 2, geste 144.** FA2 va vers le haut. Sur une copie, l’action vers le bas pousse une caisse de 87 à 99 et porte le nombre de cibles occupées de deux à trois. Le gain est trompeur. Même en retirant les autres caisses pour calculer les possibilités individuelles, les charges en 98 et 99 ne disposent chacune que de la cible 99. L’essai a été annulé sur la copie et le retour à l’état antérieur a été vérifié.

Les [rôles et les cibles](../../../src/gsa/exclusive-resources.ts) sont représentés par des ensembles d’indices. Le même calcul intervient dans [le plan de placement](../../../src/gsa/transport/plan-v2.ts), dans les comptes de THER et dans les trajets de ZIPP. Une pénurie est concluante si les besoins sont obligatoires, les offres exhaustives et les usages exclusifs pendant la période étudiée. Une affectation possible exige encore une vérification du trajet ou de l’ordre.

### THER · Les comptes d’une ligne et d’une colonne

Une cellule allumée compte une fois dans sa ligne et une fois dans sa colonne. Le pilote [traduit les deux familles de comptes](../../../src/gsa/incidence-capacity.ts) en affectation, puis [réduit les longueurs de remplissage possibles](../../../src/gsa/factors/reserved-prefixes.mjs). Une cellule dispose d’une place privée. Si elle reste éteinte, elle garde cette place. Si une unité de colonne prend cette place, la cellule doit prendre une unité de ligne. Les totaux doivent être égaux.

Au niveau 1, les lignes demandent 0, 1 et 3. Les colonnes demandent 1, 2 et 1. La dernière ligne doit être pleine. En laissant éteint le coin inférieur gauche, il ne resterait que deux places pour trois demandes. Dans la représentation complète, sept obligations n’auraient que six offres. Après cinq attributions imposées, il reste deux demandes pour une offre. Le centre doit aussi s’allumer pour achever la colonne centrale.

| Intervention | Premier clic visible | Cellules modifiées au retour | Nœuds de contrôle du niveau |
| --- | --- | --- | ---: |
| Témoin | (21, 49) | Coin inférieur gauche | 10 |
| Réservation sans priorité | (21, 49) | Coin inférieur gauche | 1 |
| Réservation et priorité | (35, 35) | Centre et case en dessous | 1 |

Le premier calcul élimine des possibilités incompatibles. Le second choisit, à coût égal, un clic nécessaire dont les effets prévus distinguent plusieurs explications. Le retour au centre écarte le clic local, le remplissage vers l’extrémité opposée et l’activation de la chaîne entière. Le témoin apprend la même distinction au deuxième geste. Les trois parcours finissent le niveau en trois gestes.

### ZIPP · Les arrivées d’un chemin sans répétition

Chaque site restant, à l’exception de la fin, doit avoir une sortie. Chacun, sauf le départ courant, a besoin d’une seule entrée. [La réservation](../../../src/gsa/factors/reserved-route.mjs) cherche des entrées distinctes avant que [le planificateur de trajet](../../../src/gsa/factors/itinerary.mjs) poursuive son exploration.

Au niveau 5, le calcul envisage la liaison 7 → 6. Si elle est utilisée, les sites 11, 5 et 1 n’ont plus que deux arrivées. Le site 11 impose 10. Le site 5, qui pouvait viser 0 ou 10, et le site 1, qui ne pouvait viser que 0, se disputent alors 0. **C’est exactement le conflit local des deux caisses.** L’arc est écarté en simulation. Aucun undo physique n’est nécessaire pour ce choix. Les numéros de sites appartiennent au repère interne. Le premier clic réel est (42, 8), projection du clic interne (21, 8).

Le calcul passe de 38 à 33 développements, en ajoutant six vérifications d’affectation. Quinze arcs sans affectation sont écartés au fil de ces vérifications. Le trajet joué reste identique, en 24 gestes. Le contre-essai qui modifie aussi le classement des branches conserve 38 développements à ce niveau et en ajoute un au niveau 2. Ce classement reste séparé.

## Une perte provisoire peut faire partie de la solution

**PicoKosmos, niveau 1.** La place 32 est libérée au geste 5. Le compte baisse de cinq à quatre. La place est réoccupée au geste 20, alors que seulement trois cibles sont occupées. Il faut attendre le geste 336 pour retrouver cinq occupations. Un compte seul ne détermine pas l’état des engagements.

### HANO · Reprendre un plan en contrôlant le contenu des piles

[Le contrôle de continuation](../../../src/gsa/verified-continuation.ts) vérifie chaque transition et son coût jusqu’au premier état final. Dans [PicoKosmos](../../../src/gsa/transport/observed.ts), il sert à vérifier le plan dans le monde observé. Dans [la distribution ordonnée](../../../src/gsa/factors/confirmed-distribution.mjs), il sert à revalider un reste de plan après confirmation du geste précédent. La sélection, les piles, les capacités et l’ordre doivent rester compatibles. Un désaccord rend le plan à réexaminer.

| Niveau 3 | Geste local | Geste depuis le niveau 1 | Observation |
| --- | ---: | ---: | --- |
| Prévision | 3 | 19 | La suite propose six transferts au prix de douze gestes. Elle prévoit le retrait et la récupération. |
| Retrait | 6 | 22 | Le disque 0 quitte la cible. Le compte passe de un à zéro. |
| Retour | 8 | 24 | Le disque 2 rejoint la cible. Le compte repasse à un. |

La reprise réduit les développements des propositions de distribution retenues de 100 à 6 sur ce niveau et de 929 à 32 sur les quatre niveaux. Elle ajoute 278 transitions simulées à revérifier au cours de 52 reprises. Le retrait de la reprise retrouve 929 développements. Le parcours reste de 60 gestes. Ces compteurs ne représentent ni le temps mural ni la totalité des calculs du pilote.

## Examiner les preuves

- La [réduction des certificats enregistrés](equivalences.json) se recalcule avec `node scripts/unified/transport-equivalence.mjs --check`. Le [vérificateur](../../../scripts/unified/transport-equivalence.mjs) retire uniquement une obligation réduite à un seul choix et l’offre correspondante. Dans les trois cas, les deux listes d’options restantes, après renommage, sont `[[0],[0]]`. D’autres pénuries restent irréductibles. La réduction est une explication après mesure et ne suppose pas que le pilote a parcouru cette suite précise d’éliminations.
- Le [lecteur hors ligne](../../../scripts/unified/transport-reader.mjs) se construit avec `node scripts/unified/transport-reader.mjs` sous Node 24. Ouvrir `dist/hid-transport/preuves.html` dans un navigateur récent. Les entrées `#THER`, `#ZIPP`, `#HANO`, `#PICO` et `#axes` donnent les exemples documentés. Les images viennent du rejeu. PicoKosmos est schématisé depuis les positions observées. Les explications sont rédigées pour cette étude. Les données brutes restent accessibles sous chaque exemple.
- Le [contrôle des parcours](../../../scripts/unified/transport-transfer.mjs) vérifie les ouvertures, les gestes, les transformations, les retours et les crédits. Les trois jeux sont des admissions historiques. Le changement de premier geste sur THER et la diminution de certains calculs sont démontrés par retrait. Aucune victoire nouvelle ne peut leur être attribuée.
