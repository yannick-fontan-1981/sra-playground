# Cycle 7 · Ce qui se transfère de SS08 à SS14 et SS09

## Attribution native sur SS14

Les trois références rejouent depuis N1 en SIC strict, avec 160 gestes et 180 secondes actives par niveau. La variation retire de l'arbitrage les offres de composition locale d’un objet. Les vrais retours sont toujours produits par le jeu.

| Moteur ou intervention | N1 SS14 | N2 SS14 |
| --- | --- | --- |
| `4c144fc2`, référence de la cohorte | Aucun gain en 160 gestes | Non atteint |
| `80d7c8a2`, moteur qui gagne SS08 N7 | **Gagné en 79** | Aucun gain en 160 gestes |
| `85f51694`, moteur qui termine SS08 | **Gagné en 68** | Aucun gain en 160 gestes |
| Rejeu avec les offres `test_reachable_object_composition` retirées | **Gagné en 103** | Hors mesure |

Le premier écart physique entre `4c144fc2` et `80d7c8a2` survient au geste 24. La référence tente `ACTION1` pour approcher un alignement de transfert. Les deux moteurs gagnants jouent `ACTION4` sous l’offre de composition locale. Le vrai retour modifie 104 pixels. Le SS14 du cycle 6 conserve cette décision et voit sa batterie infléchir les justifications au geste 35. Le premier geste physique différent entre les deux gagnants arrive au geste 39, `ACTION6` de la batterie à la place de `ACTION1` d’approche. Ce clic est stationnaire. La suite recompose un placement qui gagne en 68 gestes. Le cycle 6 économise 11 gestes sur la première victoire déjà obtenue en cycle 5.

L’intervention ciblée diverge aussi au geste 24. Elle joue `ACTION2` pour éprouver la capacité d’un alignement d’objets, puis trouve une autre suite gagnante. L’offre initiale contribue à l’efficience et le moteur garde d’autres compositions utilisables. Les 35 gestes supplémentaires décrivent le coût total de cette intervention. L’étape terminale qui gagne sous contrôle nominal est un test de disposition complète des destinations. [Campagne historique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46222257260) · [Campagne après SS08](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46283929213)

## Limite mesurée du premier banc

Les 1 024 tirages du cycle 6 donnent 279 vecteurs de paramètres distincts. Si on écarte le budget et le nom des commandes, il reste 12 profils résultant de deux conditions modifiées, trois configurations de retour et deux résultats physiques. La topologie de la scène reste unique. Le renommage utilise cinq rotations sur les 120 permutations possibles des cinq commandes. L’expérience atteste la comparaison et la restauration dans cet environnement. L’ordre causal, la cardinalité des dépendances, l’observation partielle et l’effet différé demandent des épreuves différentes.

## Première articulation extraite de SS09

Dans le témoin natif, 121 des 160 gestes de N1 préparent ou vérifient un alignement de transfert. Dans un préfixe contrôlé, 13 confirmations sur 14 atteignent la case prévue avec le même acteur, sans déplacer d’autre acteur ni objet. SIC sait produire un effet mais répète des arrivées auxquelles il n’a pas associé de résultat nouveau pour la résolution.

La correction conserve l’effet physique appris. Deux arrivées confirmées sous la même disposition pertinente donnent une raison de comparer une autre approche ou un essai dont on peut nommer le résultat recherché. Un changement de sujet, d’objectif, d’appui ou de disposition rouvre la décision. Une attente et un essai sans résultat attendu restent disponibles quand ils sont les seules possibilités. Le premier écart physique du candidat arrive au geste 20. N1 est gagné en 130 gestes sur deux rejeux chronologiques. N2 atteint le plafond. Dans le premier de ces rejeux, 149 gestes de N2 sont attribués à des interactions isolées avec des objets.

## Réserve de l’arbitrage

