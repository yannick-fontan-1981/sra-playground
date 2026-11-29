# Quels chantiers de généralisation pour SIC Fallback ?

## Cycle 6 · Expériences comparables et reprise après mesure

SS08 est résolu depuis N1 sur `85f51694` avec 393 gestes. N7 passe de 69 à 66 gestes et N8 est gagné en 38. En N8, SIC prépare le contraste entre un effet local et un effet à distance, observe la différence, contrôle le retour partiel et exploite la relation appui–porte pour traverser. La réserve fraîche de deux familles passe de 196 à 492 contrastes conclus sur 1 024 à budget égal. L’articulation suivante porte sur les explications temporelles concurrentes à image finale identique. [Bilan et reproduction](cycle-06-batterie.md)

## Cycle 5 · Révision du sous-but et reprise d’un trajet réellement bloqué

SS08 N7 gagné deux fois en 69 gestes sur `80d7c8a2`. N8 reste ouvert à chaud et à froid. La réserve fraîche passe de 1 024 à 2 957 réussites sur 3 072 situations. Les 107 et la continuité de ce SHA sont en qualification. [Rapport du cycle et reçus](cycle-05-revision.md)


## Cycle 4 · Départager plusieurs explications d’un échec

La famille native gagne onze situations supplémentaires sur 32. Sur 2 048 navigations simulées, le candidat gagne 421 cas et en perd un. Ce dernier cas écarte l’activation générale. SS08 N7 et N8 restent ouverts. Les deux campagnes historiques donnent 106 jeux complets sur 107, puis deux relectures isolées de WA30 retrouvent les neuf niveaux et les 613 gestes. Le prochain raccord à éprouver concerne la révision du sous-but après répétition d’un même retour public. [Rapport, généralité et articulation manquante](https://github.com/yannick-fontan-1981/sra-playground/blob/b89572db3110255af7be8525a8e1cd3dbe8114bc/docs/diagnostics/sic-plan-arbitration/cycle-04-explications.md)

**La priorité actuelle est de composer plusieurs changements utiles et de savoir quand lancer cette expérience.** Sur LOGI L5, cette combinaison a produit une victoire autonome en 39 coups, depuis un départ où le témoin échoue à 90. Les deux autres priorités sont de déduire où déplacer un mécanisme pour ouvrir une possibilité, puis de retrouver une continuation depuis la situation obtenue. Une poussée, une permutation, une attente ou un changement de personnage peuvent rendre une commande ultérieure utile. Chacun des quatorze chantiers ci-dessous a une expérience sur les jeux sources et un critère pour juger le résultat.

## Les faits qui orientent le choix

- **KEYD L2 fournit un témoin rare.** Dans la victoire en 62 coups de v32 après le L1, supprimer le coup 57, ou lui substituer l’une des quatre autres commandes essayées, fait perdre la suite. Au coup 30, SIC avait aussi prédit correctement son effet, mais chacune de ces substitutions conserve la victoire. Sur VOIS L1, v32 exécute cinq continuations vérifiées et gagne en 103 coups, contre 57 pour v31. L’attribution causale est établie sur la suite de KEYD. L’écart de VOIS mesure le coût global de la politique. [Interventions KEYD et SWCH](capacites-v32.md) · [Comparaison des versions](bilan-trois-chantiers.md)
- **Le test spatial a déjà montré ses limites sur les sources.** Un modèle historique de repère mobile prédit 236 des 310 arrivées mobiles de GRAV L2–L5. Sur GIGO L2–L5 il en prédit 127 sur 127, à égalité avec la répétition du dernier déplacement, et prédit aussi un mouvement dans les 100 cas immobiles. Une théorie de la destination peut donc manquer entièrement le moment où elle devient applicable. Le même banc couvre GARE et CATR L2–L3, POLA L2–L5, CWSE et MOTO L2. [Mesures par jeu et par niveau](../../architecture/sic-source-moving-frame-interventions.md)
- **Les niveaux avancés élargissent la matière disponible.** Les campagnes historiques de SIC seul ont des parcours qualifiés sur 636 niveaux des 100 jeux. Elles fournissent notamment des exemples de ressources consommables, de décisions simultanées, d’attente utile et de buts hors champ. Certaines victoires viennent de familles de résolution spécialisées. Pour le Fallback générique, on peut en extraire des préfixes publics, masquer la suite et vérifier s’il redécouvre la relation par lui-même. [Inventaire des campagnes](../../architecture/sic-v8-reference-levels.md) · [Épreuves des niveaux 5 et 6](../../architecture/sic-v8-validation.md)

## Quatorze chantiers, chacun avec une expérience qui peut échouer

Le [registre des généralisations manquantes pour Custom 4](generalisations-manquantes-custom4.md) relie ces chantiers aux niveaux ouverts, aux réalisations dans le solveur et aux preuves encore nécessaires.

### Première priorité · Décider quoi faire après un changement

| N° | Capacité recherchée | Première expérience sur les sources | Ce qui ferait retenir la piste |
| --- | --- | --- | --- |
| 1 | **Estimer à quoi sert une action.** Distinguer une nouvelle image, une possibilité ouverte, son utilisation et sa contribution au but. | Sur KEYD L2 et GABA, rejouer une préparation présente, omise ou remplacée depuis le même préfixe. Demander à SIC d’annoncer avant le coup quelle prochaine action devrait devenir utile. VOIS fournit le cas d’effets corrects mais coûteux. | Une action nouvelle devient possible, SIC l’utilise en partie et le témoin perd cet avantage. Le classement doit aussi laisser avancer une livraison qui progresse déjà et déprioriser une boucle sans possibilité nouvelle. |
| 2 | **Réviser exactement la partie fausse d’un plan.** Si A a bougé un objet et que B échoue, conserver le déplacement. Identifier ce qui permet de départager une mauvaise commande, un mauvais sujet ou une mauvaise condition. | SWCH L2 et L3 contiennent des révisions vérifiées après intervention. Depuis un préfixe public, laisser SIC produire lui-même A, constater l’échec de B, choisir une alternative et prédire son prochain usage. Comparer à l’effacement complet du plan et à sa répétition. | Une autre suite aboutit sur un second emplacement et SIC la choisit en autonomie. Compter aussi les contradictions répétées dans un contexte inchangé. |
| 3 | **Retrouver une continuation depuis une situation atteinte par un autre chemin.** Indexer ce qui peut encore être fait par les objets, les relations et les effets vérifiés. | Constituer sur KEYD, SWCH et GABA des paires de préfixes d’histoires différentes. Apprendre un fragment sur l’un, prédire sa première conséquence sur l’autre, puis le poursuivre ou le corriger. Employer ESCT comme piège, car des positions visibles identiques peuvent y répondre différemment. | Réutilisation autonome sur un préfixe tenu à l’écart. Sur une paire trompeuse, une courte action discriminante ou un premier effet contradictoire doit arrêter la mauvaise continuation. |

Les trois chantiers se séparent expérimentalement. Le premier peut reconnaître une occasion sans savoir réparer un plan. Le deuxième peut réussir sur place sans retrouver l’occasion ailleurs. Le troisième peut réutiliser une suite sans savoir si elle sert le but. Cette séparation permet d’attribuer le gain au bon mécanisme. [Révisions source](capacites-v32.md) · [Positions visuellement identiques et effets distincts](../../architecture/sic-source-control-occupancy.md) · [Arbitrage des plans](../../architecture/sic-plan-continuation-source100.md)

### Deuxième priorité · Inventer une possibilité et la mettre à l’épreuve

| N° | Capacité recherchée | Première expérience sur les sources | Ce qui ferait retenir la piste |
| --- | --- | --- | --- |
| 4 | **Lire une indication d’effet futur.** Relier une marque à un sujet, une commande et un repère. Prévoir aussi dans quelles dispositions le sujet reste immobile. | Sur GRAV, GARE, POLA, CWSE, CATR, GIGO et MOTO aux niveaux supérieurs documentés, opposer point fixe, mouvement propre et position relative à un mécanisme. Replacer le repère là où deux explications prédisent des arrivées différentes. | Plus de destinations exactes sur des dispositions écartées de l’apprentissage **et** moins de mouvements imaginaires. Comparer au dernier déplacement et au modèle déjà intégré. |
| 5 | **Choisir l’expérience qui tranche au bon moment.** Une frontière peut être un lieu inaccessible, une commande toujours sans effet ou une configuration que SIC échoue à maintenir. | Sur KEYD, SWCH et VOIS, comparer B seul, A puis B, et, quand il discrimine deux explications, un autre ordre ou un autre placement. Déclencher l’essai si ses issues conduisent à des décisions différentes. Comparer une poursuite productive de GABA et un retour sans progrès. | Moins de commandes avant le premier usage vérifié. Un résultat négatif doit éliminer une hypothèse ou modifier le choix suivant. Mesurer en parallèle les plans utiles interrompus. |
| 6 | **Résoudre une inconnue portant sur une capacité.** Partir d’un effet jusque-là impossible et énumérer les dispositions qui le rendraient possible. | Sur VOIS et ZIPP, reproduire l’invention d’une suite à partir d’effets élémentaires. Sur SKBN, GABA, KLOT et les sept jeux de repère, demander quels placements réalisables ouvriraient un accès ou un contrôle inédit. Vérifier séparément le transport, la position d’action, l’effet annoncé et le premier usage sur place. | SIC élimine un placement inaccessible ou stérile, en réalise un autre et exploite une possibilité absente au départ. La liste des dispositions et le motif de leur classement sont établis avant l’essai. |
| 7 | **Apprendre qui commande quoi et coordonner les rôles.** Discriminer l’objet commandé, celui qui suit passivement et celui qui doit rester en place. | Sur VOIS, y compris L5, et sur les préfixes de mouvements couplés, comparer la même commande avec et sans changement de contrôle. Puis demander de déplacer B en préservant une propriété de A, et d’enchaîner avec un deuxième but. | SIC démontre deux contrôles indépendants quand ils existent, sait reconnaître le cas couplé et préserve le premier acquis en atteignant le second. |

Une capacité à trois gestes est déjà attestée sur VOIS et ZIPP. Le pas de recherche est d’en inventer une sur une disposition inconnue, d’en comparer plusieurs et de comprendre laquelle mérite d’être menée à terme. [Équations et interventions](../../architecture/sic-capability-equations-results.md) · [Savoir morphologique](../../architecture/sic-preview-competition.md) · [Contacts et placements](../../architecture/sic-source-contact-layouts.md)

### Troisième priorité · Étendre ce que SIC peut représenter

| N° | Capacité recherchée | Première expérience sur les sources | Ce qui ferait retenir la piste |
| --- | --- | --- | --- |
| 8 | **Raisonner sur le temps, la phase et les effets retardés.** | SMLP L5 contient une attente utile et SIGN L6 un rendez-vous propre à chaque mode. Faire annoncer une fenêtre d’action. Comparer maintenant, un pas plus tôt et un pas plus tard lorsque ces interventions sont réalisables. | SIC prédit une fenêtre sur un nouveau préfixe et y agit. Mesurer aussi les attentes stériles et les déclenchements trop précoces. |
| 9 | **Se souvenir de ce qui est hors champ et reconnaître une information manquante.** | Sur BP35 L5 et SWCH L5, retenir une relation avant qu’elle disparaisse et estimer si elle est encore valable. Utiliser des paires d’ESCT à mêmes positions visibles pour tester le rôle de l’histoire. | La mémoire améliore le retour à un lieu ou la prochaine décision. Si deux histoires restent compatibles avec l’image, SIC choisit une sonde dont les résultats les distinguent. |
| 10 | **Prévoir les conséquences irréversibles.** Évaluer ce qu’un geste risque de faire perdre à d’autres pièces, à une ressource ou à une voie de retour. | Sur CAVA L5 et TU93 L5, comparer depuis les mêmes préfixes une action engageante et une autre laissant davantage d’options. Inclure les cas où consommer une ressource est nécessaire pour gagner. | À budget égal, moins de pertes évitables et maintien des victoires qui exigent de prendre un risque. Une prudence qui immobilise l’agent échoue au test. |
| 11 | **Déduire un but composé et préserver les conditions déjà remplies.** Deux réussites individuelles peuvent s’annuler si leur ordre est mauvais. | Comparer LOGI L5 (sorties simultanées), GABA L5 (placements alternatifs) et VOIS L5 (deux pièces). Masquer la fin des parcours. À partir des transitions publiques, faire proposer les relations à réunir et un ordre réalisable. | SIC prédit quelle relation doit encore être vraie à la fin. Le banc défait une des relations pour vérifier son rôle. La partie autonome doit maintenir les deux au moment du succès. |
| 12 | **Étendre un plan au-delà du premier effet visible.** Utiliser les éléments restants pour décider jusqu’où regarder, puis réajuster au premier écart. | COLM L6 donne un cas où regarder trois dépôts peut écarter une cascade ultérieure alors que six groupes sont visibles. Opposer recherche à horizon fixe et approfondissement sélectif, à temps égal. Utiliser aussi GABA L5 pour tester un détour de placement. | Un préfixe apparemment défavorable est conservé grâce à une conséquence annoncée puis constatée. Mesurer le résultat officiel, les coups et le coût de calcul. |
| 13 | **Raisonner sur des relations abstraites.** Une possibilité peut être une permutation, un regroupement ou la satisfaction d’une contrainte logique. | Extraire des prédictions sur FT09 L5, MEMO L5 et TRIA L5. Changer une caractéristique superficielle recevable, puis changer une relation déterminante. Prédire l’effet d’une commande dans les deux cas. | L’action reste juste lors du changement superficiel. Quand la relation change, SIC révise son choix. Une répétition littérale du parcours doit échouer sur au moins l’un des témoins. |
| 14 | **Transférer sélectivement entre niveaux et familles.** Décider quel fait réemployer, lequel revalider et lequel abandonner. | Sur TRIA L5 et sur des campagnes appariées de KEYD, SWCH et GRAV, comparer départ neuf, mémoire complète et mémoire des seules relations vérifiées. Écarter des familles entières pendant la conception de chaque nouveau module. | La mémoire accélère des parties où la relation persiste. Elle est invalidée tôt dans les cas où elle a changé. Publier aussi les écarts défavorables et les résultats à froid. |

Les exemples de cette troisième série proviennent des parcours sources de SIC seul. Leur réussite historique donne des situations et des témoins pour éprouver le Fallback. Le choix futur des règles, des seuils et des commandes appartient à l’expérience sur les sources. [Descriptions et conditions par niveau](../../architecture/sic-v8-validation.md)

## Ordre initial de travail et seuil d’un progrès décisif

1. **Premier lot proposé** — Partir de v31. Faire trois variantes isolables pour l’utilité, la révision et la reprise (1–3), plus leur combinaison. Préparer les paires de préfixes et les contrôles sources avant d’écrire les variantes. Garder KEYD comme témoin causal et SWCH comme témoin du passage du banc à la partie autonome. Employer VOIS pour détecter un excès d’expérimentation. Réserver une autre famille source entière pour la nouvelle hypothèse avant d’examiner ses résultats. POLA L3 a déjà servi au choix entre v32 et v33.
2. **Lots suivants** — Pour les mécanismes mobiles, tester 4 et 5 avant de les combiner avec 6. Pour la coordination, tester 7 puis 11. Temps, mémoire et décisions irréversibles (8–10) peuvent être évalués séparément sur les sources. Approfondissement et abstraction (12–13) ont leurs propres témoins non spatiaux. Mesurer le transfert sélectif (14) à chaque lot disposant de deux niveaux comparables.
3. **Preuve proposée** — Exiger une prédiction écrite avant l’action, l’effet constaté, un usage autonome sur une situation tenue à l’écart et un témoin qui fait disparaître l’avantage annoncé. Pour qualifier une capacité de générale, viser deux familles indépendantes. Pour annoncer un progrès décisif sur Custom 4, demander une victoire officielle supplémentaire d’un candidat figé face au témoin dans la même condition, puis mesurer ce qu’apporte le module par retrait. Rapporter séparément un progrès intermédiaire comme une première sous-tâche tenue ou un nouvel accès effectivement utilisé.
4. **Préservation et gel** — Témoin v31, mêmes moteurs, commandes et temps autorisés, même mode de départ et comparaison au même nombre de coups lorsqu’un temps limite intervient. Vérifier les 100 L1 au plafond de 60, dont SKBN 22, SWCH 25, KEYD 35 et GABA 49. Conserver SS01 L2 en 32 après le L1 et 44 à froid, ainsi que SS04 L2 en 60 à froid. Geler révision, configuration, critères et exclusions avant les parties Custom 4. Séparer à chaque étape résultat en banc contrôlé, décision de SIC en partie et score officiel. [Témoins sources](README.md) · [Scores de référence](autres-l2.md)

## Priorités révisées par les expériences sur les jeux sources

1. **Combiner les états de plusieurs commandes et préserver un premier acquis** (7 et 11). C’est la première piste de cette série qui convertit un échec de v34 en victoire autonome sur un niveau source supérieur. Sur LOGI L5, v34 échoue à 90 et v36 gagne en 84 depuis le premier coup. Les deux scores et les transitions ont été rejoués dans le moteur. Sur VOIS L1, v36 perd aussi une victoire de v34. Son premier écart survient au coup 12, lorsqu’un mouvement jusque-là observé à un seul endroit est traité comme une commande liée à cet endroit. La priorité est de distinguer ces deux cas avant la qualification Custom 4. [Comparaison et commandes de rejeu](qualification-configurations-v36.json)
2. **Déduire quelle disposition spatiale ouvrirait une action** (4 à 7). Dans 87 parties sources, une pièce identifiable se déplace en même temps que le sujet contrôlé à 29 reprises. La logique actuelle reconnaît un seul de ces mouvements et ne lui associe aucune disposition cible. La prochaine expérience doit établir si le sujet pousse, tire, entraîne ou accompagne seulement la pièce. Changer la direction d’approche depuis le même préfixe permet de départager ces hypothèses. Relier ensuite une disposition atteignable à une nouvelle réponse de B. [Mesures de mouvement conjoint](qualification-configurations-v36.json)
3. **Retrouver une continuation, vérifier ce qu’elle apporte et la corriger localement** (1 à 3 et 5). Sur 103 comparaisons sources où A provoque un changement local, retirer A modifie la réponse mesurée après B dans 80 cas. Dans 49 cas, retirer A fait perdre une suite gagnante dont la fin est conservée. Cette manipulation indique où une préparation importe. La difficulté restante est que SIC la choisisse, l’exploite et reprenne le plan dans une nouvelle partie. [Interventions sur A puis B](qualification-configurations-v36.json)

Ces trois lots ont chacun un échec observable, une façon de le reproduire et une décision précise à améliorer. Les chantiers sur le temps, l’information manquante et l’irréversibilité gardent leurs propres épreuves sources. Les neuf L2 connus restent des mesures de transfert après gel.

Le couplage des chantiers 5 et 11 a apporté un résultat supplémentaire. Attendre une commande sans effet visible avant de lancer une expérience de configuration a réduit la victoire autonome sur LOGI L5 de 84 à 39 coups, tout en récupérant les victoires sources de CRAF et de VOIS. Le moteur a rejoué chaque action. Le nombre de nouveaux jeux gagnés sur Custom 4 est publié séparément pour chaque version figée. [Candidat et expérience sur LOGI, CRAF et VOIS](gel-configurations-v38.md)

Le premier test du chantier spatial a départagé deux mécanismes dont le mouvement en ligne droite se ressemble. Depuis exactement le même préfixe, le banc a remplacé la commande par un mouvement perpendiculaire. Sur GABA L1 et L5, le deuxième objet a pris le même déplacement latéral que le premier dans 22 essais sur 22. Sur ESCT L1, il est entré dans l’ancienne position du premier dans 5 essais sur 5. Pour prédire une disposition après un virage, ces deux lois donnent des réponses différentes. Le banc a choisi ces expériences. Leur sélection et leur exploitation par SIC en partie autonome restent à mesurer. [Commandes alternatives et résultats par préfixe](score-configurations-v38.json)

## Diversifier les capacités après les 98 démarches

> **Mon premier essai après les 98** serait de réserver à un opérateur indépendant des situations combinant *commande inconnue, effet retardé et cible cachée*. Le SRA recevrait observations, actions disponibles et objectif. On comparerait, à budget identique, le répertoire figé et le moteur capable de composer à la volée. On regarderait les réussites, les gestes dépensés, la première décision qui diverge et la réutilisation de ce qui a été appris dans une autre mécanique. Chaque échec reproductible fournirait le prochain chantier. Et deux mondes indiscernables qui exigent des gestes incompatibles donneraient aussi un résultat instructif : reconnaître l’incertitude et identifier l’observation manquante. C’est ainsi qu’on peut mesurer une adaptation de plus en plus générale, même si aucun banc fini ne peut couvrir toutes les situations imaginables.

Le pilote de transfert fournit la méthode de réduction. Regrouper les échecs par premier besoin observable, conserver le plus petit contraste qui départage les explications, puis figer la règle avant une épreuve sur des mécanismes distincts. Une rotation ou une palette nouvelle vérifie la reconnaissance. Pour éprouver le raisonnement, modifier aussi l’ordre ou la dépendance des effets, la durée d’une condition ou la ressource que deux actions partagent. [Pilote de transfert](https://github.com/yannick-fontan-1981/sra-playground/blob/145b8c764477fe913709e999747a0f8db125d060/docs/architecture/sic-strategy-transfer-pilot.md)

1. Le moteur forme deux hypothèses compatibles avec le même retour. Il choisit une expérience en fonction de ce qu’elle départage et de ce qu’elle peut faire perdre. Il relève le résultat dans le jeu et conserve la référence du retour. Une hypothèse réfutée reste liée à ses conditions d’échec.
2. Il assemble une capacité acquise avec une autre. La première peut fournir, prolonger ou faire disparaître une condition de la seconde. Une fois vérifiée, la composition expose ses conditions d’emploi, les effets à préserver, le résultat vérifiable et la preuve, comme une capacité élémentaire. L’agenda peut alors la demander comme sous-but d’un autre plan. Au prochain tour de cette boucle, une troisième capacité est combinée avec le résultat de la seconde étape. Un retour contraire invalide les dépendances qu’il touche et permet de reprendre avec les acquis encore valides.
3. L’opérateur fige une réserve par structure de dépendance. À départ et plafonds identiques, il compare le répertoire figé et le composeur, puis retire la seule acquisition qui explique le premier écart. Il consigne séparément les ouvertures utilisées, les économies de gestes et les gains de niveaux. L’accès à SS08–SS25 reste réservé à un candidat qui gagne des niveaux supplémentaires sur plusieurs familles tenues à l’écart. [Protocole et résultats du banc](../../../experiments/sic-blind-composition/BILAN.md)

Le contraste source de SS01 montre que l’ordre compte. Le contact ouvre trois cases que l’actif utilise. Depuis le même préfixe, tester une autre commande avant l’approche modifie le retour de mouvement et fait perdre cette preuve d’ouverture. Le moteur qui déclenche cet essai après le vrai contact gagne dans les deux présentations redessinées, et la campagne passe de 11 à 13 niveaux sur 21. Les deux gains proviennent de la même mécanique. [Contact et retours source](../../../experiments/sic-blind-composition/UNFRAMED-CONTACT.md)

### Suite sur le moteur actif après SS08

SS08 a été ouvert pour le cycle de développement. Le moteur actif a gagné les niveaux 1 à 5 dans une même partie SIC. Les niveaux 2 à 5 apportent les quatre réussites attendues depuis le jalon L1. SS09–SS25 restent sous scellés. Les trajets déjà acquis servent de contrôles de continuité et les retraits ciblés vérifient les dépendances qui rendent une nouvelle action possible. [Rejeu, effets observés et plafonds](../sic-ss08-l1-companion-on-control.md#chantiers-récursifs-pour-custom-4)

1. **P05 et identité réutilisable.** Présenter la même commande avec plusieurs receveurs possibles, varier marques, positions et alphabets. La première expérience doit départager rôles, effets de contact et déplacements indirects.
2. **P14 et phases différées.** Enchaîner attente, ouverture, maintien et relâchement avec plusieurs contrôleurs. Faire constater la durée réelle, l’effet persistant après relâchement et les retours intermédiaires qui départagent les hypothèses.
3. **P07 et P09 sous conditions concurrentes.** Remonter de la cible à un trajet utile et au rôle qui peut le préparer. Composer le franchissement avec la conservation d’une autre condition, comme une charge disponible ou une commande occupée. Introduire une contradiction locale, puis vérifier la reprise avec les autres acquis.
4. **Transfert et suite récursive.** Confier les mécanismes combinés à un opérateur indépendant. Compter les niveaux gagnés, le premier choix qui change et la preuve réutilisée. Chaque échec reproductible devient le prochain chantier. Les premières familles réservées peuvent combiner un receveur à identifier, un appui qui dépend d’une phase et une cible encore cachée.

### P14 avec deux contrôleurs

Le banc mesure une ouverture retardée pendant que le second contrôleur reste maintenu. Deux activations à des instants différents et leurs contre-épreuves sans activation établissent le délai. Les deux variantes donnent un délai de deux ou trois ticks et une ouverture de trois ticks. Les commandes et les noms des contrôleurs changent entre variantes. Un retour manquant, une contradiction ou le relâchement du second contrôleur suspendent l’usage de la preuve.

P07 attend un retour qui montre l’ouverture et cherche un trajet dans la fenêtre mesurée. P09 vérifie que chaque commande du trajet préserve les deux contrôleurs. Les traversées de deux ticks sont exécutées par des tickets V6 et la position d’arrivée est confirmée par le terrain. [Contrat et rejeux](../../../tests/sic-observed-timed-access.test.ts)

Sur SS08, le moteur conserve une preuve distincte issue des vrais changements de pression. Au L6, deux plateformes inactives permettent de proposer un essai sur un contrôleur couvert par une projection. Le moteur attend un retour physique pour attribuer le changement de phase. Les marches sur un appui temporaire utilisent la preuve du contrôle et vérifient sa disponibilité avant et après chaque geste. [Acquisition et garde natifs](../../../src/sic/observed-actor-composition.ts) · [Contrat de franchissement](../../../src/sic/observed-hydraulic-relay.ts)

Le rejeu chronologique gagne les niveaux 1 à 5 aux mêmes comptes de 32, 66, 59, 66 et 33 commandes. Un relevé au moment de l’exécution retrouve 12 commandes au L4 et 9 au L5 dans des préfixes qui citent la preuve de phase. Au L6, le plafond de 90 secondes arrête le moteur initial après 6 commandes et le moteur modifié après 61. Le gain officiel reste nul. Les entrées directes aux L7 et L8 s’arrêtent à 80 commandes SIC chacune sans victoire. Le L7 a déclenché un reset, le L8 aucun. SS09–SS25 sont restés sous scellés. [Campagne de continuité du moteur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46186818722)

### Corpus de 10 000 situations résolubles par primitive

La cible est de 10 000 situations résolubles pour chacune des quinze primitives. Chaque situation compte pour la primitive dont elle exige une décision observable. Un oracle indépendant du composeur établit l’existence d’une solution sous le plafond. Dans un second contrôle, on retire la preuve ou l’opération de la primitive testée. Les cas où l’inférence n’est plus possible, ainsi que les cas où l’abstention est correcte, restent dans des séries de contraste et ont leurs propres compteurs. Pour le moteur, la preuve de réussite vient du résultat rejoué, de la décision attendue et du coût sous le même plafond.

| Primitive | Variations mécaniques à couvrir |
| --- | --- |
| P01 | Cible unique, rivale, cachée, déplacée ou perceptible depuis une autre vue. |
| P02 | Réemploi exact, changement de rôle, portée réduite et preuve devenue périmée. |
| P03 | Hypothèses de déplacement, de cause, d’identité ou de règle avec retours discriminants différents. |
| P04 | Expériences à coûts variés, retour différé, effets irréversibles et choix dont le résultat départage plusieurs hypothèses. |
| P05 | Effets de commande qui changent avec le sujet, la phase, le terrain ou la ressource. |
| P06 | Prérequis concurrents, emboîtés ou à revalider avant la reprise du parent. |
| P07 | Accès direct, contournement, changement de vue, franchissement conditionnel et appui maintenu. |
| P08 | Objectifs de géométrie, de ressources ou d’ordre avec contraintes qui se combinent. |
| P09 | Relais, persistance, échéance, ressource, preuve, conjonction et interactions entre eux. |
| P10 | Conservation d’un acquis, voie de retour, réserve consommable et perte latérale. |
| P11 | Garde admissible, ticket périmé, retour partiel et incompatibilité qui interrompt le plan. |
| P12 | Retour compatible, réfutation locale, évolution non attribuable et mise à jour à portée bornée. |
| P13 | Écart local, objectif déplacé, perte d’un prérequis et reprise par un autre ordre. |
| P14 | Phase observable ou cachée, délais, file, fenêtre qui expire et retours intermédiaires décisifs. |
| P15 | Offres équivalentes, dominance, coût d’information, repli et concurrence sous quota. |

Les quotas se répartissent entre familles de dépendances et entre difficultés. Un changement de palette, de nom ou d’ordre d’énumération sert de test d’invariance. Il ne crée pas de situation structurelle supplémentaire. La réserve garde des structures et des graines hors développement. Des lots distincts testent ensuite les compositions de deux à plusieurs capacités et le réemploi d’une composition comme sous-but. Chaque lot publie séparément le nombre de cas qualifiés par l’oracle, les passages autonomes, le premier écart et la régression éventuelle. Une victoire sur un simulateur de composition et une victoire native ont chacune leur mesure.

## Banc commun des 113 entrées

Le [lanceur commun](../../../scripts/sic-recursive-bench.mjs) associe les quinze primitives et les 98 démarches à la [matrice canonique](../../architecture/sic-v8-composition-des-98-strategies.md). Chaque démarche garde ses propres références et sa suite de primitives. Le moteur actif des deux cycles est `b36c687c`. Chaque reçu lie résultats, graine, commit et arbre des sources. Le lanceur refuse une modification du moteur ou du banc pendant le rejeu. SS09 à SS25 sont exclus de la sélection et du rejeu.

| Cycle | Preuve vérifiée | Développement avant → après | Qualification avant → après |
| --- | --- | ---: | ---: |
| 1. P05 → P14 | Deux répétitions indépendantes peuvent partager leur retour témoin sans action. Retirer ce retour fait perdre la preuve temporelle. | 0 → 1 024 / 1 024 | 0 → 1 024 / 1 024 |
| 2. P14 → P07 avec P09 | Le reçu du cycle 1 est consommé dans un autre monde. Le détour aboutit et le raccourci est refusé quand l'ouverture commence après le départ. Changer le contrôleur coupe le réemploi. | 0 → 1 024 / 1 024 | 0 → 1 024 / 1 024 |

Le cycle 2 contrôle l'ouverture dès le départ, sur la durée du passage et à l'arrivée. Les deux cycles utilisent des environnements construits et deux graines distinctes. Les résultats ci-dessous proviennent de bancs plus larges, avec des familles retirées du lot de développement.

| Primitive | Développement | Qualification |
| --- | ---: | ---: |
| P05 | 1 024 / 1 024 | 1 024 / 1 024 |
| P07 | 1 024 / 1 024 | 1 024 / 1 024 |
| P14 | 1 020 / 1 024 | 1 006 / 1 024 |
| P09 | 1 024 / 1 024 | 1 024 / 1 024 |

P14 laisse quatre échecs de développement répartis entre périodes ambiguës, intervention de cycle et horloges indépendantes. Les dix-huit échecs de qualification relèvent de l'observation partielle. Ces dix-huit situations contiennent 23 épisodes en échec. Quatorze finissent sans décision, huit s'arrêtent sur un échec terminal et un présente d'abord une prédiction contredite. Ils fournissent le prochain lot de contre-exemples.

Les onze autres primitives passent 75 tests de contrats existants. Pour les 98 démarches, le banc rejoue le témoin de l'inventaire et cherche sa famille, ses identifiants, sa commande et son retour enregistré. Les 95 témoins du catalogue courant sont retrouvés avec son plafond de 16 gestes par partie. Les trois sessions ciblées retrouvent aussi leur témoin. D96 utilise le plafond historique de 24 gestes pour la reprise de contact, D97 le parcours de couverture jusqu'au N3 et D98 la curiosité d'ouverture active. Le premier relevé avec SIC Fallback a servi à isoler l'écart de réglage. Le reçu agrégé de `cd734bcf` confirme les 98 témoins, et les 28 tâches de continuité ont réussi sur le même arbre moteur. La prochaine extension ajoutera les variantes et les oracles propres aux démarches. [Rejeu des 98 témoins](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46194889769) · [Continuité du moteur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46193373298)

Les commandes suivantes produisent des reçus locaux. Le second cycle prend le premier reçu en entrée avec la même graine et la même série.

```sh
node scripts/sic-recursive-bench.mjs catalog --out catalog.json
node scripts/sic-recursive-bench.mjs pilot --primitive P14 --split qualification --count 1024 --seed 2769841 --out p14.json
node scripts/sic-recursive-bench.mjs acquire --split qualification --count 1024 --seed 2769841 --out acquisition.json
node scripts/sic-recursive-bench.mjs compose --split qualification --count 1024 --seed 2769841 --from acquisition.json --out composition.json
node scripts/sic-recursive-bench.mjs extend --out contracts.json
node scripts/sic-recursive-bench.mjs witness --ids D01,D02 --out witnesses.json
```

### Composer à partir des besoins et des preuves

Les 98 démarches restent le répertoire des témoins et des régressions. L'exécution visée part d'un besoin, récolte les offres des primitives, compose un préfixe admissible sous budget, le rejoue et réévalue ses obligations sur le vrai retour. Une chaîne observée peut devenir un sous-but réutilisable quand son entrée, sa sortie et la portée de sa preuve sont vérifiables. Les noms de démarches servent à retrouver les preuves et les contrats. Les fournisseurs V6 spécialisés produisent encore une partie des offres et des préfixes. Le prochain raccord natif consiste à faire émettre des effets courts à deux fournisseurs distincts sur une même situation, puis à faire assembler et revalider leur chaîne par le composeur commun.

Le corpus d'articulation ajoute **57 856 situations abstraites** sur les 113 entrées, à raison de 256 cas par entrée et par lot. Le moteur reçoit des offres unitaires mélangées, des conditions et un objectif, puis cherche un préfixe. Le vérificateur redécompte indépendamment la longueur minimale, rejoue les choix et vérifie qu'un geste de moins ne suffit pas. Les situations font varier la durée de validité, le coût de réacquisition, l'ordre des dépendances, la portée et la persistance. Le lot de qualification combine deux fautes de preuve. Le lot `mix` ajoute **1 024 suites absentes des 98**, réparties en ensembles disjoints. Ce résultat couvre le contrat abstrait de composition. Le test d'une primitive sur ses entrées natives garde son propre oracle et son propre compteur.

Cinq sous-contrats réels ont aussi été ajoutés aux corpus générés. P01 conserve les ancres observables et leur ambiguïté. P03 mesure des groupes d'hypothèses selon leur retour observable. P04 compare exactement le pire résidu de plusieurs expériences. P12 distingue mouvement, immobilité locale, contre-retour et passage de niveau. P15 choisit parmi les offres dont la preuve est disponible et rejoue après retrait de la preuve gagnante. Les cinq passent chacun **2 048 cas**, dont 1 024 en qualification. Neuf primitives disposent ainsi d'un corpus généré sur un comportement propre. Pour les six autres, le premier raccord généré couvre leur articulation avec le composeur commun, en plus de leurs tests de contrat existants.

### P14 en observation partielle et transfert natif

P14 privilégie une inspection lorsqu'aucune route n'est prouvée, conserve les durées d'attente distinctes et exige un horizon d'observation suffisant avant de réutiliser une période. Si toutes les phases accessibles par les actions passives gardent au moins un passage fermé, il produit une preuve bornée au régime périodique observé. Une phase inconnue ne suffit pas à ce refus.

| Lot P14 | Avant | Après | Échecs convertis en victoires |
| --- | ---: | ---: | ---: |
| Développement | 1 020 / 1 024 | 1 023 / 1 024 | 3 |
| Qualification | 1 006 / 1 024 | 1 014 / 1 024 | 8 |

Les 11 situations restantes donnent un arrêt motivé dans les 14 épisodes échoués. Dix de ces situations relèvent de l'observation partielle. Le moteur s'arrête entre les ticks 40 et 69. Le rejeu des politiques certifiées par les mondes du simulateur engage leur premier passage entre les ticks 3 et 10. La recherche de preuves plus tôt reste donc le sujet des cas résiduels. Aucun cas auparavant gagné n'a été perdu sur les deux lots. Une nouvelle graine de qualification donne 1 023 / 1 024.

Le moteur natif `c2a45d2a` a été rejoué depuis le niveau 1 sur SS09 à SS25, en SIC strict et avec un plafond de 160 commandes et 180 secondes actives par niveau. **Les 17 jeux font 0/8, soit 0/136.** Chaque partie consomme ses 160 commandes au premier niveau. Le nouveau choix entre inspection, attente et arrêt motivé est validé dans le pilote P14. Il attend son raccord à une offre native compatible. Les parties SS09 à SS25 n'alimentent pas le générateur ni les correctifs. [Rejeu natif et reçu agrégé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46196208776)

Les 28 tâches de continuité passent sur le même moteur. Le document et les corpus supplémentaires restent sur la branche de travail. [Continuité du lot P14](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46196209883)

```sh
node scripts/sic-recursive-bench.mjs articulate --split qualification --seed 2769841 --count 256 --out articulation.json
node scripts/sic-recursive-bench.mjs mix --split qualification --seed 2769841 --count 512 --out recombinaisons.json
node scripts/sic-recursive-bench.mjs pilot --primitive P15 --split qualification --seed 2769841 --count 1024 --out p15.json
```

### Premier raccord natif des offres temporelles

Le fournisseur des trajets sous éclairage publie le pas d'attente mesuré par P05, la phase et ses retours de P14, et les trajets accessibles de P07. P09 compose des effets d'attente ou de déplacement sur les couples position–phase. La condition de chaque trajet vérifie l'empreinte de l'acteur à chaque phase intermédiaire. Le service lie le premier pas à la vue courante, à la preuve d'attente et à la preuve de phase. Il consomme le vrai retour avant toute reprise.

Sur EVAS, le trajet nominal termine six niveaux en 86 commandes. En N3, les 17 premières commandes globales concordent entre les deux rejeux. Au geste 18, le nominal propose un parcours en trois commandes et exécute ACTION6 en (27,47) via P07. À la même observation, retirer uniquement la preuve temporelle de cette offre fait exécuter ACTION5 via P05 d'un autre fournisseur. Cette intervention sort du trajet prévu, puis le service regagne N3.

Le sondage de SS16 a trouvé une rupture distincte à l'initialisation du groupe d'acteurs. Le moteur reconnaît désormais plusieurs corps distincts sur la même maille et conserve un corps couvert quand sa géométrie et son repère de sélection concordent avec le groupe visible. La sélection et les mouvements restent à confirmer par leurs retours. Les premiers sondages ont redonné les décisions au fournisseur d'acteurs sur SS09 et SS16. Les deux restent au niveau 1 dans les essais courts, qui pointent vers la répétition des expériences d'objet après acquisition.

Sur les 17 vues d'ouverture, le nouveau repérage retrouve six groupes de deux corps, huit de trois et trois de quatre. Douze vues ont autant de destinations candidates que de corps. Le rejeu strict de `20c31313` reste à **0/136** avec les budgets précédents. Le résultat des essais de repérage porte sur les correspondances visuelles. La réussite officielle demande encore une suite d'interactions qui maintienne les accès jusqu'à la destination commune. [Cohorte rejouée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46200289653)

Le contrôle de continuité de ce premier raccord a repéré une régression au premier geste de SS08 N4. Le groupe appris reprend la priorité lors d'un changement de niveau, avec élargissement si les méthodes déjà éprouvées ne reconnaissent pas la scène. Le rejeu ciblé retrouve les 256 commandes et les cinq gains.

Sur SS23, la répétition physique des 19 gestes identifie un `GAME_OVER` au dernier déplacement. Une réfutation de la transition est désormais conservée lors du reset avec le retour officiel, la géométrie locale et l'état mesuré des contrôles. Le plan écarte la branche avant de recommencer son approche, et le service vérifie le contexte réel si le pas est de nouveau candidat. Deux cas de test couvrent la perte de matériau et le retour terminal. Sur `4737bb6a`, le rejeu ciblé sort de l'arrêt à 37 gestes et atteint le plafond de 160. Il gagne toujours zéro niveau et dépense 141 gestes en expériences d'objet. Ce résultat situe la prochaine révision dans le choix des expériences selon l'accès à ouvrir et la capacité à privilégier une composition de groupe. [Rejeu de la révision](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46201444116)

Les 17 reçus agrégés de `4737bb6a` donnent **0/136**. Toutes les parties épuisent les 160 commandes du niveau 1. Les deux rejeux ciblés EVAS N1–N3 sur cette révision terminent en 20 commandes nominales et 30 après retrait de la preuve P14. Le contrôle de continuité de cette révision est suivi séparément. [Continuité de la révision](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46201445207)

### Réutiliser une composition hors de son témoin

Les 98 démarches documentent les comportements de référence. Leur découpage donne les interfaces à préserver quand on remplace un préfixe spécialisé par des offres que P09 peut associer à la volée. La démarche ainsi produite peut suivre un ordre inédit. Elle part du besoin courant, choisit un sous-but dont l'effet manque, attache la preuve au vrai retour, puis rouvre le besoin parent. Le banc doit vérifier cet usage dans une mécanique distincte et montrer quelle décision change lorsqu'on retire la preuve. Une réussite du test de composition et un niveau gagné restent deux mesures distinctes.

Le placement collectif affecte maintenant une destination distincte à chaque acteur connu. Pour trois acteurs ou plus, la somme des distances minimales guide la recherche jointe, qui tient aussi compte du coût de sélection, des collisions et des retours vérifiés. La même affectation est utilisable dans les estimations des plans de relais et d'accès hydraulique. Une sonde d'objet peut fournir un effet de poussée ou de traction lorsque le retour recale l'acteur et le motif intérieur du matériau. Le banc P13 varie le nombre d'acteurs et de destinations, l'ordre de présentation et les relations candidates manquantes. Un cas à quatre acteurs vérifie le préfixe exécuté dans le service de composition. Cette étape reste un test d'un contrat de placement et de son appelant.

Pour P14, le réaudit des 14 épisodes encore échoués sur les deux lots historiques repère, dans chaque épisode, une fenêtre physique utilisable avant l'arrêt et aucune fenêtre ultérieure accessible avec les durées passives alors disponibles. La première action corrective est de chercher une preuve plus tôt ou de garder un embranchement qui permet de récupérer une fenêtre. Le banc devra également distinguer les fenêtres qu'une preuve publique pouvait faire prévoir de celles qui nécessitaient une expérience discriminante ou une hypothèse encore incertaine. Les 11 situations résiduelles gardent leur statut d'échec.

Trois essais sur la même boucle temporelle font varier le nombre de répétitions par phase et l'étendue minimale des mesures. Trois répétitions sur 18 ticks et quatre sur 18 ne convertissent aucun échec sur les deux lots historiques et le lot de qualification neuf. Trois sur 12 ne convertit aucun échec et perd respectivement 1, 5 et 4 réussites. Les seuils du moteur ont été conservés.

Sur le moteur `ec616f1e`, les deux lots P13 passent chacun 1 024 cas. Ils réfutent une relation de placement puis vérifient le nouveau minimum et la restauration. Le lot de qualification contient 335 changements de coût ou de faisabilité. Après retrait, 119 cas ont des relations insuffisantes pour attester une affectation complète. Les 35 tests ciblés passent. Le nouveau rejeu autonome SS09 à SS25 reste à **0/136**, avec 160 gestes au niveau 1 pour chacun des 17 jeux. [Rejeu sur le moteur actif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46202554696)

Sur SS08, le rejeu de continuité à budget identique de 80 gestes par niveau préserve N1–N5. Il passe de 256 à 241 gestes. Les 15 gestes sont économisés au N2, qui passe de 66 à 51. Le premier écart est le septième geste de N2, où `ACTION4` précède le test `ACTION5` de la référence. Les quatre autres niveaux conservent leur décompte. À budget égal, désactiver seulement la priorité donnée aux interactions encore non testées ramène N2 à 66 gestes. Désactiver seulement l'acquisition de poussée ou de traction laisse N2 à 51. Le gain est donc attribué au classement des sondes dans ce rejeu. [Contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46202591574)

### Choisir une expérience qui débloque un trajet

Le fournisseur natif des acteurs peut proposer une expérience quand un but reconnu demeure inaccessible. Il calcule le trajet dont il disposerait après un déplacement de charge ou l'ouverture d'un passage relié à une marque de pression. Il favorise l'expérience dont l'approche, le contact et la reprise projetée tiennent dans le budget propre à la question. Le ticket exécute l'expérience. Il reprend ensuite depuis la nouvelle observation.

Pour une charge, le retour doit confirmer la translation et rendre le but accessible par la case libérée. Les tests varient l'échelle, les couleurs des acteurs et l'ordre des commandes. Une charge stationnaire n'établit aucune ouverture. Pour la pression, le retour doit montrer le passage ouvert après l'arrivée du premier acteur sur la marque. Le trajet suivant cite cette observation, fixe la position du porteur de la pression et vérifie que le passage reste ouvert avant de le franchir. Un passage fermé ou insensible à la marque suspend cette reprise. Les deux expériences sont rejouées sur des terrains construits par le service de composition natif.

Le moteur `b33207f0` conserve le témoin EVAS à 20 gestes, contre 30 après retrait de la preuve temporelle, et les cinq premiers gains de SS08 en 241 gestes. Le rejeu complet de SS09 à SS25 sur ce moteur donne **0/136**, au plafond de 160 gestes par jeu. [Campagne complète](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46203628766)

Sur un second terrain de test, deux charges bloquent successivement le trajet. Écarter l'une seule ne donne accès à aucune destination. Le moteur compose alors les deux déplacements à partir de la poussée mesurée au niveau précédent, et revalide le terrain, les poses et les charges à chaque commande. Le coût inclut les sélections d'acteurs. Retirer le reçu de poussée écarte ce plan. Remplacer une dalle libre par un obstacle le fait refuser au garde. Dans le témoin nominal, les deux charges sont déplacées et les deux acteurs occupent les destinations demandées.

Le moteur `0db3c6fe` passe les 47 tests ciblés, le témoin EVAS et les cinq premiers niveaux de SS08 avec les mêmes résultats. La campagne autonome donne encore **0/136**. Dans un sondage de cinq parties arrêté à 32 commandes, 66 des 112 appels au fournisseur d'acteurs ont un but reconnu, 15 ont un effet de charge mesuré et un seul satisfait l'ancien critère de terrain fixe. Le nouveau calcul borne la composition à la partie ordinaire d'une scène. Il exclut les marques de pression, passages contrôlés et réflecteurs des déplacements qu'il projette. Le témoin aux deux charges est également rejoué avec un passage fermé et une marque sans rapport avec le trajet. [Campagne complète](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46204084832)

Sur `2ae112d5`, le même sondage donne 82 appels admissibles au calcul du terrain fixe et 27 avec un effet de charge mesuré. Le nombre d'appels avec un but reconnu reste à 66 sur 112. Aucune des cinq parties ne propose encore un trajet complet au moyen de cette composition dans les 32 premiers gestes. Le travail suivant est de relier une expérience à l'effet qui manque encore à une composition, y compris quand une marque doit être tenue ou que sa réponse demande plusieurs observations. [Rejeu de la cohorte](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46204384968)

Sur cette révision, TypeScript et les 48 tests ciblés passent. Le témoin EVAS reproduit la divergence à la dix-huitième commande et les 20 contre 30 gestes. Le rejeu SS08 depuis N1 reproduit les cinq gains en 241 gestes, avec un plafond égal de 80 gestes par niveau. Le reçu de la campagne SS09–SS25 confirme **0/136**. Les 17 jeux épuisent chacun 160 commandes au premier niveau.

### Mesurer la réponse sous pression avant de franchir

Quand la marque a été atteinte et que le passage reste fermé, le fournisseur conserve la référence de cette observation. Il peut sélectionner l'autre acteur puis préparer l'approche sur les dalles déjà accessibles, en vérifiant que le porteur reste sur sa marque. L'approche s'arrête devant le passage si aucune ouverture n'a été observée. Chaque déplacement préparatoire économise un geste qui serait de toute façon nécessaire pour atteindre la destination.

Après une ouverture réellement observée, P09 choisit sous budget entre les préfixes d'accès fournis par P07. Le premier pas réutilise l'action de sélection ou de déplacement disponible et les références fermée et ouverte. Le garde contrôle encore la position du porteur et l'ouverture avant de franchir. Cette preuve décrit la séquence observée sous pression maintenue. Le délai ne devient pas une propriété générale du passage.

Les terrains construits testent l'ouverture immédiate, l'ouverture après la sélection, l'ouverture après un déplacement préparatoire supplémentaire et l'absence d'ouverture. Retirer l'observation fermée sous pression écarte la demande de mesure dans les bras différés. Présenter un passage refermé fait aussi refuser le début du trajet pourtant choisi sur l'observation ouverte.

Le moteur `22610acb`, qui porte cette composition sous pression, reste à **0/136** sur SS09–SS25. Les 17 parties atteignent chacune 160 gestes au premier niveau. [Campagne complète](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46205218798)

Quand aucun groupe de destinations de même couleur n'est reconnu, le moteur peut proposer une autre hypothèse. Chaque acteur doit correspondre à un seul contour libre de sa couleur, sur une surface qui n'est ni un passage, ni un réflecteur, ni une marque de pression. Le placement essaie d'abord cette affectation. Si elle est atteinte sans validation officielle, les autres configurations restent accessibles. Le test permute volontairement les deux destinations les plus proches. Ajouter un second contour compatible rend la correspondance ambiguë et empêche l'affectation par acteur.

Une autre hypothèse locale autorise un ensemble de destinations qui couvre seulement une partie des acteurs. Elle exige un unique groupe de contours plausible dans la vue. Le test avec une destination et deux acteurs essaie chacun comme occupant. Déplacer seulement l'acteur qui n'occupe pas la destination ne compte pas comme un nouvel essai de cette hypothèse. Le pigment de cette destination n'est pas acquis comme règle à transférer au niveau suivant.

Sur le même sondage de cinq parties de 32 gestes, `c92703c5` consacre 32 gestes à des placements complets candidats contre 3 sur `2ae112d5`. Les essais de contact avec un objet passent de 44 à 20 gestes. Les cinq parties restent au premier niveau à cette coupure. Le moteur reconnaît une destination lors de ses 77 appels au fournisseur d'acteurs sur ces parties, dont 37 sans destination pour tous les acteurs. Le nombre d'appels varie avec les préfixes proposés.

Le rejeu autonome de `c92703c5` donne **0/136**. Aucun des 17 jeux ne quitte N1 en 160 gestes. Le champ optionnel de correspondance des destinations est absent de l'état sauvegardé quand aucune correspondance n'est établie. Cela corrige l'arrêt de sérialisation de `8440e12c`. [Campagne complète](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46205733337)

Un retour acquis par un autre fournisseur SIC peut aussi établir l'ouverture. Il doit suivre l'observation fermée référencée, montrer la même marque toujours tenue par le même acteur et rendre un trajet réellement accessible. Ce retour a la même portée locale qu'une mesure lancée par le fournisseur d'acteurs. Le test transmet le paquet de sélection à deux instances, l'une par le ticket de mesure et l'autre comme retour public d'un autre fournisseur, et compare les preuves acquises.

Si des acteurs viennent d'occuper toutes les destinations sans valider le niveau, le retour peut ouvrir une autre hypothèse. Le moteur teste le placement de charges quand il observe suffisamment de charges et possède un effet de déplacement attesté. Il conserve la référence du placement d'acteurs déjà essayé, compose le placement des charges et contrôle chaque pose au retour. Si les charges atteignent à leur tour les destinations sans validation officielle, cette affectation est consignée comme essayée. Les autres hypothèses restent disponibles.

```powershell
$env:SIC_STUDY_TEMPORAL_ABLATION = '1'
node scripts/check-sic-chronological.mjs EVAS 3 nominal.jsonl 1 sic
$env:SIC_STUDY_TEMPORAL_ABLATION = 'drop'
node scripts/check-sic-chronological.mjs EVAS 3 sans-phase.jsonl 1 sic
Remove-Item Env:SIC_STUDY_TEMPORAL_ABLATION
```

## Custom 4 · Entraînement du raisonnement en boucle fermée

### Point de départ

Sur `a4c62cc7`, les 17 jeux SS09–SS25 ont chacun dépensé 160 gestes sans quitter N1. Le score est de 0/136 niveaux résolus. La campagne a donc rencontré 17 premiers niveaux et 119 sont restés derrière ces premières transitions. Elle fixe le premier objectif du chantier, faire franchir à SIC une limite officielle à partir d'un départ autonome. Les cinq sondages de 32 gestes de la section précédente montrent que davantage de placements peuvent être essayés sans déclencher ce passage. Ils ne permettent pas d'attribuer le même blocage aux 17 jeux. [Campagne SS09–SS25](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46206184565)

### Boucle de travail

Comme un robot qui apprend à récupérer son appui en variant le terrain et la charge, le service SIC enchaîne une hypothèse, une expérience autorisée, un retour mesuré et une révision. Les essais partent de N1 avec les observations et les commandes publiques. Un échec peut établir un progrès intermédiaire réellement atteint, comme identifier le corps commandé, maintenir un appui pendant qu'un autre corps bouge, ou constater qu'une disposition atteinte reçoit un refus. Le moteur conserve le fait mesuré, la prédiction, le contexte d'application, le coût, les références du ticket et du retour, et les contre-exemples. Le refus d'une disposition élimine l'hypothèse testée dans ce contexte et laisse les autres ouvertes.

1. Partir du premier blocage reproductible d'un parcours natif de développement. Relever la première décision où une autre hypothèse ou un autre essai peut faire une différence. Chercher des besoins communs sur des terrains distincts, à commencer par le sujet réellement commandé, le maintien d'un acquis pendant un déplacement, la lecture d'un effet différé et l'identification d'un but à partir du verdict du jeu.
2. Faire varier le nombre de corps, le rôle des objets, les commandes, la visibilité, l'ordre des événements, les délais et les conditions d'annulation. Exécuter les essais par le même service natif, avec de vrais tickets, gardes et retours. Les générateurs produisent de nombreux cas pour chaque distinction utile, jusqu'aux combinaisons que le moteur ne sait pas encore départager. Les cas réservés se distinguent par leur mécanique ou leur composition autant que par leur apparence.
3. Faire assembler au moteur les effets effectivement acquis pour répondre au besoin courant. Vérifier la première prédiction de la composition sur une situation neuve. Au premier retour contraire, réviser la partie mise en défaut et reprendre avec les acquis encore valides. Les 15 primitives et les 98 démarches servent à retrouver les briques et à vérifier leurs combinaisons. Les parcours appris doivent aussi pouvoir former de nouvelles combinaisons hors des 98.
4. Rejouer à budget égal sur le moteur actif avant et après la modification. Mesurer le premier effet utile, le premier progrès réutilisé, les gestes répétés sans preuve nouvelle, la première décision qui change et les passages de niveau officiels. Un blocage reproductible sur ce rejeu alimente le cycle suivant. Une capacité entre dans le moteur commun si elle apporte un gain natif sur au moins deux familles réservées indépendantes, conserve les gains de référence et n'introduit aucune commande illégale. SS09–SS25 restent réservés à l'évaluation du candidat qualifié.

### Premier cycle · Choisir un nouvel essai après un retour stationnaire

P09 dispose d'un contre-exemple reproductible sur terrain construit. Un diagnostic reçoit une confirmation native et se répète 92 fois sur 96 gestes, alors qu'une politique vérifiée à observations publiques atteint le but en huit gestes. L'expérience compare le classement actuel à un classement qui dépriorise la répétition lorsque les possibilités, les hypothèses et les faits observables utiles sont restés équivalents. Le témoin opposé garde une attente apparemment stationnaire qui change la phase, le nombre de pas sous appui ou l'information disponible. Un changement du sujet, du récepteur, de la phase ou de la visibilité rouvre les essais pertinents. Le premier lot comprend un contrôle natif sur Custom 4 ouvert et un témoin natif de nécessité temporelle sur EVAS. Les gains sur les parcours réservés seront jugés séparément. [Contre-exemple P09](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/next-failure.json)

### Mécanique d'un cycle

| Étape | Entrée | Sortie qui déclenche l'étape suivante |
| --- | --- | --- |
| 1. Rejouer | Moteur actif identifié, jeux de développement ouverts, départ N1 et budgets gelés | Reçus natifs et première transition ratée ou régression. Un coût accru sur une victoire mène aussi à un examen. |
| 2. Isoler | Premier écart dans les commandes ou leur attribution et fenêtre locale des retours | Une question falsifiable, un témoin positif et un témoin qui invalide une règle trop large. Le succès final peut être absent si l'expérience établit exactement ce qui a été appris. |
| 3. Varier et corriger | Question isolée et mesure attendue | Des milliers d'essais par lot une fois la mesure fiable. Faire varier les relations causales, la visibilité, le délai et la composition. Chaque règle modifiée doit agir par le service SIC et conserver un fait que le plan suivant peut consommer. |
| 4. Rejouer et sélectionner | Moteur actif avant et après correction, même suite et même budget, avec les régressions déjà connues | Première divergence, gains et pertes de niveaux, coût aux scores égaux. Une perte revient en tête du cycle. Une correction sans gain de transfert reste candidate et fournit son prochain contre-exemple. |
| 5. Vérifier le transfert | SHA candidat et lot indépendant réservé par familles | Gains natifs, contrôles des acquis et preuve que la composition qui a changé a été exécutée. Le candidat qualifié devient la référence du cycle suivant. L'opérateur renouvelle la réserve. |

Après chaque cycle, le dossier reprend le SHA, les budgets, la première décision divergente, le fait acquis ou réfuté, les témoins nouveaux et la prochaine question à mettre en échec. Garder les anciens échecs comme régressions et renouveler les variantes inédites. Si aucun cas positif ne survit à une variation causale simple, réduire la portée de la règle ou changer la représentation avant d'augmenter le volume. La boucle peut automatiser les rejeux, la génération, la comparaison et la mise en file. La correction d'une capacité et son admission restent des décisions explicites, vérifiées par le banc.

### Ossature et articulations du raisonnement

L'ossature porte le besoin courant et sa relation avec le but, les objets et les preuves encore valides, la provenance des observations, le budget restant et les règles qui autorisent une commande. Elle garde aussi la distinction entre une hypothèse, une prédiction et un effet mesuré. Une articulation est un contrat qui transforme cette situation ou relie deux étapes. Les détecteurs identifient les faits dans les observations. Les opérateurs décrivent les transformations possibles. Les primitives décident de ce qu'il faut observer, essayer, composer ou réviser à partir de ces deux entrées.

Une composition s'organise par dépendances. P01 lie le sujet. P04 choisit une expérience pour P05 si l'effet de la commande manque. P14 peut ajouter une condition de phase lorsque l'effet est retardé. P07 prépare un accès et P10 conserve l'appui, la ressource ou l'autre acteur dont cet accès dépend. P09 ordonne les effets disponibles. P15 choisit parmi les offres admissibles. P11 autorise le prochain geste et P12 compare le retour. Si une prémisse tombe, P13 repart du besoin ouvert avec les faits qui restent vérifiés. La présence de plusieurs dépendances fait naître plusieurs ordres possibles, que les gardes et le budget filtrent à chaque étape. [Contrats des primitives et démarches observées](../../architecture/sic-v8-composition-des-98-strategies.md)

**Ordre initial.** Traiter d'abord le choix d'un essai qui apporte une information et la distinction entre répétition stérile et attente utile. Sur le premier autre blocage natif reproductible, tester ensuite l'identité et le changement de contrôleur, puis le choix et la réfutation d'un but quand l'action produit bien son effet sans gain officiel. Pour les trois chantiers, la démonstration va jusqu'à une continuation jouée qui préserve un acquis et s'adapte à un retour différent. Les cas de surface ou de délai servent à varier ces problèmes, quel que soit le jeu.

### Premier rejeu et commande de comparaison

Le moteur `a4c62cc7` a été rejoué en SIC strict, avec 160 gestes et 180 secondes actives par niveau. EVAS passe 3/3 en 20 gestes avec la preuve temporelle et 3/3 en 30 avec la preuve retirée. La première commande différente est le geste 18, ACTION6 contre ACTION5. C'est un témoin du coût d'une information temporelle utile. Côté Custom 4 ouvert, SS05 passe N1–N2 en 36 + 65, SS06 N1–N2 en 36 + 35 et SS07 N1–N3 en 54 + 59 + 28 gestes. Le L2 de SS05 ne présente aucun retour à image finale inchangée dans cette exécution. Ces trois parcours deviennent des témoins à préserver. Le prochain cycle étend les préfixes ouverts jusqu'au premier arrêt natif reproductible et examine si le contre-exemple P09 a une contrepartie sur ce parcours.

Le [banc existant](../../../scripts/sic-recursive-bench.mjs) accepte désormais deux reçus JSONL de rejeux natifs. Utiliser un fichier de sortie neuf pour chaque commande. Pour un cycle de modification, produire les deux reçus sous les deux SHA consécutifs du moteur actif, en gardant leurs identités dans le dossier du cycle. Pour reproduire le contrôle initial, les deux bras utilisent le même SHA avec et sans la preuve temporelle.

```powershell
$env:SIC_COMPARISON_ACTION_CAP = '160'
$env:SIC_COMPARISON_TIME_CAP_MS = '180000'
$env:SIC_STUDY_TEMPORAL_ABLATION = '1'
node scripts/check-sic-chronological.mjs EVAS 3 evas-avec.jsonl 1 sic
$env:SIC_STUDY_TEMPORAL_ABLATION = 'drop'
node scripts/check-sic-chronological.mjs EVAS 3 evas-sans.jsonl 1 sic
Remove-Item Env:SIC_STUDY_TEMPORAL_ABLATION
node scripts/sic-recursive-bench.mjs native-compare --before evas-sans.jsonl --after evas-avec.jsonl --out cycle-01.json
```

Le comparateur refuse les jeux SS09–SS25, les budgets incompatibles et les reçus incomplets ou hors SIC strict. Il émet la première différence exportée de commande ou d'attribution, les scores, le coût et les empreintes des reçus. Le compteur d'images finales inchangées sert à repérer une fenêtre à examiner. Pour qualifier une répétition comme stérile, il faut aussi contrôler les retours intermédiaires, la phase et les faits appris.

### Cycle 1 sur le moteur actif · SS08/N6

Le témoin `1ad7c671` franchit N1 à N5 en 241 gestes. N6 s'arrête sur le plafond de 180 secondes, après 73 gestes sur les 160 disponibles. Les derniers reçus autorisés alternent la préparation des charges et du maintien de la traversée avec une approche de destination. Près de 19 secondes séparent deux commandes. Les 15 dernières secondes se passent sans nouvelle commande. Le besoin étudié est la préparation d'un passage sous appui avec une charge poussable. Une position accessible au porteur rend une poussée admissible si sa destination est libre et rapproche la charge du support. La même accessibilité peut être réutilisée entre poses reliées de la même rive tant que l'ancre, les obstacles et le terrain de l'objectif restent liés à la même recherche. Fermer une liaison, déplacer un obstacle ou entrer depuis l'extérieur peut changer la réponse. Le premier essai compare cet accès à classement identique, avec le même départ, les mêmes budgets et des géométries de transfert indépendantes.

Le candidat mémorise le classement des charges par région libre pour chaque disposition d'obstacles pendant une recherche. Pour un départ hors de cette région, le cache garde la position exacte. Deux géométries de transfert du calcul ont fourni 8 193 poses comparées à l'ancien classement, sans différence. L'optimisation porte sur le calcul de P07 consommé par P09. Le témoin d'appui de P10 et les contrôles de retour de P11/P12 gardent leur rôle avant et après chaque geste.

| Rejeu strict depuis N1, 160 gestes et 180 s par niveau | Avant | Cache des accès | Cache et clés de refus partagées |
| --- | --- | --- | --- |
| SS08 jusqu'à N6 | 5/6, 73 gestes à N6 | 5/6, 83 gestes à N6 | 5/6, 83 gestes à N6 |
| SS07 jusqu'à N8 | 8/8, 549 gestes | 8/8, 549 gestes | 8/8, 549 gestes |
| SS06 jusqu'à N5 | 5/5, 242 gestes | 5/5, 242 gestes | 5/5, 242 gestes |

Les cinq préfixes de niveau réussis de SS08 et les huit de SS07 ont les mêmes empreintes. SS07/N8 exerce la préparation des charges puis le franchissement sur supports temporaires. Son temps actif varie de 54 à 58 secondes entre les essais, avec la même trajectoire. Deux présentations du jeu, qui changent la géométrie visible, les couleurs et les commandes, passent également le contrôle de transfert des rôles. Les 10 gestes supplémentaires avant l'arrêt de SS08 constituent un progrès de débit sur ce rejeu. N6 reste ouvert, et le critère de gain de niveau sur deux familles réservées reste à satisfaire.

Un rejeu instrumenté localise ensuite une dépense répétée dans la construction des clés de réfutation du relais. Chaque commande d'une même expansion reconstruit la signature de la même pose et du même acteur. Le second candidat partage cette partie de la clé entre les commandes et consulte le refus avant de simuler une réflexion. Les refus restent liés à une pose, un acteur et une seule commande. Le test couvre un refus sur un autre acteur, un reflet refusé qui laisse le détour praticable et deux refus qui ferment les deux options. Le rejeu instrumenté sert au profilage. Ses temps ne participent pas à la comparaison de résolution.

Sur le candidat combiné `db2bed61`, les 13 niveaux de SS06 et SS07 conservent leurs empreintes. Le dernier geste de SS08/N6 intervient à 169 secondes, contre 174 avec le cache seul et 165 pour le témoin qui s'arrête dix gestes plus tôt. Les trois essais atteignent le plafond de temps de N6. Ils partagent les mêmes budgets et utilisent un worker par partie. La charge d'exécution locale varie, ce qui borne l'interprétation des temps. Le cycle établit le réemploi des calculs et la continuité des trajectoires mesurées. Il ne qualifie aucun nouveau passage de niveau. SS09–SS25 restent réservés. La prochaine question porte sur les reprises répétées de la préparation des charges à N6. Il faut comparer les conditions qui imposent ces reprises et celles qui permettraient à un préfixe distinct de conserver l'appui et d'amener une charge jusqu'au franchissement.

Pour reproduire N6 aux mêmes plafonds, fixer les deux variables de budget du rejeu EVAS ci-dessus et lancer `node scripts/check-sic-chronological.mjs SS08 6 chemin-du-recu.jsonl 1 sic` depuis chacun des deux SHA. Le superviseur publie la limite de temps et les dernières commandes autorisées si le processus atteint l'échéance, même si la capture détaillée du moteur ne se ferme pas.

Sur le candidat combiné, TypeScript et les 48 tests ciblés passent. Les rejeux à budget égal conservent l'autorité SIC sur tous les gestes. Le contrôle de continuité complet, lancé au premier candidat, a été arrêté après le changement de sources. Son verdict reste requis si un candidat est retenu pour intégration.

### Cycle 2 sur le moteur actif · Reprise du sous-but

À la première préparation de SS08 N6, le moteur compare le retour de la commande avec les deux apparences acquises lors d’une transition réelle et rattache le geste suivant à la même preuve. Les quatre mouvements sont confirmés. Le score reste à cinq niveaux sur six. Le banc fait varier trois décisions, conserve les victoires antérieures, réintroduit les échecs au cycle suivant et compare le finaliste sur deux familles de transfert. [Résultats, retraits et commandes de reproduction](cycle-02-reprise-des-sous-buts.md)

### Cycle 3 sur le moteur actif · Appui et mouvement du second acteur

Le candidat remporte SS08 N6 en 46 gestes et conserve les 241 commandes des cinq premières victoires. Le mage sort par un échange confirmé et le moteur reconnaît un obstacle commandé grâce à deux retours inverses. Le banc élargit les articulations au plateau, vérifie leur transfert et conserve le regroupement de gestes indépendants pour son économie de sélections. [Rapport des essais, budgets et retraits](cycle-03-appui-et-second-acteur.md)

## À quoi serviront les autres L2 de Custom 4 après le gel ?

| Épreuve déjà observée | Question de transfert après gel |
| --- | --- |
| SS02 et SS03 à froid | Une poussée ou une traction déjà obtenue conduit-elle à une continuation utile ? Sur SS03, l’image au coup 20 à froid égale celle du coup 44 de la partie chaude. Depuis cette position froide, les 29 commandes restantes de la partie chaude gagnent au rejeu. Elles étaient issues de l’exploration. Le test consiste à laisser le candidat retrouver une continuation par ses propres décisions. La suite de 29 coups est exclue de ses données. |
| SS05 | SIC a activé le chant 119 fois pour 11 cases visitées. Distingue-t-il assez tôt les usages qui changent la prochaine possibilité, et choisit-il ensuite d’autres expériences ? Le nombre d’activations à lui seul ne permet pas d’identifier le mécanisme manquant. |
| SS06, SS08 et SS10 | Observe-t-on un contrôle indépendant, la préservation d’un premier acquis puis une progression vers le but ? Sur SS06, v31 couvre 26 cases avec le marchand et une avec le guerrier. Sur SS08 et SS10, un seul personnage est sélectionné dans les parties froides de v31. |
| SS07 | Une conséquence dangereuse peut-elle être anticipée, ou un premier essai plus informatif choisi, avec les seules observations disponibles ? La mort survient au cinquième coup. Survivre à ce coup serait un jalon mesurable. La victoire reste un critère séparé. |
| SS01 et SS04 | Contrôler les victoires acquises et l’effet de l’expérience. SS04 gagne en 60 à froid contre 116 après le L1 avec v31. Ce cas permet de détecter un coût de transfert même si le tableau des victoires reste identique. |
| SS09 | Réserver ce L2 pour la confirmation finale du candidat retenu, avec le témoin et le critère convenus avant ouverture. |

Le bilan v31 est de **deux victoires sur neuf L2 essayés à froid**, SS01 et SS04. SS03 ajoute une victoire après le L1. Les neuf L2 ouverts serviront à mesurer les gains et les régressions sur des cibles connues. SS09 conserve la valeur d’une confirmation indépendante à l’échelle d’un niveau. [Résultats des autres L2](autres-l2.md) · [Résultats de SS06 à SS08](bilan-trois-chantiers.md)