La première règle privilégiait n’importe quelle alternative après deux effets répétés. Sur développement elle perd 210 réussites après un changement de contexte et 551 sur des effets différés. La variante retenue exige une alternative reliée à une obligation ou une observation pertinente. Les 761 pertes disparaissent sur cette série. Le moteur et le simulateur appellent le même classement. La qualification de l’arbitrage évalue ce raccord partiel avec des transitions simulées.

| Famille réservée | Référence | Candidat | Gains | Pertes | Graphes et affectations par rôle |
| --- | ---: | ---: | ---: | ---: | ---: |
| Obligations indépendantes | 78 | 972 | 894 | 0 | 1 116 |
| Dépendances ordonnées | 115 | 1 266 | 1 151 | 0 | 1 515 |
| Relais entre contrôleurs | 108 | 961 | 853 | 0 | 1 653 |
| Modification du contexte matériel | 438 | 2 019 | 1 581 | 0 | 1 462 |
| Observation partielle | 118 | 1 049 | 931 | 0 | 1 501 |
| Effet différé | 2 048 | 2 048 | 0 | 0 | 1 610 |
| **Total sur 12 288** | **2 905** | **8 315** | **5 410** | **0** | **8 857** |

Chaque graphe décrit ici des obligations et leurs dépendances dans un simulateur. Les couleurs, les commandes et les budgets sont comptés séparément dans les reçus. Le banc temporel conserve le geste quand aucune autre offre pertinente n’existe. Un délai invisible avec deux questions également utiles et un délai impératif reste une famille ouverte. [Protocole](cycle-07-protocole.md)

## Deuxième articulation · Apprendre et composer des déplacements conjoints

Le moteur de N1 sélectionnait ou testait un acteur de façon isolée, même quand le geste déplaçait aussi son partenaire. Plus précisément, l’apprentissage de la commande exigeait que le partenaire reste immobile. La correction conserve l’identité du porteur de la commande, le déplacement mesuré et les autres déplacements du même retour. Le planificateur résout ensuite les dépendances entre les corps déplaçables. Un corps qui dégage sa case peut laisser avancer celui qui le suit. Si un occupant demeure immobile, le blocage se propage sur toute la chaîne. Le premier clic de sélection planifié est lié au vrai destinataire avant d’être autorisé.

La version `e470714f` gagne **N1 en 130 gestes et N2 en 35**, depuis N1. Elle dépense ensuite les 160 gestes de N3. Les 325 gestes sont tous autorisés, sans reset ni undo. Le départ diagnostique isolé en N2 gagne en 39 gestes. À N3, les interactions isolées représentent 142 des 160 gestes. La première capacité manquante concerne l’enchaînement de changements commandés qui ouvrent successivement des accès. Le modèle de N2 porte sur deux acteurs. La règle de translation et de blocage est définie pour un ensemble quelconque de corps.

Le banc de géométrie appelle la même reconnaissance visuelle et le même planificateur sur 5 120 cas. Il varie la géométrie des murs, le pas et la phase de la grille, les palettes, les orientations et les commandes. Il retrouve le déplacement par contact, la traction et l’effet à portée sur les 3 072 retours actifs. Dans 20 cas de traction, une étape d’approche permet de calibrer une commande avant le prochain essai. Les 1 024 retours stationnaires ne créent pas d’offre de déplacement. Les 1 024 sélections ambiguës ne sont pas enregistrées comme un contrôle. Une seconde épreuve vérifie à l’aide d’un calcul indépendant 4 096 graphes de translation, dont 3 771 comportent des dépendances et 2 267 comportent une chaîne bloquée.

## Transfert natif et continuité

| Moteur et campagne | SS09, jeu de développement | SS10–SS25, réserve native |
| --- | --- | --- |
| `85f51694` | 0/8 | 1/128, SS14 N1 |
| `70367cca` | 1/8 | 1/128, SS14 N1 |
| `e470714f` | 2/8 | 1/128, SS14 N1 |

La version `e470714f` reproduit également SS08 **8/8 en 393 gestes**, avec la même empreinte cumulée que le cycle 6. Elle est qualifiée séparément sur les deux nouvelles familles simulées. Le gain natif de ce lot porte sur le jeu de développement. Les 16 jeux réservés conservent leurs scores. [Campagne de priorité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46291895226) · [Campagne de coopération](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46292370754) · [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46292684298)

## Troisième articulation · Phases masquées et traversée par réflexion

Dans SS09 N3, une politique de mouvement conjoint permet d’actionner successivement trois commandes. Le premier prototype s’arrête après trois gestes joués. Le contrôle est encore visible et la forme des acteurs concorde, mais une pièce couvre le pictogramme de la porte à mesurer. La reprise conserve ce qui a été effectivement observé. Elle compare toutes les commandes maintenues avant et après et mesure la seule phase de porte alors visible. L’état masqué antérieur reste une hypothèse dans le plan. Un autre essai sépare le matériau que peut traverser un rayon du support dont un corps a besoin pour atterrir.

La révision `2c260612` gagne depuis N1 **130, 35 puis 49 gestes**. N4 atteint son plafond de 160 et le total est **3/8 en 374 gestes autorisés**. La préparation, la réflexion et le franchissement sont choisis par SIC. Un diagnostic hors moteur, exécuté sur la physique du jeu, a servi à isoler les interactions possibles. Il ne fournit aucune commande au moteur autonome.

Le contrôle optique présente 4 096 cas composés, avec des rayons transparents ou obstrués, des arrivées sans support et des portes dans chacun des états. Les orientations, longueurs, positions et la dispersion des cases transparentes varient. Les 4 096 résultats du noyau correspondent au contrat de l’épreuve. Les transitions déjà vérifiées alimentent le prochain plan, dont la projection doit encore être compatible avec la vue courante. [Campagne du moteur à trois niveaux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46293924297)

Le rejeu GitHub du même moteur reproduit les 374 gestes. Il compte 4/136 en incluant SS09 et reste à **1/128 sur SS10–SS25**. Le nouveau contrôle local de SS08 reproduit les 393 gestes et l’empreinte du cycle 6. Le banc de coopération avait déjà obtenu un verdict vert de continuité sur son SHA propre. Les générateurs totalisent 25 600 situations sur les quatre épreuves publiées. Leurs critères couvrent des décisions, des acquisitions, des translations ou des rayons, selon l’épreuve. Les victoires natives conservent leur décompte séparé.

## Reste à résoudre en N4

Le test d’un contrôle situé dans la zone déjà accessible doit être un objectif de recherche avant que sa loi soit connue. Le diagnostic l’a isolé dans l’état de départ. Le générateur de pas unitaires trouvait le déplacement vers le contrôle et le planificateur de préfixes n’émettait pas ce point d’arrivée. Une correction expérimentale ouvre la porte au premier geste de l’essai local et poursuit avec un transfert. Le nouvel appui reste à vérifier. L’essai qui modifie la disponibilité des contrôles doit réserver la suite permettant de tester le support, en évitant de consommer une ressource nécessaire à un autre chemin. Les résultats des variantes N4 sont suivis à part du moteur qualifié sur N1–N3.

### Contre-épreuves du N4

Le témoin isolé de N4 réutilise une mesure authentique de déplacement conjoint issue du N2. Quatre variantes ont atteint le plafond de 160 gestes, dont un accès direct à un contrôle encore inconnu, un essai de création d'appui, la conservation d'un acteur sur un contrôle et une hypothèse de rencontre entre corps mobiles. Dans ce dernier essai, le journal compte une offre de test de contrôle et quatre offres de déplacement vers un appui. Il ne contient aucune offre de test de rencontre. Le moteur n'établit pas l'existence des deux sujets pertinents pour cette interaction. L'hypothèse de rencontre n'a donc pas été expérimentée par le service natif. Les 3/8 validés restent ceux du moteur 2c260612.

Un contrôle hors moteur sur la physique de N4 distingue trois événements. Un mouvement commandé déplace aussi un autre corps. La rencontre de deux corps modifie leur occupation. La modification d'occupation déclenche ensuite un mécanisme qui transforme une charge en appui. Le test de déplacement direct vers l'appui ne couvre que la dernière relation. La lacune porte sur la construction d'un modèle causal avec au moins deux intermédiaires, dont certains peuvent être masqués, et sur la composition de ce modèle avec la traversée.

Pour le prochain banc, le même effet terminal doit pouvoir provenir d'un déplacement direct, d'une occupation transitoire, d'un changement sans appui ou d'une chaîne à plusieurs relais. Varier séparément les corps qui se déplacent ensemble, les conséquences d'une rencontre, la persistance et le délai du mécanisme ainsi que la visibilité de chaque phase. Il faut également réserver des combinaisons inédites de ces facteurs, compter les pertes comme les gains et mesurer combien de gestes servent à distinguer les explications. Une observation intermédiaire ambiguë ne suffit pas à attribuer une cause. Le transfert se mesure sur la première prédiction d'une autre famille et sur les victoires natives à budget constant. SS10–SS25 restent réservés à cette mesure.

### Préserver la préparation acquise

Un témoin existant de transfert conjoint a révélé que la nouvelle recherche de contrôle pouvait passer devant une préparation de transfert déjà disponible. La révision `c43756a9` remet cette préparation en tête dans ce cas. Les deux témoins passent, dont la réflexion horizontale avec permutation des entrées et la réflexion verticale avec motif d'occupant et commande d'interaction modifiés. SS09 rejoue depuis N1 avec les mêmes 130, 35 et 49 gestes. La campagne de 17 jeux retrouve les mêmes scores et empreintes exportées ligne par ligne que `2c260612`, dont 3/8 sur SS09 et 1/128 sur SS10–SS25. La continuité standard passe 28/28, agrégation comprise, sur le même SHA moteur. [Campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46295490965) · [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46295488764)

### Produire un appui et conserver le retour

Sur le départ diagnostique de N4, l'un des deux corps mobiles porte par-dessus lui trois pixels du marquage d'un contrôle. La reconnaissance exacte ne voit qu'un corps. La variante `8f9e41ae` prend la concordance du centre et les différences aux coins comme hypothèse de motif recouvert. Le vrai service propose et joue l'essai local. Au sixième geste physique, le moteur de jeu confirme trois phases, deux corps disparaissent et un appui apparaît à la place de la charge déplacée. Les phases internes servent uniquement à auditer le résultat. SIC choisit sur le raster et ses mesures précédentes.

Le premier témoin acquiert l'appui puis déclenche un reset par perte imprévue. La variante finale protège l'unique appui qui ouvre un accès dans la vue résultante. Le rejeu isolé conserve cet appui jusqu'au plafond de 160 gestes, sans reset et sans niveau gagné. Le défaut suivant porte sur le plan qui doit exploiter cet appui et le second contrôle. L'option de reconnaissance partielle et cette nouvelle reprise restent sur la branche expérimentale. [Code du témoin](https://github.com/yannick-fontan-1981/sra-playground/tree/8f9e41ae)

Dans l'état réel après la création de l'appui, la recherche de référence du jeu trouve une suite de 53 gestes. Elle épuise ses files sans solution si on retire les changements d'acteur, la réflexion ou le déplacement des réflecteurs, avec respectivement 342, 82 442 et 16 202 états examinés. La suite de longueur 53 existe sans nouvelle activation de piston et sans nouvelle translation conjointe. Ce contrôle hors moteur borne précisément le travail restant sur ce préfixe. Il ne transmet ni solution ni commande à SIC.
